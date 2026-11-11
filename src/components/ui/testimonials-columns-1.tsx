"use client";
import React, { memo } from "react";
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

const testimonials: TestimonialItem[] = [];

const isArabic = (str?: string) => Boolean(str && /[\u0600-\u06FF]/.test(str));

export const TestimonialsColumn = memo((props: {
  className?: string;
  testimonials: typeof testimonials;
  duration?: number;
}) => {
  const duration = props.duration || 20;

  return (
    <div className={props.className}>
      <div
        className="animate-marquee-vertical flex flex-col gap-3 sm:gap-6 pb-6 bg-transparent w-full hover:[animation-play-state:paused]"
        style={{
          "--marquee-duration": `${duration}s`,
        } as React.CSSProperties}
      >
        {[
          ...new Array(2).fill(0).map((_, index) => (
            <React.Fragment key={index}>
              {props.testimonials.map((item, i) => {
                const { text, image, photo, name, role } = item;
                const rtl = isArabic(text);
                const rating = (item as any).rating || 5;

                return (
                  <div
                    className="p-5 sm:p-7 lg:p-8 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 shadow-xs hover:shadow-md hover:bg-white hover:border-slate-300 transition-all duration-200 w-full flex flex-col justify-between"
                    key={`${index}-${i}`}
                    dir={rtl ? "rtl" : "ltr"}
                  >
                    <div>
                      {/* Rating Stars in Brand Accent Orange */}
                      <div className="flex items-center gap-0.5 sm:gap-1 mb-2 sm:mb-3.5" dir="ltr">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                              starIdx < rating
                                ? "text-[#F15F22] fill-[#F15F22]"
                                : "text-slate-300/80"
                            }`}
                          />
                        ))}
                      </div>

                      {/* Review Quote Text */}
                      <p
                        className={`text-[#032C48] text-xs sm:text-sm leading-relaxed font-normal ${
                          rtl ? "font-baloo text-right" : "font-roboto text-left"
                        }`}
                      >
                        "{text}"
                      </p>
                    </div>

                    {/* Author Details Footer */}
                    <div className="flex items-center gap-2 sm:gap-3 mt-3.5 sm:mt-6 pt-2.5 sm:pt-4 border-t border-[#032C48]/10">
                      <img
                        width={42}
                        height={42}
                        src={getOptimizedImageUrl(
                          image ||
                            photo ||
                            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces",
                          { width: 96, height: 96, crop: "fill", faceGravity: true }
                        )}
                        alt={name}
                        className="h-8 w-8 sm:h-11 sm:w-11 rounded-full object-cover shrink-0 ring-2 ring-white/90 shadow-2xs"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="flex flex-col min-w-0">
                        <div className="font-bold tracking-tight text-xs sm:text-sm text-[#032C48] truncate">
                          {name}
                        </div>
                        <div className="text-[10px] sm:text-xs text-[#032C48]/70 font-medium truncate mt-0.5">
                          {role}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          )),
        ]}
      </div>
    </div>
  );
});

TestimonialsColumn.displayName = "TestimonialsColumn";

export default TestimonialsColumn;
