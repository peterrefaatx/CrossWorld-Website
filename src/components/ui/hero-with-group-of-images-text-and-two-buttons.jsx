import * as React from "react";
import { MoveDown, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroLogoMediaPlayer } from "@/components/ui/HeroLogoMediaPlayer";

function Hero({
  badgeText = "We're live!",
  title = "This is the start of something!",
  description = "Managing a small business today is already tough. Avoid further complications by ditching outdated, tedious trade methods. Our goal is to streamline SMB trade, making it easier and faster than ever.",
  primaryCtaText = "Sign up here",
  primaryCtaLink = "#",
  onPrimaryCtaClick,
  secondaryCtaText = "Book a call",
  secondaryCtaLink = "#",
  onSecondaryCtaClick,
  isRTL = false,
  onVideoReady,
}) {
  return (
    <div
      data-hero-section="true"
      className="w-full min-h-[82svh] sm:min-h-[90svh] lg:min-h-[100dvh] pt-28 sm:pt-36 pb-8 sm:pb-14 lg:pb-20 flex flex-col justify-end relative overflow-hidden font-opensans px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Top scrim so white mobile/desktop navbar controls stay readable over bright sky */}
      <div
        className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#01111d]/75 via-[#01111d]/35 to-transparent pointer-events-none z-10"
        aria-hidden="true"
      />

      {/* Refined Directional Scrim for Optimal Contrast without Artificial Radial Glows */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#01111d]/90 via-[#01111d]/40 to-transparent pointer-events-none -z-10"
        aria-hidden="true"
      />

      {/* Unified Full-Height Video Media Canvas */}
      <HeroLogoMediaPlayer isRTL={isRTL} onVideoReady={onVideoReady} />

      {/* Hero Content Positioned: Left for English (LTR), Right for Arabic (RTL) */}
      <div className="relative z-20 w-full max-w-2xl lg:max-w-4xl xl:max-w-5xl ltr:ml-0 ltr:mr-auto rtl:ml-auto rtl:mr-0 flex flex-col items-start">
        <div className="flex gap-4 sm:gap-6 flex-col w-full">
          <div className="flex gap-4 sm:gap-5 flex-col">
            <h1
              className={`${isRTL ? "text-[28px] xs:text-[32px] sm:text-4xl" : "text-[23px] sm:text-4xl"
                } md:text-5xl lg:text-6xl xl:text-[64px] 2xl:text-[70px] font-bold tracking-tight ltr:text-left rtl:text-right text-[#FBF7F4] ltr:leading-[1.2] sm:ltr:leading-[1.15] rtl:leading-[1.3] sm:rtl:leading-[1.24] break-words max-w-full`}
            >
              {title}
            </h1>
            <p
              className="text-sm sm:text-lg md:text-xl lg:text-2xl leading-relaxed tracking-normal text-[#FBF7F4]/95 max-w-xl lg:max-w-3xl ltr:mr-auto ltr:ml-0 ltr:text-left rtl:ml-auto rtl:mr-0 rtl:text-right font-medium break-words"
            >
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-2.5 sm:gap-4 pt-2 sm:pt-3">
            <a
              href={primaryCtaLink}
              onClick={onPrimaryCtaClick}
              className="inline-block"
            >
              <Button
                size="lg"
                className="gap-2 sm:gap-3 rounded-lg bg-[#F15F22] hover:bg-[#d94f18] text-white shadow-md hover:shadow-lg font-semibold text-sm sm:text-lg h-11 sm:h-12 px-5 sm:px-8 transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>{primaryCtaText}</span>
                <MoveDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </Button>
            </a>

            <a
              href={secondaryCtaLink}
              onClick={onSecondaryCtaClick}
              className="inline-block lg:hidden"
            >
              <Button
                size="lg"
                className="gap-2 sm:gap-3 rounded-lg border border-white/35 bg-[#01111d]/40 hover:bg-white/20 hover:border-white/70 backdrop-blur-md text-white font-semibold text-sm sm:text-lg h-11 sm:h-12 px-5 sm:px-8 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                variant="outline"
              >
                <PhoneCall className="w-4 h-4 text-[#F15F22]" aria-hidden="true" />
                <span>{secondaryCtaText}</span>
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export { Hero };
