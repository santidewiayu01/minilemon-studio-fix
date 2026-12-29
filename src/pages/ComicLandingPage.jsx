import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FaArrowRight,
  FaBookOpen,
  FaDownload,
  FaMapMarkerAlt,
  FaTimes,
} from "react-icons/fa";
import characters from "../data/characters";
import ComicAdvertisement from "../components/ComicAdvertisement";
import { useFooterDividerColor } from "../context/FooterDividerContext";
import { SECTION_COLORS } from "../theme/sectionColors";
import { scrollToTarget } from "../scroll/lenis";
import { fetchPublicAdvertisements } from "../services/publicAdvertisements";
import "./ComicLandingPage.css";

gsap.registerPlugin(ScrollTrigger);

const COMIC_PDF_PREVIEW_URL =
  "https://drive.google.com/file/d/1mvyJm4Ui4R8wg87-_YuwEqMhLPbXcZpe/preview";
const COMIC_PDF_DOWNLOAD_URL =
  "https://drive.google.com/uc?export=download&id=1mvyJm4Ui4R8wg87-_YuwEqMhLPbXcZpe";
const AD_REFRESH_INTERVAL_MS = 60_000;
const CHARACTER_IDS = ["ucup", "togar", "bibie", "wayan"];
const COMIC_CHARACTERS = characters.filter((character) =>
  CHARACTER_IDS.includes(character.id)
);

const PREVIEW_PAGES = [
  { page: 1, title: "Sampul resmi", note: "Petualangan dimulai di sini." },
  { page: 2, title: "Kisah sahabat", note: "Pembuka kisah MiniLemon." },
  { page: 3, title: "9 Karakter Unggul Anak Indonesia", note: "Profil karakter MiniLemon." },
];

const HERO_CHARACTERS = ["togar", "ucup", "wayan", "bibie"].map((id) =>
  characters.find((character) => character.id === id)
);

