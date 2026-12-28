import {
  FaArrowRight,
  FaCalendarAlt,
  FaEnvelope,
  FaExternalLinkAlt,
  FaInstagram,
  FaLightbulb,
  FaMapMarkerAlt,
  FaPaintBrush,
  FaTiktok,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import studioFront from "../assets/studio/gambar depan studio.png";
import studioDetail from "../assets/studio/lebih detail depan studio.jpeg";
import { useFooterDividerColor } from "../context/FooterDividerContext";
import { SECTION_COLORS } from "../theme/sectionColors";
import "./AboutStudioPage.css";

const ADDRESS = "Jl. Mulyosari Timur No. 42, Surabaya";

const MAPS_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  ADDRESS
)}`;

const SERVICE_AREAS = [
  {
    title: "IP Development",
    description: "Mengembangkan IP:",
    items: ["MiniLemon", "Metapanji", "Garuda"],
    icon: FaLightbulb,
  },
  {
    title: "Creative Services",
    description: "Animasi 3D, 3D modelling, desain, dan motion graphics.",
    icon: FaPaintBrush,
  },
];

const STUDIO_LEADERSHIP = [
  {
    label: "Pendiri",
    value: "Bapak Reno dan Ibu Elly",
  },
  {
    label: "Pimpinan / Art Director",
    value: "Arif Rakhman",
  },
];

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/minilemonn_studio/",
    icon: FaInstagram,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCeXErtwoUyyszVj6lODbAAQ",
    icon: FaYoutube,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@minilemon.community",
    icon: FaTiktok,
  },
];

const AboutStudioPage = () => {
  useFooterDividerColor(SECTION_COLORS.void);

  return (
    <div className="about-page">
      <section className="about-page__hero relative overflow-hidden bg-void pt-36 pb-24 md:pt-48 md:pb-32">
        <div className="tech-grid absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-36 -top-32 hidden h-[34rem] w-[34rem] rounded-full border border-gold/15 lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 -top-16 hidden h-[26rem] w-[26rem] rounded-full border border-cyan/15 lg:block"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-8">
          <div className="max-w-4xl" data-aos="fade-up">
            <span className="kicker-studio mb-5 block">Tentang Studio</span>
            <h1 className="mb-7 font-display text-4xl font-bold leading-[1.02] tracking-tight text-frost sm:text-5xl md:text-7xl">
              MiniLemon Studio <span className="text-gold">Surabaya.</span>
            </h1>
            <div className="max-w-2xl text-base leading-relaxed text-frost/65 md:text-lg">
              <p>Pengembangan IP dan Creative Services.</p>
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#bidang-usaha"
                className="btn-studio-solid inline-flex items-center gap-2.5 px-6 py-3 font-display font-semibold"
              >
                Jelajahi layanan <FaArrowRight aria-hidden="true" />
              </a>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-3 text-sm text-frost/65">
                <FaMapMarkerAlt className="text-cyan" aria-hidden="true" />
                Surabaya, Indonesia
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-stretch gap-8 px-5 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="about-page__photo-stack relative min-h-[330px] sm:min-h-[440px]" data-aos="fade-up">
            <img
              src={studioFront}
              alt="Bagian depan Studio MiniLemon"
              className="absolute inset-0 h-full w-full rounded-3xl object-cover shadow-[0_30px_70px_-35px_rgba(7,24,39,0.5)]"
            />
            <img
              src={studioDetail}
              alt="Detail tampak depan studio"
              className="absolute -bottom-5 right-4 h-28 w-36 rounded-2xl border-4 border-cream object-cover shadow-xl sm:right-8 sm:h-36 sm:w-48"
            />
            <span className="absolute left-4 top-4 rounded-full bg-void/85 px-4 py-2 text-xs font-semibold tracking-wide text-gold backdrop-blur sm:left-6 sm:top-6">
              Profil & lokasi
            </span>
          </div>

          <div className="flex flex-col justify-center pt-2 lg:pt-0" data-aos="fade-up">
            <span className="kicker text-lemon-dark mb-4 block">Identitas Studio</span>
            <h2 className="mb-5 font-display text-3xl font-bold leading-tight tracking-tight text-ink md:text-4xl">
              MiniLemon Studio Surabaya
            </h2>
            <p className="mb-8 max-w-xl leading-relaxed text-ink/60">
              MiniLemon Studio bergerak di bidang pengembangan IP dan Creative
              Services.
            </p>

            <div className="rounded-3xl border border-ink/8 bg-white p-6 shadow-[0_20px_50px_-38px_rgba(7,24,39,0.5)] md:p-8">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan/15 text-sky-dark">
                  <FaCalendarAlt aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-bold text-ink">Tanggal berdiri</h3>
              </div>
              <p className="leading-relaxed text-ink/60">1 Januari 2022</p>
            </div>
          </div>
        </div>
      </section>

      <section id="bidang-usaha" className="scroll-mt-24 bg-void-2 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-12 max-w-3xl" data-aos="fade-up">
            <span className="kicker-studio mb-4 block">Bidang Usaha</span>
            <h2 className="mb-5 font-display text-3xl font-bold leading-tight text-frost md:text-5xl">
              Layanan dan pengembangan IP
            </h2>
            <p className="leading-relaxed text-frost/55">
              Dua bidang utama MiniLemon Studio Surabaya.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {SERVICE_AREAS.map(({ title, description, items, icon: Icon }, index) => (
              <article
                key={title}
                className="about-page__service-card rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06] md:p-6"
                data-aos="fade-up"
                data-aos-delay={index * 55}
              >
                <span
                  className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.07] text-xl text-gold"
                >
                  <Icon aria-hidden="true" />
                </span>
                <h3 className="mb-2 font-display text-lg font-bold text-frost">
                  {title}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-frost/55">
                  {description}
                </p>
                {items && (
                  <ul className="space-y-1.5 border-t border-white/10 pt-4 text-sm leading-relaxed text-frost/70">
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div data-aos="fade-up">
            <span className="kicker text-lemon-dark mb-4 block">Pendiri & Kepemimpinan</span>
            <h2 className="mb-6 font-display text-3xl font-bold leading-tight text-ink md:text-4xl">
              Orang di balik MiniLemon Studio.
            </h2>
            <p className="max-w-xl leading-relaxed text-ink/60">
              MiniLemon Studio Surabaya didirikan oleh Bapak Reno dan Ibu Elly.
            </p>
          </div>
          <div className="relative border-l-2 border-ink/10 pl-7 md:pl-9">
            {STUDIO_LEADERSHIP.map((person, index) => (
              <article
                key={person.label}
                className="relative pb-8 last:pb-0"
                data-aos="fade-up"
                data-aos-delay={index * 50}
              >
                <span className="absolute -left-[2.13rem] top-1 h-3 w-3 rounded-full bg-lemon-dark ring-4 ring-cream md:-left-[2.63rem]" />
                <span className="kicker text-ink/35 mb-1.5 block">{person.label}</span>
                <h3 className="font-display font-bold text-ink">{person.value}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-void py-20 text-frost md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-16">
          <div data-aos="fade-right">
            <span className="kicker-studio mb-4 block">Profil & Alamat</span>
            <h2 className="mb-6 font-display text-3xl font-bold leading-tight md:text-4xl">
              Studio MiniLemon berada di Surabaya.
            </h2>
            <div className="mb-6 overflow-hidden rounded-3xl border border-white/10">
              <img
                src={studioDetail}
                alt="Tampak depan Studio MiniLemon"
                className="h-56 w-full object-cover sm:h-72"
                loading="lazy"
              />
            </div>
            <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <p className="flex items-start gap-3 text-sm leading-relaxed text-frost/70">
                <FaMapMarkerAlt className="mt-1 shrink-0 text-cyan" aria-hidden="true" />
                <span>{ADDRESS}</span>
              </p>
              <a
                href={MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-display text-sm font-semibold text-gold transition-colors hover:text-frost"
              >
                Petunjuk arah <FaExternalLinkAlt className="text-xs" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div data-aos="fade-up">
            <span className="kicker-studio mb-4 block">Contact Person</span>
            <h2 className="mb-3 font-display text-3xl font-bold leading-tight md:text-4xl">
              Hubungi Arif Rakhman.
            </h2>
            <p className="mb-8 leading-relaxed text-frost/55">
              Contact Person MiniLemon Studio.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href="mailto:minilemon@gmail.com"
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:bg-white/[0.08]"
              >
                <FaEnvelope className="mb-4 text-xl text-gold" aria-hidden="true" />
                <span className="mb-1 block text-xs uppercase tracking-wider text-frost/40">Email</span>
                <span className="break-all text-sm font-semibold text-frost">minilemon@gmail.com</span>
              </a>
              <a
                href="https://wa.me/6288801414818"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:bg-white/[0.08]"
              >
                <FaWhatsapp className="mb-4 text-xl text-cyan" aria-hidden="true" />
                <span className="mb-1 block text-xs uppercase tracking-wider text-frost/40">WhatsApp</span>
                <span className="text-sm font-semibold text-frost">+62 888-0141-4818</span>
              </a>
            </div>

            <div className="mt-9">
              <h3 className="mb-4 font-display font-semibold text-frost">Ikuti media sosial resmi</h3>
              <div className="flex flex-wrap gap-3">
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Buka ${label} MiniLemon Studio`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-frost/75 transition-colors hover:border-gold/50 hover:bg-gold/10 hover:text-gold"
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutStudioPage;
