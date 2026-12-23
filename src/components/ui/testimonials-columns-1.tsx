"use client";
import React, { memo, useState } from "react";
import { Star } from "lucide-react";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";

export interface TestimonialItem {
  text: string;
  image?: string;
  photo?: string;
  name: string;
  role?: string;
  country?: string;
  rating?: number;
}

const isArabic = (str?: string) => Boolean(str && /[\u0600-\u06FF]/.test(str));

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "CW";
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const TestimonialAvatar = ({ src, name }: { src?: string; name: string }) => {
  const [failed, setFailed] = useState(!src);

  if (failed || !src) {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-[#EEF4F8] text-[#032C48] font-bold text-xs flex items-center justify-center shrink-0"
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      width={40}
      height={40}
      src={getOptimizedImageUrl(src, { width: 96, height: 96, crop: "fill", faceGravity: true })}
      alt={name}
      onError={() => setFailed(true)}
      className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg object-cover shrink-0 bg-[#EEF4F8]"
      loading="lazy"
      decoding="async"
    />
  );
};

export const TestimonialsColumn = memo(
  (props: {
    className?: string;
    testimonials: TestimonialItem[];
    duration?: number;
  }) => {
    const duration = props.duration || 20;

    return (
      <div className={props.className}>
        <div
          className="animate-marquee-vertical flex flex-col gap-3 sm:gap-5 pb-5 bg-transparent w-full hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={
            {
              "--marquee-duration": `${duration}s`,
            } as React.CSSProperties
          }
        >
          {[0, 1].map((dupIdx) => (
            <React.Fragment key={dupIdx}>
              {props.testimonials.map((item, i) => {
                const { text, image, photo, name, role } = item;
                const rtl = isArabic(text);
                const rating = item.rating || 5;

                return (
                  <div
                    className="p-5 sm:p-6 lg:p-7 rounded-lg bg-[#F8FAFC] hover:bg-[#EEF4F8] transition-colors duration-200 w-full flex flex-col justify-between"
                    key={`${dupIdx}-${i}`}
                    dir={rtl ? "rtl" : "ltr"}
                  >
                    <div>
                      <div className="flex items-center gap-0.5 sm:gap-1 mb-2.5 sm:mb-3.5" dir="ltr">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            aria-hidden="true"
                            className={`w-3.5 h-3.5 ${
                              starIdx < rating
                                ? "text-[#F15F22] fill-[#F15F22]"
                                : "text-[#CBD5E1]"
                            }`}
                          />
                        ))}
                      </div>

                      <p
                        className={`text-[#032C48] text-xs sm:text-sm leading-relaxed font-normal ${
                          rtl ? "font-baloo text-right" : "font-roboto text-left"
                        }`}
                      >
                        "{text}"
                      </p>
                    </div>

                    <div className="flex items-center gap-3 mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-[#E2E8F0]">
                      <TestimonialAvatar src={image || photo} name={name} />
                      <div className="flex flex-col min-w-0">
                        <div className="font-bold tracking-tight text-xs sm:text-sm text-[#032C48] truncate">
                          {name}
                        </div>
                        <div className="text-[11px] sm:text-xs text-[#64748B] font-medium truncate mt-0.5">
                          {role}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }
);

TestimonialsColumn.displayName = "TestimonialsColumn";

export default TestimonialsColumn;
