"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Star, MessageSquarePlus, ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import staticTestimonials from "@/data/testimonials";

export interface TestimonialItem {
  id?: number | string;
  quote?: string;
  text?: string;
  content?: string;
  author?: string;
  name?: string;
  role?: string;
  company?: string;
  country?: string;
  rating?: number;
  photo?: string;
  image?: string;
  avatar?: string;
}

const hasArabic = (str?: string) => Boolean(str && /[\u0600-\u06FF]/.test(str));

interface TestimonialsEditorialProps {
  testimonials?: TestimonialItem[];
}

export default function TestimonialsEditorial({
  testimonials: propTestimonials,
}: TestimonialsEditorialProps) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n?.language || "ar";
  const isRTL = currentLang === "ar";
  const [active, setActive] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [imgError, setImgError] = useState<Record<string | number, boolean>>({});

  // Use database testimonials by default
  const rawList =
    propTestimonials && propTestimonials.length > 0
      ? propTestimonials
      : staticTestimonials;

  // Ensure Maria Ashraf is the first testimonial
  const mariaFirstList = [...rawList].sort((a: any, b: any) => {
    const isAMaria = (a?.name || "").toLowerCase().includes("maria");
    const isBMaria = (b?.name || "").toLowerCase().includes("maria");
    if (isAMaria && !isBMaria) return -1;
    if (!isAMaria && isBMaria) return 1;
    return 0;
  });

  // Normalize data with authentic client photos and database fields
  const testimonials = mariaFirstList.map((item: any, idx: number) => ({
    id: item.id || idx + 1,
    quote: item.text || item.content || item.quote || "",
    author: item.name || item.author || (isRTL ? "عميل موثق" : "Verified Client"),
    role: item.role || (isRTL ? "عميل معتمد" : "Verified Resident"),
    company: item.country || item.company || (isRTL ? "إسبانيا" : "Spain"),
    rating: typeof item.rating === "number" ? item.rating : 5,
    photo: item.photo || item.image || item.avatar || "",
  }));

  const handleChange = (index: number) => {
    if (index === active || isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActive(index);
      setTimeout(() => setIsTransitioning(false), 50);
    }, 280);
  };

  const handlePrev = () => {
    const newIndex = active === 0 ? testimonials.length - 1 : active - 1;
    handleChange(newIndex);
  };

  const handleNext = () => {
    const newIndex = active === testimonials.length - 1 ? 0 : active + 1;
    handleChange(newIndex);
  };

  const current = testimonials[active] || testimonials[0];
  const hasValidPhoto = Boolean(current?.photo && !imgError[current.id]);

  // Initials for avatar fallback
  const getInitials = (name?: string) => {
    if (!name) return "CW";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={`w-full max-w-4xl mx-auto px-4 sm:px-6 bg-white ${
        isRTL ? "font-baloo" : "font-roboto"
      }`}
    >
      {/* Top Header Badge */}
      <div className="flex items-center gap-2 mb-8 sm:mb-10">
        <span className="inline-flex items-center px-3 py-1 text-xs font-bold rounded-md bg-[#F15F22] text-white shadow-sm tracking-wide">
          {isRTL ? "تجارب حقيقية" : "Client Stories"}
        </span>
        <span className="text-xs font-semibold text-[#032C48]/80">
          {isRTL ? "من واقع عملائنا المعتمدين في إسبانيا" : "From verified CrossWorld clients in Spain"}
        </span>
      </div>

      {/* Main Testimonial Area - No Container, Clean on Pure White Background */}
      <div className="flex flex-col sm:flex-row items-start gap-6 sm:gap-10">
        {/* Index number - reduced size */}
        <span
          className="text-[48px] sm:text-[64px] md:text-[76px] font-extrabold leading-none text-[#032C48]/10 select-none transition-all duration-500 shrink-0 font-mono"
          style={{ fontFeatureSettings: '"tnum"' }}
        >
          {String(active + 1).padStart(2, "0")}
        </span>

        <div className="flex-1 pt-1 sm:pt-2 w-full">
          {/* Star Rating */}
          <div className="flex items-center gap-1 mb-3" dir="ltr">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 shrink-0 ${
                  i < (current.rating || 5)
                    ? "text-amber-400 fill-amber-400"
                    : "text-gray-200"
                }`}
              />
            ))}
          </div>

          {/* Quote text - nicely reduced size */}
          <blockquote
            dir={hasArabic(current.quote) ? "rtl" : isRTL ? "rtl" : "ltr"}
            className={`text-base sm:text-lg md:text-xl font-semibold leading-relaxed text-[#032C48] tracking-tight transition-all duration-300 ${
              hasArabic(current.quote) ? "font-baloo text-right" : isRTL ? "font-baloo" : "font-roboto"
            } ${
              isTransitioning
                ? isRTL
                  ? "opacity-0 -translate-x-4"
                  : "opacity-0 translate-x-4"
                : "opacity-100 translate-x-0"
            }`}
          >
            "{current.quote}"
          </blockquote>

          {/* Author info with authentic photo from database */}
          <div
            className={`mt-6 sm:mt-8 group cursor-default transition-all duration-300 delay-100 ${
              isTransitioning ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="flex items-center gap-3.5">
              {/* Authentic Photo or Elegant Initial Avatar */}
              <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-[#F15F22] shrink-0 shadow-md bg-[#032C48] flex items-center justify-center">
                {hasValidPhoto ? (
                  <img
                    src={current.photo}
                    alt={current.author}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={() => {
                      setImgError((prev) => ({ ...prev, [current.id]: true }));
                    }}
                  />
                ) : (
                  <span className="text-white font-bold text-sm select-none">
                    {getInitials(current.author)}
                  </span>
                )}
              </div>

              <div>
                <p className={`font-extrabold text-sm sm:text-base text-[#032C48] leading-tight ${hasArabic(current.author) ? "font-baloo" : ""}`}>
                  {current.author}
                </p>
                <p className={`text-xs sm:text-[13px] mt-0.5 flex flex-wrap items-center gap-1.5 ${hasArabic(current.role) ? "font-baloo" : ""}`}>
                  {current.role ? (
                    <span className="font-bold text-[#F15F22]">
                      {current.role}
                    </span>
                  ) : null}
                  {current.role && current.company ? (
                    <span className="text-[#032C48]/30 font-bold">•</span>
                  ) : null}
                  {current.company ? (
                    <span className="font-medium text-[#032C48]/75">
                      {current.company}
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation - Indicators & Clean Clickable Icon Arrows */}
      <div className="mt-12 sm:mt-16 flex items-center justify-between pt-6 border-t border-[#032C48]/15">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => handleChange(index)}
                aria-label={`Go to testimonial ${index + 1}`}
                className="group relative py-3 cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ease-out ${
                    index === active
                      ? "w-10 sm:w-14 bg-[#F15F22]"
                      : "w-4 sm:w-6 bg-[#032C48]/20 group-hover:w-8 group-hover:bg-[#032C48]/40"
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#032C48]/80 tracking-wider font-mono">
            {String(active + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
          </span>
        </div>

        {/* Clickable Icons without container in Navy Blue */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={isRTL ? handleNext : handlePrev}
            aria-label="Previous testimonial"
            className="text-[#032C48]/70 hover:text-[#F15F22] hover:scale-110 active:scale-95 transition-all duration-200 p-1 cursor-pointer focus:outline-none"
          >
            {isRTL ? <ChevronRight className="w-7 h-7 sm:w-8 sm:h-8" /> : <ChevronLeft className="w-7 h-7 sm:w-8 sm:h-8" />}
          </button>
          <button
            type="button"
            onClick={isRTL ? handlePrev : handleNext}
            aria-label="Next testimonial"
            className="text-[#032C48]/70 hover:text-[#F15F22] hover:scale-110 active:scale-95 transition-all duration-200 p-1 cursor-pointer focus:outline-none"
          >
            {isRTL ? <ChevronLeft className="w-7 h-7 sm:w-8 sm:h-8" /> : <ChevronRight className="w-7 h-7 sm:w-8 sm:h-8" />}
          </button>
        </div>
      </div>

      {/* Navy Blue Clickable Text Link with Arrow */}
      <div className="mt-8 flex justify-end">
        <Link
          id="share-experience-btn"
          to={`/${currentLang}/share-experience`}
          className="group inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#032C48] hover:text-[#F15F22] transition-colors duration-200 cursor-pointer select-none"
        >
          <MessageSquarePlus className="w-4 h-4 text-[#032C48] group-hover:text-[#F15F22] transition-colors" />
          <span>{t("testimonials.shareBtn", isRTL ? "شارك تجربتك معنا" : "Share your experience")}</span>
          {isRTL ? (
            <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
          ) : (
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          )}
        </Link>
      </div>
    </div>
  );
}
