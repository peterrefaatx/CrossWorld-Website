import { AnimatedButton } from "@/components/ui/animated-button";
import { ArrowLeft } from "lucide-react";
import { memo } from "react";

function CTAStrip({ title, highlight, buttonText = "احجز استشارتك المجانية" }) {
  return (
    <section dir="rtl" className="py-20 bg-gradient-to-b from-background/95 via-card/60 to-card relative overflow-hidden">
      <div className="absolute inset-0 bg-radial-glow opacity-50"></div>
      {/* Enhanced depth with layered gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-accent/5 pointer-events-none"></div>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-right relative">
          
          <div className="max-w-2xl relative z-10">
            <h2 className="font-changa text-2xl lg:text-4xl font-bold text-white mb-4 leading-tight">
              {title}{" "}
              <span className="text-accent text-glow">{highlight}</span>
            </h2>
            <p className="text-muted-foreground text-base lg:text-lg">
              لا تدع الإجراءات القانونية تعيق حلمك. تواصل معنا اليوم واحصل على استشارة مجانية
            </p>
          </div>
          
          <AnimatedButton href="/contact" className="text-lg font-bold px-10 py-5">
            <span className="flex items-center gap-2">
              {buttonText}
              <ArrowLeft className="w-5 h-5" />
            </span>
          </AnimatedButton>
        </div>
      </div>
    </section>
  );
}

export default memo(CTAStrip);