const ComicLandingPage = () => {
  const pageRef = useRef(null);
  const closePreviewRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const [previewPage, setPreviewPage] = useState(null);
  const [advertisements, setAdvertisements] = useState([]);
  const [advertisementsLoading, setAdvertisementsLoading] = useState(true);

  useFooterDividerColor(SECTION_COLORS.void);

  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.content;

    document.title =
      "Komik Petualangan MiniLemon ke Kota Pahlawan | Studio MiniLemon";
    if (description) {
      description.content =
        "Jelajahi komik resmi Petualangan MiniLemon ke Kota Pahlawan, kenali para karakter, lihat halaman pilihan, dan unduh PDF.";
    }

    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== undefined) {
        description.content = previousDescription;
      }
    };
  }, []);

  useEffect(() => {
    let disposed = false;
    let activeRequest = null;

    const loadAdvertisements = async () => {
      if (activeRequest) return;

      const controller = new AbortController();
      activeRequest = controller;

      try {
        const items = await fetchPublicAdvertisements(controller.signal);
        if (!disposed) setAdvertisements(items);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to load public comic advertisements.", error);
        }
      } finally {
        if (activeRequest === controller) activeRequest = null;
        if (!disposed) setAdvertisementsLoading(false);
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void loadAdvertisements();
      }
    };

    void loadAdvertisements();
    const intervalId = window.setInterval(
      () => void loadAdvertisements(),
      AD_REFRESH_INTERVAL_MS
    );
    window.addEventListener("focus", loadAdvertisements);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", loadAdvertisements);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      activeRequest?.abort();
    };
  }, []);

  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from(".comic-hero__copy > *", {
        autoAlpha: 0,
        y: 22,
        duration: 0.8,
        stagger: 0.09,
        ease: "power3.out",
        delay: 0.15,
      });

      gsap.utils.toArray(".comic-reveal", root).forEach((element) => {
        gsap.from(element, {
          autoAlpha: 0,
          y: 28,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, root);

    ScrollTrigger.refresh();
    return () => context.revert();
  }, []);

  useEffect(() => {
    if (!previewPage) return undefined;

    closePreviewRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setPreviewPage(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewPage]);

  useEffect(() => {
    if (previewPage !== null) return;
    lastTriggerRef.current?.focus();
  }, [previewPage]);

  const openPreview = (page, event) => {
    lastTriggerRef.current = event.currentTarget;
    setPreviewPage(page);
  };

  const closePreview = () => setPreviewPage(null);

  const previewFallback = (
    <div className="comic-preview__fallback" role="alert">
      <p>
        PDF tidak dapat ditampilkan di sini. Periksa koneksi atau unduh berkas
        untuk membacanya.
      </p>
      <a
        className="comic-button comic-button--gold"
        href={COMIC_PDF_DOWNLOAD_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <FaDownload aria-hidden="true" /> Unduh PDF
      </a>
    </div>
  );

  return (
    <div ref={pageRef} className="comic-page">
      <section className="comic-hero" id="comic-hero">
        <div className="comic-hero__grid" aria-hidden="true" />
        <div
          className="comic-hero__glow comic-hero__glow--one"
          aria-hidden="true"
        />
        <div
          className="comic-hero__glow comic-hero__glow--two"
          aria-hidden="true"
        />

        <div className="comic-shell comic-hero__layout">
          <div className="comic-hero__copy">
            <p className="comic-kicker">
              <span className="comic-kicker__dot" />
              01 — Komik resmi MiniLemon
            </p>
            <h1>
              Petualangan
              <br />
              MiniLemon
              <br />
              <span>ke Kota Pahlawan.</span>
            </h1>
            <p className="comic-hero__description">
              Sebuah kisah persahabatan yang membawa MiniLemon menuju Surabaya.
              Buka halaman pertamanya dan mulai petualanganmu.
            </p>

            <div className="comic-hero__actions">
              <button
                type="button"
                className="comic-button comic-button--gold"
                onClick={() => scrollToTarget("comic-characters")}
              >
                Jelajahi Komik <FaArrowRight aria-hidden="true" />
              </button>
              <a
                className="comic-button comic-button--outline"
                href={COMIC_PDF_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaDownload aria-hidden="true" /> Download Komik
              </a>
            </div>

            <ComicAdvertisement
              placement="comic_hero"
              advertisements={advertisements}
              loading={advertisementsLoading}
            />
          </div>

          <div className="comic-hero__art">
            <div
              className="comic-hero__orbit comic-hero__orbit--outer"
              aria-hidden="true"
            />
            <div
              className="comic-hero__orbit comic-hero__orbit--inner"
              aria-hidden="true"
            />
            <span className="comic-hero__edition">Edisi Kota Pahlawan</span>
            <div className="comic-hero__characters" aria-label="Karakter MiniLemon">
              {HERO_CHARACTERS.map((character, index) => (
                <img
                  key={character.id}
                  src={character.image}
                  alt={character.name}
                  className={`comic-hero__character comic-hero__character--${index + 1}`}
                  fetchPriority={index === 1 ? "high" : "auto"}
                />
              ))}
            </div>
            <button
              type="button"
              className="comic-hero__cover-link"
              onClick={(event) => openPreview(1, event)}
            >
              <span className="comic-hero__cover-index">01 / 57</span>
              <span className="comic-hero__cover-title">Sampul resmi</span>
              <span className="comic-hero__cover-action">
                Lihat cover asli <FaArrowRight aria-hidden="true" />
              </span>
            </button>
            <p className="comic-hero__art-caption">
              Karakter MiniLemon <span>·</span> ilustrasi resmi
            </p>
          </div>
        </div>

        <a className="comic-scroll-cue" href="#comic-characters">
          <span>Gulir untuk menjelajah</span>
          <span className="comic-scroll-cue__line" aria-hidden="true" />
        </a>
      </section>

      <section className="comic-section comic-characters" id="comic-characters">
        <div className="comic-shell">
          <div className="comic-section-heading comic-reveal">
            <p className="comic-kicker">02 — Teman seperjalanan</p>
            <h2>Kenali para sahabat MiniLemon.</h2>
            <p>
              Setiap karakter punya warna dan keunikan sendiri. Kenalan dengan
              beberapa sahabat yang telah diperkenalkan di dunia MiniLemon.
            </p>
          </div>

          <div className="comic-character-grid">
            {COMIC_CHARACTERS.map((character, index) => (
              <article
                key={character.id}
                className={`comic-character comic-character--${index + 1} comic-reveal`}
                style={{ "--character-color": character.color }}
              >
                <div className="comic-character__image">
                  <img src={character.image} alt={character.name} loading="lazy" />
                  <span className="comic-character__number">
                    0{index + 1}
                  </span>
                </div>
                <div className="comic-character__copy">
                  <span>{character.subject}</span>
                  <h3>{character.name}</h3>
                  <p>{character.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="comic-section comic-adventure" id="comic-adventure">
        <div className="comic-shell comic-adventure__layout">
          <div className="comic-adventure__art comic-reveal" aria-hidden="true">
            <span className="comic-adventure__frame-label">KISAH SAHABAT</span>
            <span className="comic-adventure__display">
              Cerita
              <br />
              dimulai
              <br />
              <em>bersama.</em>
            </span>
            <span className="comic-adventure__frame-number">02</span>
          </div>
          <div className="comic-adventure__copy comic-reveal">
            <p className="comic-kicker">03 — The adventure begins</p>
            <h2>Sebuah kisah tentang sahabat.</h2>
            <p>
              Halaman awal komik memperkenalkan “Kisah Sahabat MiniLemon”.
              Ikuti perjalanan mereka menuju Kota Pahlawan dan temukan ceritanya
              langsung dari halaman komik.
            </p>
            <button
              type="button"
              className="comic-text-link"
              onClick={() => scrollToTarget("comic-inside")}
            >
              Lihat halaman pilihan <FaArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {(advertisementsLoading ||
        advertisements.some((ad) => ad.placement === "comic_middle")) && (
        <div className="comic-shell comic-ad-slot">
          <ComicAdvertisement
            placement="comic_middle"
            advertisements={advertisements}
            loading={advertisementsLoading}
          />
        </div>
      )}

      <section className="comic-section comic-surabaya" id="comic-surabaya">
        <div className="comic-surabaya__skyline" aria-hidden="true">
          <span className="comic-building comic-building--one" />
          <span className="comic-building comic-building--two" />
          <span className="comic-building comic-building--three" />
          <span className="comic-building comic-building--four" />
          <span className="comic-building comic-building--five" />
          <span className="comic-surabaya__horizon" />
        </div>
        <div className="comic-shell comic-surabaya__content comic-reveal">
          <p className="comic-kicker">04 — Discover Surabaya</p>
          <span className="comic-surabaya__pin">
            <FaMapMarkerAlt aria-hidden="true" /> Jawa Timur, Indonesia
          </span>
          <h2>
            Kota Pahlawan
            <br />
            menanti.
          </h2>
          <p>
            Surabaya adalah tujuan yang tertulis dalam judul komik ini. Lihat
            kota melalui perjalanan MiniLemon—tanpa meninggalkan kisah aslinya.
          </p>
        </div>
        <span className="comic-surabaya__wordmark" aria-hidden="true">
          SURABAYA
        </span>
      </section>

      <section className="comic-section comic-inside" id="comic-inside">
        <div className="comic-shell">
          <div className="comic-section-heading comic-reveal">
            <p className="comic-kicker">05 — Inside the comic</p>
            <h2>Buka halaman. Masuk ke ceritanya.</h2>
            <p>
              Pilih halaman untuk membukanya dari PDF asli. File baru dimuat
              setelah kamu memilih preview.
            </p>
          </div>

          <div className="comic-page-grid">
            {PREVIEW_PAGES.map((preview, index) => (
              <button
                type="button"
                key={preview.page}
                className={`comic-page-card comic-page-card--${index + 1} comic-reveal`}
                aria-label={`Buka halaman ${preview.page}: ${preview.title}`}
                onClick={(event) => openPreview(preview.page, event)}
              >
                <span className="comic-page-card__topline">
                  <span>Halaman {String(preview.page).padStart(2, "0")}</span>
                  <FaBookOpen aria-hidden="true" />
                </span>
                <span className="comic-page-card__index" aria-hidden="true">
                  <span className="comic-page-card__index-number">
                    {String(preview.page).padStart(2, "0")}
                  </span>
                  <span className="comic-page-card__index-label">Halaman</span>
                </span>
                <span className="comic-page-card__title">{preview.title}</span>
                <span className="comic-page-card__note">{preview.note}</span>
                <span className="comic-page-card__action">
                  Buka halaman <FaArrowRight aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="comic-section comic-download" id="comic-download">
        <div className="comic-shell comic-download__panel comic-reveal">
          <div className="comic-download__copy">
            <p className="comic-kicker">06 — Bawa petualangannya</p>
            <h2>Siap membaca sampai halaman terakhir?</h2>
            <p>
              Unduh edisi lengkap dan nikmati Petualangan MiniLemon ke Kota
              Pahlawan kapan saja.
            </p>
            <div className="comic-download__details" aria-label="Detail komik">
              <span>PDF</span>
              <span>57 halaman</span>
              <span>226 MB · ±216 MiB</span>
            </div>
            <a
              className="comic-button comic-button--gold"
              href={COMIC_PDF_DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaDownload aria-hidden="true" /> Download Komik PDF
            </a>
          </div>
          <div className="comic-download__mark" aria-hidden="true">
            <span className="comic-download__mark-ring" />
            <span className="comic-download__mark-title">
              MINI
              <br />
              LEMON
            </span>
            <span className="comic-download__mark-caption">KOTA PAHLAWAN</span>
            <span className="comic-download__mark-pages">57 PAGES</span>
          </div>
        </div>
        {(advertisementsLoading ||
          advertisements.some((ad) => ad.placement === "comic_footer")) && (
          <div className="comic-shell comic-footer-ad">
            <ComicAdvertisement
              placement="comic_footer"
              advertisements={advertisements}
              loading={advertisementsLoading}
            />
          </div>
        )}
      </section>

      {previewPage !== null && (
        <div
          className="comic-preview"
          role="dialog"
          aria-modal="true"
          aria-labelledby="comic-preview-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePreview();
          }}
        >
          <div className="comic-preview__panel">
            <div className="comic-preview__header">
              <div>
                <p className="comic-kicker">Preview PDF asli</p>
                <h2 id="comic-preview-title">Halaman {previewPage} dari 57</h2>
              </div>
              <button
                ref={closePreviewRef}
                type="button"
                className="comic-preview__close"
                aria-label="Tutup preview"
                onClick={closePreview}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="comic-preview__viewer-shell">
              <iframe
                className="comic-preview__viewer"
                src={`${COMIC_PDF_PREVIEW_URL}#page=${previewPage}`}
                aria-label={`Preview halaman ${previewPage} dari komik MiniLemon`}
                title={`Preview halaman ${previewPage} dari komik MiniLemon`}
                allow="autoplay"
                referrerPolicy="no-referrer"
              >
                {previewFallback}
              </iframe>
            </div>
            <p className="comic-preview__hint">
              Google Drive tidak dapat menampilkan pratinjau karena file terlalu
              besar. Kamu tetap dapat{" "}
              <a
                href={COMIC_PDF_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                mengunduh PDF
              </a>{" "}
              atau membuka preview langsung di Google Drive.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComicLandingPage;
