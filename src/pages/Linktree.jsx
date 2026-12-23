import { memo, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Mail,
  MapPin,
  Phone,
  Share2,
  Users,
} from "lucide-react";
import SEO from "@/components/SEO";
import { CONTACT, getWhatsAppUrl } from "@/config/constants";

const InstagramIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-9.964a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
  </svg>
);

const FacebookIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M24 12.073C24 5.446 18.627.073 12 .073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const WhatsAppIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M18.403 5.638A8.955 8.955 0 0 0 12.053 3c-4.968 0-9.013 4.045-9.015 9.017a8.98 8.98 0 0 0 1.393 4.871L3 21.01l4.24-1.111a8.98 8.98 0 0 0 4.813 1.257h.004c4.968 0 9.013-4.045 9.015-9.017a8.958 8.958 0 0 0-2.669-6.401zm-6.35 13.997h-.003a7.488 7.488 0 0 1-3.818-1.047l-.273-.162-2.52.661.672-2.457-.178-.283a7.48 7.48 0 0 1-1.147-3.99c.002-4.14 3.37-7.508 7.513-7.508 2.006 0 3.892.782 5.309 2.2 1.417 1.418 2.197 3.305 2.195 5.311-.002 4.14-3.37 7.509-7.513 7.509zm4.121-5.626c-.226-.113-1.336-.66-1.543-.736-.207-.075-.358-.113-.509.113-.151.226-.584.736-.716.887-.132.151-.264.17-.49.056-.226-.113-.954-.352-1.817-1.122-.672-.599-1.126-1.339-1.258-1.566-.132-.226-.014-.349.099-.461.102-.102.226-.264.339-.396.113-.132.151-.226.226-.377.075-.151.038-.283-.019-.396-.057-.113-.509-1.226-.697-1.679-.184-.44-.37-.38-.509-.387-.132-.007-.283-.008-.434-.008-.151 0-.396.056-.603.283-.207.226-.792.773-.792 1.886 0 1.113.811 2.188.924 2.339.113.151 1.597 2.438 3.869 3.418.54.233.962.372 1.291.477.543.173 1.037.149 1.428.09.435-.065 1.336-.547 1.525-1.075.188-.528.188-.981.132-1.075-.057-.094-.207-.151-.433-.264z"
    />
  </svg>
);

const SOCIAL_LINKS = [
  {
    id: "instagram",
    label: "Instagram",
    shortLabel: "IG",
    href: "https://www.instagram.com/crossworld.spain",
    icon: InstagramIcon,
    iconColor: "text-[#c13584]",
    external: true,
  },
  {
    id: "facebook",
    label: "Facebook",
    shortLabel: "FB",
    href: "https://www.facebook.com/crossworldspain/",
    icon: FacebookIcon,
    iconColor: "text-[#1877f2]",
    external: true,
  },
  {
    id: "group",
    label: "Facebook community",
    shortLabel: "Group",
    href: "https://www.facebook.com/groups/808772868210091",
    icon: Users,
    iconColor: "text-[#032c48]",
    external: true,
  },
  {
    id: "email",
    label: "Email CrossWorld",
    shortLabel: "Email",
    href: `mailto:${CONTACT.email}`,
    icon: Mail,
    iconColor: "text-[#0f7a42]",
    external: false,
  },
];

const PHONE_RAW = CONTACT.whatsapp.replace(/\s+/g, "");
const PHONE_DISPLAY = PHONE_RAW.replace(/^\+34(\d{3})(\d{3})(\d{3})$/, "+34 $1 $2 $3");

const SERVICE_TILES = [
  {
    id: "dnv",
    code: "DNV",
    sublabel: "Nomad",
    ariaLabel: "Digital Nomad Visa (DNV)",
    to: "/en/nomadas-digitales/",
    colorClass: "text-[#032c48]",
  },
  {
    id: "schengen",
    code: "SCH",
    sublabel: "from EG",
    ariaLabel: "Schengen Visa from Egypt",
    to: "/en/schengen-visa-egypt/",
    colorClass: "text-[#0f7a42]",
  },
  {
    id: "university",
    code: "UNI",
    sublabel: "Study",
    ariaLabel: "University Study in Spain",
    to: "/en/estudiar-en-espana/",
    colorClass: "text-[#b45309]",
  },
  {
    id: "fp",
    code: "FP",
    sublabel: "Study",
    ariaLabel: "FP Study in Spain",
    to: "/en/formacion-profesional/",
    colorClass: "text-[#F15F22]",
  },
];

