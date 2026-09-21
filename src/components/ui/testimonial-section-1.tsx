"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { motion, Variants } from "motion/react";
import { Star, MessageSquarePlus, ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export interface Testimonial {
  name: string;
  role: string;
  image: string;
  quote: string;
  className: string;
  imageBorderColor?: string;
  rating?: number;
  country?: string;
}

const hasArabic = (str?: string) => Boolean(str && /[\u0600-\u06FF]/.test(str));

// Curated light palette: clean, borderless, sharp rectangular cards (rounded-none, border-0)
const bentoTemplates = [
  {
    // Slot 0: Maria Ashraf (Soft Dusty Navy Tint) - compact / shorter
    className: "bg-[#E1EAF2] text-[#032C48] shadow-xs hover:shadow-md rounded-none border-0",
    imageBorderColor: "",
  },
  {
    // Slot 1: Crisp Slate Tint (Standard)
    className: "lg:col-span-1 bg-[#EAEFF5] text-[#0F172A] shadow-xs hover:shadow-md rounded-none border-0",
    imageBorderColor: "",
  },
  {
    // Slot 2: Soothing Stone/Sage Tint (Standard)
    className: "lg:col-span-1 bg-[#E4ECE7] text-[#032C48] shadow-xs hover:shadow-md rounded-none border-0",
    imageBorderColor: "",
  },
  {
    // Slot 3: Warm Sand/Linen Tint (Standard)
    className: "lg:col-span-1 bg-[#EDEFEA] text-[#0F172A] shadow-xs hover:shadow-md rounded-none border-0",
    imageBorderColor: "",
  },
  {
    // Slot 4: Cool Pearl Tint (Standard)
    className: "lg:col-span-1 bg-[#E7ECF2] text-[#0F172A] shadow-xs hover:shadow-md rounded-none border-0",
    imageBorderColor: "",
  },
  {
    // Slot 5: Soft Azure Slate Tint (Wide on desktop - Row 3 Left)
    className: "col-span-1 lg:col-span-2 bg-[#DFE9F4] text-[#032C48] shadow-xs hover:shadow-md rounded-none border-0",
    imageBorderColor: "",
  },
  {
    // Slot 6: Soft Warm Sage Tint (Standard - Row 3 Right)
    className: "lg:col-span-1 bg-[#E4ECE7] text-[#032C48] shadow-xs hover:shadow-md rounded-none border-0",
    imageBorderColor: "",
  },
];

export const defaultTestimonials: Testimonial[] = [
  {
    name: "Sarah Chen",
    role: "CEO of DataFlow Technologies",
    image:
      "https://res.cloudinary.com/harshitproject/image/upload/v1746774430/member-five.png",
    quote:
      "SolaceUI transformed our design workflow. What used to take weeks now takes days, and our product consistency has never been better.",
    className: bentoTemplates[0].className,
    imageBorderColor: "",
    rating: 5,
  },
  {
    name: "Marcus Rodriguez",
    role: "CEO of Quantum Labs",
    image:
      "https://res.cloudinary.com/harshitproject/image/upload/v1746774430/member-one.png",
    quote:
      "We've tried every UI framework out there. SolaceUI is the first that actually delivers. Our time-to-market improved by 40%",
    className: bentoTemplates[1].className,
    imageBorderColor: "",
    rating: 5,
  },
  {
    name: "Oilivia Koe",
    role: "CEO of Nexus Digital",
    image:
      "https://res.cloudinary.com/harshitproject/image/upload/v1774017708/member-six.png",
    quote:
      "SolaceUI has become non-negotiable in our tech stack. It's elegant, powerful, and scaled beautifully with us from seed to Series B",
    className: bentoTemplates[2].className,
    imageBorderColor: "",
    rating: 5,
  },
  {
    name: "David Kim",
    role: "CEO of Streamline Software",
    image:
      "https://res.cloudinary.com/harshitproject/image/upload/v1746774430/member-two.png",
    quote:
      "Perfect balance between flexibility and structure. Our design system went from scattered mess to cohesive asset. ROI was evident in Q1.",
    className: bentoTemplates[3].className,
    imageBorderColor: "",
    rating: 5,
  },
  {
    name: "James Mitchell",
    role: "CEO of Visionary Apps",
    image:
      "https://res.cloudinary.com/harshitproject/image/upload/v1746774430/member-four.png",
    quote:
      "The accessibility features are built-in, not bolted-on. It's rare to find a tool that makes both designers and developers genuinely happy",
    className: bentoTemplates[4].className,
    imageBorderColor: "",
    rating: 5,
  },
  {
    name: "Amara Okonkwo",
    role: "CEO of Horizon Platforms",
    image:
      "https://res.cloudinary.com/harshitproject/image/upload/v1746774430/member-three.png",
    quote:
      "We migrated our entire product in under three months. The performance improvements alone justified the switch. Highly recommend",
    className: bentoTemplates[5].className,
    imageBorderColor: "",
    rating: 5,
  },
];

interface Testimonial1Props {
  testimonials?: any[];
  title?: string;
  badge?: string;
  className?: string;
}

export default function Testimonial1({
  testimonials: propTestimonials,
  title: propTitle,
  badge: propBadge,
  className: customClassName,
}: Testimonial1Props = {}) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n?.language || "ar";
  const isRTL = currentLang === "ar";
  const [currentPage, setCurrentPage] = useState(0);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const toggleCardExpansion = (key: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Normalize incoming testimonials data (from DB/static) or use defaults
  const normalizedTestimonials: Testimonial[] = React.useMemo(() => {
    if (!propTestimonials || propTestimonials.length === 0) {
      return defaultTestimonials;
    }

    // Prioritize Maria Ashraf first if present
    const sorted = [...propTestimonials].sort((a: any, b: any) => {
      const isAMaria = (a?.name || "").toLowerCase().includes("maria");
      const isBMaria = (b?.name || "").toLowerCase().includes("maria");
      if (isAMaria && !isBMaria) return -1;
      if (!isAMaria && isBMaria) return 1;
      return 0;
    });

    return sorted.map((item: any, index: number) => {
      const template = bentoTemplates[index % bentoTemplates.length];
      const roleText = item.role
        ? item.country
          ? `${item.role} • ${item.country}`
          : item.role
        : item.country || (isRTL ? "عميل موثق" : "Verified Client");

      return {
        name: item.name || item.author || (isRTL ? "عميل موثق" : "Verified Client"),
        role: roleText,
        quote: item.quote || item.text || item.content || "",
        image:
          item.image ||
          item.photo ||
          item.avatar ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            item.name || "Client"
          )}&background=032C48&color=fff`,
        className: template.className,
        imageBorderColor: template.imageBorderColor,
        rating: typeof item.rating === "number" ? item.rating : 5,
        country: item.country,
      };
    });
  }, [propTestimonials, isRTL]);

  const pageSize = 7;
  const totalPages = Math.ceil(normalizedTestimonials.length / pageSize);
  const currentTestimonials = normalizedTestimonials.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.35,
        ease: "easeOut" as const,
      },
    },
  };

  const displayTitle =
    propTitle ||
    t("testimonials.title", isRTL ? "ماذا يقولون عنا" : "What They Say About Us");

  const displayBadge =
    propBadge ||
    t("testimonials.label", isRTL ? "آراء العملاء" : "Client Reviews");

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={cn(
        "w-full py-12 sm:py-16 bg-[#F8FAFC] text-neutral-900 transition-colors duration-300",
        isRTL ? "font-baloo" : "font-roboto",
        customClassName
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Bento Grid: Sharp rectangular borderless cards (2 in a line on mobile, 3 on desktop) */}
        <motion.div
          key={currentPage}
          className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 md:gap-6 auto-rows-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {/* Column 1 on Page 0: Small Title Card + Shorter Maria Ashraf Card (Side-by-side on mobile line 1, stacked on desktop) */}
          {currentPage === 0 ? (
            <>
              <div className="contents lg:flex lg:flex-col lg:col-span-1 lg:row-span-2 lg:gap-6">
                {/* The Small Title Card (Compact & small on mobile, elegant on desktop) */}
                <motion.div
                  variants={itemVariants}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className="relative p-2.5 sm:p-6 md:p-7 rounded-none border-0 bg-[#EEF4F8] text-[#032C48] flex flex-col justify-between shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden col-span-1"
                >
                  {/* Logo Stencil Watermark */}
                  <div
                    className="absolute -bottom-6 -right-6 rtl:-left-6 rtl:right-auto w-20 h-20 sm:w-56 sm:h-56 pointer-events-none select-none z-0 opacity-30 sm:opacity-65"
                    aria-hidden="true"
                  >
                    <img
                      src="/images/logostencil.svg"
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="relative z-10">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-xs font-bold rounded-none bg-[#F15F22] text-white shadow-xs tracking-wide w-fit mb-1.5 sm:mb-3.5">
                      {displayBadge}
                    </span>
                    <h2 className="text-xs sm:text-2xl lg:text-[26px] font-bold tracking-tight text-[#032C48] leading-tight rtl:font-cairo">
                      {displayTitle}
                    </h2>
                  </div>
                  <div className="relative z-10 pt-1.5 sm:pt-4 flex items-center justify-between text-[#032C48]/60 text-[9.5px] sm:text-xs font-medium border-t border-[#032C48]/10 mt-2 sm:mt-4">
                    <span className={isRTL ? "font-baloo" : "font-roboto"}>{isRTL ? "تقييمات معتمدة" : "Verified"}</span>
                    <div className="flex items-center gap-0.5 sm:gap-1 text-amber-500">
                      <Star className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 fill-amber-400" />
                      <span className="font-bold text-[#032C48] text-[9.5px] sm:text-xs">5.0</span>
                    </div>
                  </div>
                </motion.div>

                {/* Maria Ashraf Card (2nd card on line 1 on mobile) */}
                {currentTestimonials[0] && (() => {
                  const cardKey = `card-${currentPage}-0`;
                  const isExpanded = Boolean(expandedCards[cardKey]);
                  const hasMore = (currentTestimonials[0].quote?.length || 0) > 85;

                  return (
                    <motion.div
                      variants={itemVariants}
                      whileHover={{ y: -3, transition: { duration: 0.2 } }}
                      onClick={() => hasMore && toggleCardExpansion(cardKey)}
                      className={cn(
                        "p-2.5 sm:p-6 md:p-7 rounded-none border-0 flex flex-col justify-between transition-all duration-300 flex-1 col-span-1",
                        hasMore && "cursor-pointer",
                        currentTestimonials[0].className
                      )}
                    >
                      <div>
                        {/* Star Rating */}
                        <div className="flex items-center gap-0.5 sm:gap-1 mb-1.5 sm:mb-3.5" dir="ltr">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "w-2.5 h-2.5 sm:w-4 sm:h-4 shrink-0",
                                i < (currentTestimonials[0].rating || 5)
                                  ? "text-amber-500 fill-amber-400"
                                  : "text-neutral-300"
                              )}
                            />
                          ))}
                        </div>

                        {/* Quote Text */}
                        <p
                          dir={hasArabic(currentTestimonials[0].quote) ? "rtl" : "ltr"}
                          className={cn(
                            "text-[10.5px] sm:text-[14.5px] text-[#1E293B] font-medium leading-snug sm:leading-relaxed mb-1 sm:mb-4",
                            !isExpanded && "line-clamp-3 sm:line-clamp-none",
                            hasArabic(currentTestimonials[0].quote) ? "font-baloo text-right" : "font-roboto text-left"
                          )}
                        >
                          "{currentTestimonials[0].quote}"
                        </p>

                        {/* Read More / Read Less on Mobile */}
                        {hasMore && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCardExpansion(cardKey);
                            }}
                            className="sm:hidden text-[10px] font-bold text-[#F15F22] hover:text-[#032C48] transition-colors cursor-pointer mb-2 inline-flex items-center gap-0.5 select-none"
                          >
                            <span>{isExpanded ? (isRTL ? "عرض أقل" : "Read less") : (isRTL ? "اقرأ المزيد" : "Read more")}</span>
                            <span className="text-[8px]">{isExpanded ? "▲" : "▼"}</span>
                          </button>
                        )}
                      </div>

                      {/* Author Info */}
                      <div className="flex items-center gap-2 sm:gap-3.5 pt-1.5 sm:pt-3 border-t border-[#032C48]/10">
                        <div className="relative w-7 h-7 sm:w-10 sm:h-10 rounded-none overflow-hidden shrink-0 bg-white/70">
                          <Image
                            src={currentTestimonials[0].image}
                            alt={currentTestimonials[0].name}
                            fill
                            className="object-cover object-top"
                            sizes="40px"
                            loading="lazy"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className={cn(
                            "font-bold text-xs sm:text-base leading-tight truncate text-[#032C48]",
                            hasArabic(currentTestimonials[0].name) ? "font-baloo" : "font-roboto"
                          )}>
                            {currentTestimonials[0].name}
                          </h4>
                          <p className={cn(
                            "text-[9px] sm:text-xs text-[#032C48]/75 truncate mt-0.5 font-medium",
                            hasArabic(currentTestimonials[0].role) ? "font-baloo" : "font-roboto"
                          )}>
                            {currentTestimonials[0].role}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}
              </div>

              {/* Remaining Testimonials (Indexes 1+) */}
              {currentTestimonials.slice(1).map((testimonial, index) => {
                const cardKey = `card-${currentPage}-${index + 1}`;
                const isExpanded = Boolean(expandedCards[cardKey]);
                const hasMore = (testimonial.quote?.length || 0) > 85;
                const isTall =
                  testimonial.className.includes("lg:row-span-2") ||
                  testimonial.className.includes("lg:col-span-2");

                return (
                  <motion.div
                    key={cardKey}
                    variants={itemVariants}
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    onClick={() => hasMore && toggleCardExpansion(cardKey)}
                    className={cn(
                      "p-2.5 sm:p-6 md:p-8 rounded-none border-0 flex flex-col justify-between transition-all duration-300 col-span-1",
                      hasMore && "cursor-pointer",
                      testimonial.className
                    )}
                  >
                    <div>
                      {/* Star Rating */}
                      <div className="flex items-center gap-0.5 sm:gap-1 mb-1.5 sm:mb-4" dir="ltr">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "w-2.5 h-2.5 sm:w-4 sm:h-4 shrink-0",
                              i < (testimonial.rating || 5)
                                ? "text-amber-500 fill-amber-400"
                                : "text-neutral-300"
                            )}
                          />
                        ))}
                      </div>

                      {/* Quote Text */}
                      <p
                        dir={hasArabic(testimonial.quote) ? "rtl" : "ltr"}
                        className={cn(
                          "leading-snug sm:leading-relaxed mb-1.5 sm:mb-6 tracking-normal",
                          !isExpanded && "line-clamp-3 sm:line-clamp-none",
                          hasArabic(testimonial.quote) ? "font-baloo text-right" : "font-roboto text-left",
                          isTall
                            ? "text-[11px] sm:text-lg lg:text-[19px] font-semibold text-[#032C48]"
                            : "text-[10.5px] sm:text-[15px] text-[#1E293B] font-normal sm:font-medium"
                        )}
                      >
                        "{testimonial.quote}"
                      </p>

                      {/* Read More / Read Less on Mobile */}
                      {hasMore && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCardExpansion(cardKey);
                          }}
                          className="sm:hidden text-[10px] font-bold text-[#F15F22] hover:text-[#032C48] transition-colors cursor-pointer mb-2 inline-flex items-center gap-0.5 select-none"
                        >
                          <span>{isExpanded ? (isRTL ? "عرض أقل" : "Read less") : (isRTL ? "اقرأ المزيد" : "Read more")}</span>
                          <span className="text-[8px]">{isExpanded ? "▲" : "▼"}</span>
                        </button>
                      )}
                    </div>

                    {/* Author Info (borderless) */}
                    <div className="flex items-center gap-2 sm:gap-3.5 pt-1.5 sm:pt-4 border-t border-[#032C48]/10">
                      <div className="relative w-7 h-7 sm:w-11 sm:h-11 rounded-none overflow-hidden shrink-0 bg-white/70">
                        <Image
                          src={testimonial.image}
                          alt={testimonial.name}
                          fill
                          className="object-cover object-top"
                          sizes="44px"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className={cn(
                          "font-bold text-xs sm:text-base leading-tight truncate text-[#032C48]",
                          hasArabic(testimonial.name) ? "font-baloo" : "font-roboto"
                        )}>
                          {testimonial.name}
                        </h4>
                        <p className={cn(
                          "text-[9px] sm:text-[13px] text-[#032C48]/75 truncate mt-0.5 font-medium",
                          hasArabic(testimonial.role) ? "font-baloo" : "font-roboto"
                        )}>
                          {testimonial.role}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </>
          ) : (
            currentTestimonials.map((testimonial, index, arr) => {
              const cardKey = `card-${currentPage}-${index}`;
              const isExpanded = Boolean(expandedCards[cardKey]);
              const hasMore = (testimonial.quote?.length || 0) > 85;
              const isTall =
                testimonial.className.includes("lg:row-span-2") ||
                testimonial.className.includes("lg:col-span-2");
              const isLast = index === arr.length - 1;
              const isOrphan = isLast && (arr.length % 2 !== 0);

              return (
                <motion.div
                  key={cardKey}
                  variants={itemVariants}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  onClick={() => hasMore && toggleCardExpansion(cardKey)}
                  className={cn(
                    "p-2.5 sm:p-6 md:p-8 rounded-none border-0 flex flex-col justify-between transition-all duration-300 col-span-1",
                    hasMore && "cursor-pointer",
                    testimonial.className,
                    isOrphan && "col-span-2 md:col-span-2 lg:col-span-1"
                  )}
                >
                  <div>
                    {/* Star Rating */}
                    <div className="flex items-center gap-0.5 sm:gap-1 mb-1.5 sm:mb-4" dir="ltr">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "w-2.5 h-2.5 sm:w-4 sm:h-4 shrink-0",
                            i < (testimonial.rating || 5)
                              ? "text-amber-500 fill-amber-400"
                              : "text-neutral-300"
                          )}
                        />
                      ))}
                    </div>

                    {/* Quote Text */}
                    <p
                      dir={hasArabic(testimonial.quote) ? "rtl" : "ltr"}
                      className={cn(
                        "leading-snug sm:leading-relaxed mb-1.5 sm:mb-6 tracking-normal",
                        !isExpanded && "line-clamp-3 sm:line-clamp-none",
                        hasArabic(testimonial.quote) ? "font-baloo text-right" : "font-roboto text-left",
                        isTall
                          ? "text-[11px] sm:text-lg lg:text-[19px] font-semibold text-[#032C48]"
                          : "text-[10.5px] sm:text-[15px] text-[#1E293B] font-normal sm:font-medium"
                      )}
                    >
                      "{testimonial.quote}"
                    </p>

                    {/* Read More / Read Less on Mobile */}
                    {hasMore && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCardExpansion(cardKey);
                        }}
                        className="sm:hidden text-[10px] font-bold text-[#F15F22] hover:text-[#032C48] transition-colors cursor-pointer mb-2 inline-flex items-center gap-0.5 select-none"
                      >
                        <span>{isExpanded ? (isRTL ? "عرض أقل" : "Read less") : (isRTL ? "اقرأ المزيد" : "Read more")}</span>
                        <span className="text-[8px]">{isExpanded ? "▲" : "▼"}</span>
                      </button>
                    )}
                  </div>

                  {/* Author Info (borderless) */}
                  <div className="flex items-center gap-2 sm:gap-3.5 pt-1.5 sm:pt-4 border-t border-[#032C48]/10">
                    <div className="relative w-7 h-7 sm:w-11 sm:h-11 rounded-none overflow-hidden shrink-0 bg-white/70">
                      <Image
                        src={testimonial.image}
                        alt={testimonial.name}
                        fill
                        className="object-cover object-top"
                        sizes="44px"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className={cn(
                        "font-bold text-xs sm:text-base leading-tight truncate text-[#032C48]",
                        hasArabic(testimonial.name) ? "font-baloo" : "font-roboto"
                      )}>
                        {testimonial.name}
                      </h4>
                      <p className={cn(
                        "text-[9px] sm:text-[13px] text-[#032C48]/75 truncate mt-0.5 font-medium",
                        hasArabic(testimonial.role) ? "font-baloo" : "font-roboto"
                      )}>
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>

        {/* Multi-page pagination if > 6 testimonials */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={currentPage === 0}
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              className="p-2.5 rounded-none bg-white text-[#032C48] disabled:opacity-30 hover:bg-neutral-100 transition cursor-pointer shadow-xs"
              aria-label="Previous testimonials"
            >
              {isRTL ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentPage(i)}
                  className={cn(
                    "h-1.5 rounded-none transition-all duration-300 cursor-pointer",
                    currentPage === i
                      ? "w-8 bg-[#F15F22]"
                      : "w-3 bg-[#032C48]/20 hover:bg-[#032C48]/40"
                  )}
                  aria-label={`Page ${i + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              disabled={currentPage === totalPages - 1}
              onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
              className="p-2.5 rounded-none bg-white text-[#032C48] disabled:opacity-30 hover:bg-neutral-100 transition cursor-pointer shadow-xs"
              aria-label="Next testimonials"
            >
              {isRTL ? <ChevronLeftIcon /> : <ChevronRightIcon />}
            </button>
          </div>
        )}

        {/* Bottom CTA to share experience */}
        <div className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className={cn(
            "text-xs sm:text-sm text-[#032C48]/70 font-medium",
            isRTL ? "font-baloo" : "font-roboto"
          )}>
            {isRTL
              ? "جميع التقييمات مأخوذة من عملاء حقيقيين حصلوا على خدماتنا القانونية"
              : "All testimonials are from verified clients who completed their residency process with us."}
          </span>

          <Link
            to={`/${currentLang}/share-experience`}
            className="group inline-flex items-center gap-2 text-sm font-bold text-[#032C48] hover:text-[#F15F22] transition-colors duration-200"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#F15F22]" />
            <span>{t("testimonials.shareBtn", isRTL ? "شارك تجربتك معنا" : "Share your experience")}</span>
            {isRTL ? (
              <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
            ) : (
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ChevronLeftIcon() {
  return (
    <svg className="w-5 h-5 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg className="w-5 h-5 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}
