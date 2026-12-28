import { useEffect, useRef, useState } from "react";
import {
  FaEnvelope,
  FaMapMarkerAlt,
  FaInstagram,
  FaSpinner,
  FaTiktok,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useFooterDividerColor } from "../context/FooterDividerContext";
import { SECTION_COLORS } from "../theme/sectionColors";
import { submitContactMessage } from "../services/contactMessages";

gsap.registerPlugin(ScrollTrigger);

const EMPTY_FORM = { name: "", email: "", message: "", website: "" };

const Contact = () => {
  useFooterDividerColor(SECTION_COLORS.void);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const sectionRef = useRef(null);
  const copyRef = useRef(null);
  const formRef = useRef(null);

  // The rest of the journey settles into place as it scrolls in; the
  // finale shouldn't just appear — it should feel like it's the thing
  // the pulled-back camera (ScrollWorld's finale effect) was revealing
  // all along. A slightly larger, slower settle than the rest of the
  // site's standard fade-ups, timed to roughly match that pull-back.
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
      });
      if (copyRef.current) {
        tl.from(copyRef.current.children, {
          y: 34,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
        });
      }
      if (formRef.current) {
        tl.from(
          formRef.current,
          { y: 40, opacity: 0, scale: 0.97, duration: 0.9, ease: "power3.out" },
          "<0.1"
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitStatus === "submitting") return;

    setSubmitStatus("submitting");
    setSubmitError("");
    try {
      await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setForm(EMPTY_FORM);
      setSubmitStatus("success");
    } catch (error) {
      setSubmitStatus("error");
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Pesan gagal dikirim. Silakan coba lagi."
      );
    }
  };

  const handleFieldChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setSubmitError("");
    if (submitStatus !== "submitting") setSubmitStatus("idle");
  };

  return (
    <section ref={sectionRef} id="contact" className="relative text-frost py-24 md:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 md:px-8 grid md:grid-cols-2 gap-14 lg:gap-16 relative z-10">
        <div ref={copyRef}>
          <span className="kicker-studio mb-4 block">Hubungi Kami</span>
          <h2 className="font-display font-bold text-3xl md:text-[2.75rem] leading-[1.05] tracking-tight mb-6">
            Yuk, berkarya bersama
            <br />
            Studio MiniLemon.
          </h2>
          <p className="text-frost/55 mb-9 max-w-md leading-relaxed">
            Tertarik berkolaborasi, ingin mendaftar program magang, atau punya
            proyek kreatif yang ingin digarap bersama? Kirim pesan, tim kami
            akan segera merespons.
          </p>

          <ul className="space-y-4 mb-9">
            <li className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-gold">
                <FaEnvelope />
              </span>
              <a
                href="mailto:minilemon@gmail.com"
                className="text-frost/75 transition-colors hover:text-gold"
              >
                minilemon@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-cyan">
                <FaWhatsapp />
              </span>
              <a
                href="https://wa.me/6288801414818"
                target="_blank"
                rel="noopener noreferrer"
                className="text-frost/75 transition-colors hover:text-gold"
              >
                +62 888-0141-4818
              </a>
            </li>
            <li className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-cyan">
                <FaMapMarkerAlt />
              </span>
              <span className="text-frost/75">
                Jl. Mulyosari Timur 42, Surabaya
              </span>
            </li>
          </ul>

          <div className="flex gap-3">
            <a
              href="https://www.instagram.com/minilemonn_studio/"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-frost hover:bg-gold hover:text-void hover-wiggle transition-colors"
            >
              <FaInstagram />
            </a>
            <a
              href="https://www.youtube.com/channel/UCeXErtwoUyyszVj6lODbAAQ"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-frost hover:bg-gold hover:text-void hover-wiggle transition-colors"
            >
              <FaYoutube />
            </a>
            <a
              href="https://www.tiktok.com/@minilemon.community"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-frost hover:bg-gold hover:text-void hover-wiggle transition-colors"
            >
              <FaTiktok />
            </a>
          </div>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          aria-busy={submitStatus === "submitting"}
          className="bg-white/[0.04] rounded-2xl border border-white/10 p-6 md:p-8 space-y-4"
        >
          <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={handleFieldChange("website")}
            />
          </div>
          <div>
            <label htmlFor="contact-name" className="block font-display font-semibold text-sm text-frost/80 mb-1.5">
              Nama Kamu
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              maxLength={150}
              disabled={submitStatus === "submitting"}
              value={form.name}
              onChange={handleFieldChange("name")}
              placeholder="Tulis nama di sini"
              className="w-full px-4 py-3 rounded-lg border border-white/10 focus:border-gold outline-none transition-colors bg-white/[0.03] text-frost placeholder:text-frost/30"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block font-display font-semibold text-sm text-frost/80 mb-1.5">
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              maxLength={254}
              disabled={submitStatus === "submitting"}
              value={form.email}
              onChange={handleFieldChange("email")}
              placeholder="nama@email.com"
              className="w-full px-4 py-3 rounded-lg border border-white/10 focus:border-gold outline-none transition-colors bg-white/[0.03] text-frost placeholder:text-frost/30"
            />
          </div>
          <div>
            <label htmlFor="contact-message" className="block font-display font-semibold text-sm text-frost/80 mb-1.5">
              Pesan
            </label>
            <textarea
              id="contact-message"
              name="message"
              required
              maxLength={5000}
              disabled={submitStatus === "submitting"}
              rows={4}
              value={form.message}
              onChange={handleFieldChange("message")}
              placeholder="Ceritakan sesuatu ke kami..."
              className="w-full px-4 py-3 rounded-lg border border-white/10 focus:border-gold outline-none transition-colors bg-white/[0.03] text-frost placeholder:text-frost/30 resize-none"
            />
          </div>
          {submitError && (
            <p className="text-sm text-red-300" role="alert">
              {submitError}
            </p>
          )}
          {submitStatus === "success" && (
            <p className="text-sm text-green-300" role="status">
              Pesan berhasil dikirim. Terima kasih telah menghubungi kami.
            </p>
          )}
          <button
            type="submit"
            className="btn-studio-solid w-full font-display font-semibold py-3.5"
            disabled={submitStatus === "submitting"}
          >
            {submitStatus === "submitting" ? (
              <>
                <FaSpinner className="mr-2 inline animate-spin" aria-hidden="true" />
                Mengirim...
              </>
            ) : submitStatus === "success" ? (
              "Terkirim!"
            ) : (
              "Kirim Pesan"
            )}
          </button>
        </form>
      </div>
    </section>
  );
};

export default Contact;