const LINKTREE_TOKENS = {
  "--lt-outer": "#eef3f7",
  "--lt-top-bg": "#ffffff",
  "--lt-top-ink": "#032c48",
  "--lt-top-muted": "#475569",
  "--lt-sheet": "#032c48",
  "--lt-sheet-card": "#083b5d",
  "--lt-sheet-card-hover": "#0c4972",
  "--lt-tile": "#f8fafc",
  "--lt-sheet-ink": "#f8fafc",
  "--lt-sheet-secondary": "#cbd5e1",
  "--lt-sheet-muted": "#9fc0da",
  "--lt-sheet-line": "rgba(159, 192, 218, 0.24)",
  "--lt-saffron": "#ff824d",
  "--lt-wa": "#25d366",
};

const easeOut = [0.22, 1, 0.36, 1];

function Linktree() {
  const [shareState, setShareState] = useState("idle");

  useEffect(() => {
    const root = document.documentElement;
    const prevDir = root.dir;
    const prevLang = root.lang;
    const prevColorScheme = root.style.colorScheme;
    const prevBg = root.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    const hadDark = root.classList.contains("dark");
    const themeMeta = document.getElementById("theme-color-meta");
    const prevThemeColor = themeMeta?.getAttribute("content");

    root.dir = "ltr";
    root.lang = "en";
    root.classList.remove("dark");
    root.style.colorScheme = "light";
    root.style.backgroundColor = "#ffffff";
    document.body.style.backgroundColor = "#ffffff";
    if (themeMeta) themeMeta.setAttribute("content", "#ffffff");

    return () => {
      root.dir = prevDir;
      root.lang = prevLang;
      if (hadDark) root.classList.add("dark");
      root.style.colorScheme = prevColorScheme;
      root.style.backgroundColor = prevBg;
      document.body.style.backgroundColor = prevBodyBg;
      if (themeMeta && prevThemeColor) themeMeta.setAttribute("content", prevThemeColor);
    };
  }, []);

  const handleShare = useCallback(async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "CrossWorld | Official Links", url: shareUrl });
        return;
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareState("copied");
      window.setTimeout(() => setShareState("idle"), 2000);
    } catch {
      setShareState("idle");
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main
        style={LINKTREE_TOKENS}
        className="flex min-h-screen min-h-[100dvh] w-full flex-col bg-[var(--lt-top-bg)] text-[var(--lt-top-ink)] selection:bg-[#25d366]/25 selection:text-[#042415] sm:items-center sm:justify-center sm:bg-[var(--lt-outer)] sm:px-4 sm:py-8"
      >
        <SEO
          fallbackTitle="CrossWorld | Official Links"
          fallbackDesc="Connect with CrossWorld through our official website, WhatsApp, services and social channels."
          noindex
        />

        <div className="flex min-h-screen min-h-[100dvh] w-full flex-col bg-[var(--lt-top-bg)] sm:min-h-0 sm:max-w-[430px] sm:overflow-hidden sm:rounded-[38px] sm:border sm:border-[#032c48]/[0.08] sm:shadow-[0_24px_64px_-20px_rgba(3,44,72,0.28)]">
          {/* Top light profile zone */}
          <motion.header
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: easeOut }}
            className="relative px-4 pb-6 pt-[max(0.75rem,env(safe-area-inset-top))] text-center sm:px-7 sm:pb-8 sm:pt-5"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleShare}
                aria-label={shareState === "copied" ? "Link copied" : "Share CrossWorld links"}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--lt-top-ink)] [touch-action:manipulation] [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-200 ease-out hover:bg-[#032c48]/[0.06] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f7a42]"
              >
                {shareState === "copied" ? (
                  <Check className="h-[19px] w-[19px] text-[#0f7a42]" aria-hidden="true" />
                ) : (
                  <Share2 className="h-[19px] w-[19px]" aria-hidden="true" />
                )}
              </button>
              <span className="sr-only" aria-live="polite">
                {shareState === "copied" ? "Page link copied to clipboard." : ""}
              </span>
            </div>

            <div className="mx-auto -mt-3 mb-2.5 flex justify-center">
              <img
                src="/images/logo last.svg"
                alt="CrossWorld"
                width="172"
                height="112"
                fetchPriority="high"
                className="h-[104px] w-auto object-contain sm:h-[116px]"
              />
            </div>

            <h1 className="sr-only" translate="no">
              CrossWorld
            </h1>
            <p className="text-[14px] font-semibold tracking-[-0.01em] text-[var(--lt-top-ink)]">
              Your move to Spain, made simple.
            </p>
            <p className="mx-auto mt-1 max-w-[34ch] text-balance text-[12.5px] font-normal leading-relaxed text-[var(--lt-top-muted)]">
              <span translate="no">CrossWorld</span>, Your trusted partner in building your future.
            </p>

            {/* 4 rounded-square social icon tiles */}
            <nav aria-label="CrossWorld social and email links" className="mt-5 flex items-start justify-center gap-3.5 sm:mt-6 sm:gap-4">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    aria-label={item.label}
                    className="group flex flex-col items-center gap-1.5 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0f7a42]"
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-[#032c48]/[0.08] bg-white shadow-[0_8px_18px_-8px_rgba(3,44,72,0.18)] [touch-action:manipulation] [-webkit-tap-highlight-color:transparent] transition-[transform,box-shadow,border-color] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:border-[#032c48]/[0.16] group-hover:shadow-[0_12px_22px_-8px_rgba(3,44,72,0.24)] group-active:scale-95 ${item.iconColor}`}
                      aria-hidden="true"
                    >
                      <Icon className="h-[20px] w-[20px]" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium leading-none text-[var(--lt-top-muted)]">
                      {item.shortLabel}
                    </span>
                  </a>
                );
              })}
            </nav>
          </motion.header>

          {/* Curved dark charcoal bottom sheet */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: easeOut }}
            aria-label="Services, consultation and contact"
            className="flex flex-1 flex-col gap-5 rounded-t-[36px] bg-[var(--lt-sheet)] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 text-[var(--lt-sheet-ink)] sm:px-7 sm:pb-8 sm:pt-7"
          >
            {/* Services tile row (mirrors reference Skill row) */}
            <div>
              <h2 className="mb-3 text-[13px] font-medium text-[var(--lt-sheet-muted)]">
                Services
              </h2>
              <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                {SERVICE_TILES.map((service) => (
                  <Link
                    key={service.id}
                    to={service.to}
                    aria-label={service.ariaLabel}
                    className="group flex aspect-square min-w-0 flex-col items-center justify-center gap-1 rounded-[16px] bg-[var(--lt-tile)] px-1 py-1 text-center shadow-[0_6px_16px_-10px_rgba(0,0,0,0.45)] [touch-action:manipulation] [-webkit-tap-highlight-color:transparent] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_20px_-10px_rgba(0,0,0,0.55)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff824d] sm:rounded-[18px]"
                  >
                    <span className={`block text-[18px] font-extrabold leading-none tracking-[-0.03em] sm:text-[19px] ${service.colorClass}`}>
                      {service.code}
                    </span>
                    <span className="block whitespace-nowrap text-[9.5px] font-medium leading-tight text-[#475569] sm:text-[10px]">
                      {service.sublabel}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Clean WhatsApp CTA with brand orange text and icon */}
            <a
              href={getWhatsAppUrl("default", false)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[58px] w-full items-center gap-3 rounded-2xl border border-[#9fc0da]/15 bg-[var(--lt-sheet-card)] px-3.5 py-3 [touch-action:manipulation] [-webkit-tap-highlight-color:transparent] transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#9fc0da]/35 hover:bg-[var(--lt-sheet-card-hover)] active:translate-y-0 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff824d] sm:gap-3.5 sm:px-4"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f15f22]/[0.16] text-[var(--lt-saffron)] transition-[background-color,color] duration-200 ease-out group-hover:bg-[#f15f22]/[0.24] group-hover:text-[#ff9466]"
                aria-hidden="true"
              >
                <WhatsAppIcon className="h-[20px] w-[20px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[var(--lt-saffron)] transition-[color] duration-200 ease-out group-hover:text-[#ff9466]">
                  Chat on WhatsApp
                </span>
                <span className="block text-[12px] font-normal leading-snug text-[var(--lt-sheet-secondary)]">
                  Direct consultation · EN & AR
                </span>
              </span>
              <ArrowUpRight
                className="h-[18px] w-[18px] shrink-0 text-[#ff824d]/85 transition-[transform,color] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ff9466]"
                aria-hidden="true"
              />
            </a>

            {/* Underlined contact lines (mirrors reference Profession slot) */}
            <div>
              <h2 className="mb-1.5 text-[13px] font-medium text-[var(--lt-sheet-muted)]">
                Website & Contact
              </h2>
              <a
                href="https://www.crossworldspain.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[44px] items-center justify-between gap-3 border-b border-[var(--lt-sheet-line)] py-2 text-[15px] font-medium text-[var(--lt-sheet-ink)] [touch-action:manipulation] transition-[color,border-color] duration-200 ease-out hover:border-[#25d366]/70 hover:text-[#4ade80] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25d366]"
              >
                <span className="truncate">crossworldspain.com</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--lt-sheet-muted)] transition-[transform,color] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#4ade80]" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                className="group flex min-h-[44px] items-center justify-between gap-3 border-b border-[var(--lt-sheet-line)] py-2 text-[14px] font-normal text-[var(--lt-sheet-secondary)] [touch-action:manipulation] transition-[color,border-color] duration-200 ease-out hover:border-[#25d366]/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25d366]"
              >
                <span className="truncate">{CONTACT.email}</span>
                <Mail className="h-4 w-4 shrink-0 text-[var(--lt-sheet-muted)] transition-[color] duration-200 ease-out group-hover:text-[#4ade80]" aria-hidden="true" />
              </a>
              <a
                href={`tel:${PHONE_RAW}`}
                className="group flex min-h-[44px] items-center justify-between gap-3 border-b border-[var(--lt-sheet-line)] py-2 text-[14px] font-normal tabular-nums text-[var(--lt-sheet-secondary)] [touch-action:manipulation] transition-[color,border-color] duration-200 ease-out hover:border-[#25d366]/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25d366]"
              >
                <span className="truncate" dir="ltr">{PHONE_DISPLAY}</span>
                <Phone className="h-4 w-4 shrink-0 text-[var(--lt-sheet-muted)] transition-[color] duration-200 ease-out group-hover:text-[#4ade80]" aria-hidden="true" />
              </a>
            </div>

            {/* Madrid Office card (mirrors reference Experience timeline slot) */}
            <div>
              <h2 className="mb-2.5 text-[13px] font-medium text-[var(--lt-sheet-muted)]">
                Office
              </h2>
              <div className="flex items-stretch gap-3">
                <div className="flex flex-col items-center pt-5" aria-hidden="true">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--lt-saffron)]" />
                  <span className="mt-1.5 w-px flex-1 bg-[#9fc0da]/30" />
                </div>
                <a
                  href={CONTACT.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-[60px] flex-1 items-center justify-between gap-3 rounded-2xl border border-[#9fc0da]/15 bg-[var(--lt-sheet-card)] px-4 py-3 [touch-action:manipulation] transition-[background-color,border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#9fc0da]/35 hover:bg-[var(--lt-sheet-card-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25d366]"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-[14px] font-semibold leading-snug text-[var(--lt-sheet-ink)]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--lt-saffron)]" aria-hidden="true" />
                      Madrid HQ
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-[var(--lt-sheet-secondary)]">
                      San Sebastián de los Reyes
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-[11.5px] font-medium leading-tight tabular-nums text-[var(--lt-sheet-secondary)]">
                    Mon–Fri
                    <span className="mt-0.5 block">10:00–19:00</span>
                  </span>
                </a>
              </div>
            </div>

            <footer className="mt-auto pt-1 text-center">
              <p className="text-[11.5px] font-normal tabular-nums text-[var(--lt-sheet-muted)]">
                © {new Date().getFullYear()} <span translate="no">CrossWorld</span> · Madrid, Spain
              </p>
            </footer>
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
}

export default memo(Linktree);
