import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "framer-motion";
import {
  MoveLeft,
  MoveRight,
  ArrowUpLeft,
  ArrowUpRight,
  Star,
} from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";

export interface TestimonialData {
  text: string;
  image?: string;
  photo?: string;
  name: string;
  role?: string;
  rating?: number;
}

export interface TestimonialsProps {
  testimonials?: TestimonialData[];
  duration?: number;
  title?: string | React.ReactNode;
  subtitle?: string | React.ReactNode | null;
  description?: string | React.ReactNode | null;
  tag?: string | React.ReactNode | null;
  badge?: string | React.ReactNode | null;
  id?: string;
  className?: string;
  titleClassName?: string;
  dir?: "rtl" | "ltr" | string;
  showShareButton?: boolean;
  shareUrl?: string;
  shareText?: string;
}

const AUTO_ADVANCE_MS = 4000;
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const isArabic = (str?: string) => Boolean(str && /[\u0600-\u06FF]/.test(str));

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "CW";
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const ClientAvatar = ({
  src,
  name,
  sizeClass = "w-11 h-11 text-sm",
  fallbackClass = "bg-[#032C48] text-white",
}: {
  src?: string;
  name: string;
  sizeClass?: string;
  fallbackClass?: string;
}) => {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        aria-hidden="true"
        className={`${sizeClass} rounded-lg ${fallbackClass} font-bold flex items-center justify-center shrink-0`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      width={44}
      height={44}
      src={getOptimizedImageUrl(src, {
        width: 96,
        height: 96,
        crop: "fill",
        faceGravity: true,
      })}
      alt={name}
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-lg object-cover shrink-0 bg-white`}
      loading="lazy"
      decoding="async"
    />
  );
};

export const Testimonials = ({
  testimonials: customTestimonials = [],
  title = "Client Reviews",
  subtitle = null,
  description = null,
  id = "testimonials",
  className = "",
  titleClassName = "",
  dir,
  showShareButton = true,
  shareUrl,
  shareText,
}: TestimonialsProps = {}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const prefersReducedMotion = useReducedMotion();

  const items = customTestimonials.filter(
    (item) => item && item.text && item.name
  );
  const count = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  const swipeStartX = useRef<number | null>(null);

  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeItem = items[safeIndex];

  const selectIndex = useCallback(
    (next: number) => {
      if (count === 0) return;
      const wrapped = ((next % count) + count) % count;
      setActiveIndex(wrapped);
      setProgressKey((k) => k + 1);
    },
    [count]
  );

  const goPrev = useCallback(() => {
    selectIndex(safeIndex - 1);
  }, [safeIndex, selectIndex]);

  const goNext = useCallback(() => {
    selectIndex(safeIndex + 1);
  }, [safeIndex, selectIndex]);

  // Auto-advance (disabled when paused, reduced motion, or single item)
  useEffect(() => {
    if (prefersReducedMotion || isPaused || count <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
      setProgressKey((k) => k + 1);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, count, progressKey]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (isRTL) goNext();
      else goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (isRTL) goPrev();
      else goNext();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    swipeStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (swipeStartX.current === null) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) < 45) return;
    if (isRTL) {
      if (dx > 0) goNext();
      else goPrev();
    } else {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  if (count === 0 || !activeItem) {
    return null;
  }

  const finalDescription =
    description ||
    subtitle ||
    t(
      "testimonials.description",
      isRTL
        ? "أكثر من ١٠٠ عميل وثقوا بنا في رحلتهم نحو الإقامة في إسبانيا"
        : "More than 100 clients trusted us on their journey to residency in Spain"
    );

  const rating = activeItem.rating || 5;

  return (
    <section
      id={id}
      dir={dir || (isRTL ? "rtl" : "ltr")}
      className={`bg-white py-16 sm:py-24 relative overflow-hidden border-t border-[#E2E8F0] ${className}`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Centered Header + Trustpilot */}
        <ScrollReveal
          y={16}
          rootMargin="120px 0px"
          className="w-full max-w-3xl mx-auto flex flex-col items-center text-center px-4"
        >
          {title ? (
            <>
              <h2
                className={`text-2xl sm:text-[28px] lg:text-[32px] font-bold tracking-[-0.015em] text-[#032C48] leading-tight rtl:font-cairo ${titleClassName}`}
              >
                {title}
              </h2>
              <div
                className="h-[3px] w-10 bg-[#F15F22] rounded-lg mt-2.5"
                aria-hidden="true"
              />
            </>
          ) : null}

          {finalDescription ? (
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl mx-auto mt-3 font-opensans">
              {finalDescription}
            </p>
          ) : null}
        </ScrollReveal>

        {/* Editorial Spotlight Stage (no selector cards; slim bottom progress line) */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={isRTL ? "آراء العملاء" : "Client reviews"}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          className="max-w-5xl mx-auto"
        >
          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            className="relative bg-[#EEF4F8] rounded-lg px-6 py-6 sm:px-10 sm:py-8 lg:px-12 lg:py-9 overflow-hidden touch-pan-y select-text"
          >
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-1" dir="ltr">
                {Array.from({ length: 5 }).map((_, starIdx) => (
                  <Star
                    key={starIdx}
                    aria-hidden="true"
                    className={`w-4 h-4 ${starIdx < rating
                      ? "text-[#F15F22] fill-[#F15F22]"
                      : "text-[#CBD5E1]"
                      }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#475569] tabular-nums me-1">
                  <bdi dir="ltr">{safeIndex + 1} / {count}</bdi>
                </span>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={isRTL ? "الشهادة السابقة" : "Previous review"}
                  className="p-1.5 text-[#032C48]/65 hover:text-[#F15F22] hover:translate-x-0.5 rtl:hover:translate-x-0.5 ltr:hover:-translate-x-0.5 transition-[color,transform] duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] rounded-lg"
                >
                  {isRTL ? (
                    <MoveRight className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <MoveLeft className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={isRTL ? "الشهادة التالية" : "Next review"}
                  className="p-1.5 text-[#032C48]/65 hover:text-[#F15F22] rtl:hover:-translate-x-0.5 ltr:hover:translate-x-0.5 transition-[color,transform] duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] rounded-lg"
                >
                  {isRTL ? (
                    <MoveLeft className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <MoveRight className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Zero-CLS grid stack: every review reserves the exact tallest slide height */}
            <div className="grid">
              {items.map((item, idx) => {
                const isActive = idx === safeIndex;
                const slideRtl = isArabic(item.text);
                return (
                  <motion.div
                    key={`${idx}-${item.name}`}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      y: isActive || prefersReducedMotion ? 0 : 8,
                    }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.22,
                      ease: EASE_OUT_EXPO,
                    }}
                    aria-hidden={!isActive}
                    aria-live={isActive ? "polite" : "off"}
                    className={`col-start-1 row-start-1 flex flex-col justify-between gap-6 ${isActive
                      ? "pointer-events-auto z-10"
                      : "pointer-events-none select-none invisible z-0"
                      }`}
                  >
                    <div className="flex-1 flex items-center py-1">
                      <blockquote
                        dir={slideRtl ? "rtl" : "ltr"}
                        className={`w-full text-[15px] sm:text-lg lg:text-[19px] text-[#032C48] leading-[1.7] font-medium ${slideRtl ? "font-cairo text-right" : "font-heading text-left"
                          }`}
                      >
                        “{item.text}”
                      </blockquote>
                    </div>

                    <div
                      dir={isRTL ? "rtl" : "ltr"}
                      className="flex items-center gap-3.5 pt-4 border-t border-[#CBD5E1]/80 mt-auto"
                    >
                      <ClientAvatar
                        src={item.image || item.photo}
                        name={item.name}
                        sizeClass="w-11 h-11 text-sm"
                      />
                      <div className={`min-w-0 ${isRTL ? "text-right" : "text-left"}`}>
                        <div className="font-bold text-sm sm:text-base text-[#032C48] leading-snug truncate">
                          {item.name}
                        </div>
                        {item.role && (
                          <div className="text-xs sm:text-[13px] text-[#475569] font-medium truncate mt-0.5">
                            {item.role}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quiet editorial link: Add Your Experience */}
        {showShareButton && (
          <div className="flex justify-center pt-1 relative z-20">
            <Link
              to={shareUrl || `/${currentLang}/share-experience/`}
              className="group inline-flex items-center gap-1.5 pb-1 border-b border-[#032C48]/30 hover:border-[#F15F22] text-xs sm:text-sm font-semibold text-[#032C48] hover:text-[#F15F22] transition-colors duration-200 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-4"
            >
              <span>
                {shareText ||
                  t(
                    "testimonials.shareBtn",
                    isRTL ? "أضف تجربتك معنا" : "Share your experience"
                  )}
              </span>
              {isRTL ? (
                <ArrowUpLeft
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <ArrowUpRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

const Exported = Object.assign(Testimonials, { Testimonials });
export default Exported;
