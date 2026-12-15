import { Link } from "react-router-dom";
import { Home } from "lucide-react";

/**
 * Unified Option A hero banner for service pages:
 * custom 16:9 background photo with a low-opacity deep navy overlay matching Articles & Contact.
 */
export default function ServiceHero({
  currentLang = "ar",
  isRTL = true,
  breadcrumbLabel,
  title,
  subtitle,
  imageSrc,
  imageAlt = "",
  objectPosition = "center 50%",
  flipInRTL = false,
}) {
  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="relative bg-[#032C48] border-b border-slate-200 pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-10 lg:pb-12 min-h-[260px] sm:min-h-[290px] lg:min-h-[320px] flex items-end overflow-hidden"
    >
      {/* Background Photo Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src={imageSrc}
          alt={imageAlt}
          width="1376"
          height="768"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          style={{ objectPosition }}
          className={`w-full h-full object-cover ${
            flipInRTL ? "rtl:-scale-x-100 ltr:scale-x-100" : ""
          }`}
        />
        {/* Low-opacity CrossWorld navy tint + directional readability gradient */}
        <div className="absolute inset-0 bg-[#032C48]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#021A2B]/70 via-[#032C48]/20 to-transparent" />
        <div className="absolute inset-0 rtl:bg-gradient-to-l rtl:from-[#021A2B]/65 rtl:via-[#032C48]/25 rtl:to-transparent ltr:bg-gradient-to-r ltr:from-[#021A2B]/65 ltr:via-[#032C48]/25 ltr:to-transparent" />
      </div>

      {/* Hero Foreground Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="inline-flex flex-wrap items-center gap-2 text-xs text-white/95 bg-[#021A2B]/80 px-3 py-1.5 rounded-[var(--articles-radius-control)] border border-white/15">
            <li className="flex items-center gap-1.5">
              <Link
                to={`/${currentLang}/`}
                className="hover:text-[#F15F22] transition-colors inline-flex items-center gap-1.5 font-medium focus-visible:outline-none focus-visible:text-[#F15F22]"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isRTL ? "الرئيسية" : "Home"}</span>
              </Link>
              <span aria-hidden="true" className="opacity-45">/</span>
            </li>
            <li>
              <span aria-current="page" className="font-bold text-white">
                {breadcrumbLabel}
              </span>
            </li>
          </ol>
        </nav>

        <div className="max-w-xl space-y-2 text-right rtl:text-right ltr:text-left rtl:mr-0 rtl:ml-auto ltr:ml-0 ltr:mr-auto">
          <h1
            className={`text-[21px] sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-white leading-[1.2] ${
              isRTL ? "font-cairo" : "font-heading"
            }`}
          >
            {title}
          </h1>

          {subtitle && (
            <p className="text-[13px] sm:text-[15px] text-white/80 leading-[1.5] max-w-md sm:max-w-xl">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
