import * as React from "react";
import { MoveLeft, MoveRight, MoveDown, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeroLogoMediaPlayer } from "@/components/ui/HeroLogoMediaPlayer";

export interface HeroProps {
  badgeText?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  onPrimaryCtaClick?: () => void;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  onSecondaryCtaClick?: () => void;
  isRTL?: boolean;
}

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
}: HeroProps) {
  return (
    <div
      className="w-full min-h-[95vh] lg:min-h-screen pt-36 pb-12 sm:pb-16 lg:pb-20 flex flex-col justify-end relative overflow-hidden ltr:font-roboto rtl:font-baloo px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Background Ambient Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        <div
          className="absolute -top-32 -right-32 w-[700px] h-[700px] rounded-full blur-3xl opacity-40"
          style={{
            background: "radial-gradient(circle, rgba(241, 95, 34, 0.12) 0%, rgba(241, 95, 34, 0) 70%)",
          }}
        />
        <div
          className="absolute -bottom-32 -left-32 w-[650px] h-[650px] rounded-full blur-3xl opacity-50"
          style={{
            background: "radial-gradient(circle, rgba(179, 222, 226, 0.35) 0%, rgba(179, 222, 226, 0) 70%)",
          }}
        />
      </div>

      {/* Unified Full-Height Video Media Canvas */}
      <HeroLogoMediaPlayer isRTL={isRTL} />

      {/* Hero Content Positioned: Left for English (LTR), Right for Arabic (RTL) */}
      <div className="relative z-20 w-full max-w-2xl lg:max-w-4xl xl:max-w-5xl ltr:ml-0 ltr:mr-auto rtl:ml-auto rtl:mr-0 flex flex-col items-start">
        <div className="flex gap-4 sm:gap-6 flex-col w-full">
          <div className="flex gap-4 sm:gap-5 flex-col">
            <h1
              className={`${
                isRTL ? "text-3xl" : "text-[23px]"
              } sm:text-4xl md:text-5xl lg:text-6xl xl:text-[64px] 2xl:text-[70px] font-bold tracking-tight ltr:text-left rtl:text-right text-[#FBF7F4] ltr:leading-[1.15] sm:ltr:leading-[1.15] rtl:leading-[1.20] sm:rtl:leading-[1.24] whitespace-pre-line drop-shadow-md`}
              style={{ WebkitTextStroke: "1px #032C48", paintOrder: "stroke fill" }}
            >
              {title}
            </h1>
            <p
              className="text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed tracking-normal text-[#FBF7F4]/95 max-w-xl lg:max-w-3xl ltr:mr-auto ltr:ml-0 ltr:text-left rtl:ml-auto rtl:mr-0 rtl:text-right font-medium drop-shadow"
              style={{ WebkitTextStroke: "0.5px #032C48", paintOrder: "stroke fill" }}
            >
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-3 sm:gap-4 pt-3">
            <a
              href={primaryCtaLink}
              onClick={onPrimaryCtaClick}
              className="inline-block"
            >
              <Button
                size="lg"
                className="gap-2.5 sm:gap-3 bg-[#F15F22] hover:bg-[#d94f18] text-white shadow-xl hover:shadow-2xl font-semibold text-base sm:text-lg px-6 sm:px-7 py-6 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>{primaryCtaText}</span>
                <MoveDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
              </Button>
            </a>

            <a
              href={secondaryCtaLink}
              onClick={onSecondaryCtaClick}
              className="inline-block"
            >
              <Button
                size="lg"
                className="gap-2.5 sm:gap-3 border-white/40 bg-white/15 backdrop-blur-md text-white hover:bg-white/30 hover:border-white/70 shadow-lg font-semibold text-base sm:text-lg px-6 sm:px-7 py-6 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                variant="outline"
              >
                <PhoneCall className="w-4 h-4 text-[#F15F22]" />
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
