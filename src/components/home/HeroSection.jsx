import { motion } from "framer-motion";
import { ArrowLeft, Star } from "lucide-react";

export default function HeroSection() {
  const heroSettings = {
    title_line1: "شريكك القانوني",
    title_line2: "للإقامة في إسبانيا",
    description: "نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني.",
    accent_word: "إسبانيا"
  };

  const highlightText = (text, accentWord) => {
    if (!accentWord) return text;
    const parts = text.split(accentWord);
    return parts.map((part, i) => (
      <span key={i}>
        {part}
        {i < parts.length - 1 && (
          <span className="text-accent">{accentWord}</span>
        )}
      </span>
    ));
  };

  return (
    <section dir="rtl" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-background min-h-[85vh] flex items-center">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/headerhome.jpg"
          alt="Madrid City"
          className="w-full h-full object-cover"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-background/80" />
        <div className="absolute inset-0 bg-radial-glow opacity-80" />
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.03]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-12 leading-[1.2]">
              <span className="block mb-4 sm:mb-8 lg:mb-12">{highlightText(heroSettings.title_line1, heroSettings.accent_word)}</span>
              <span className="block">{highlightText(heroSettings.title_line2, heroSettings.accent_word)}</span>
            </h1>

            <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed mb-10">
              {heroSettings.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              {/* Primary CTA Button */}
              <motion.a
                href="/contact"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] rounded-xl shadow-[0_0_30px_rgba(234,88,12,0.3)] hover:shadow-[0_0_40px_rgba(234,88,12,0.5)] transition-all duration-300 hover:bg-[position:100%_0] overflow-hidden"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                <span className="relative flex items-center gap-2">
                  ابدأ رحلتك معنا
                  <ArrowLeft className="w-5 h-5 group-hover:translate-x-[-4px] transition-transform duration-300" />
                </span>
              </motion.a>
              
              {/* Secondary Outline Button */}
              <motion.a
                href="#services"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-white bg-white/5 backdrop-blur-sm rounded-xl border-2 border-white/30 hover:bg-white/10 hover:border-white/50 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all duration-300"
              >
                <span className="relative flex items-center gap-2">
                  استعرض خدماتنا
                  <svg 
                    className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </motion.a>
            </div>
            
            {/* Trust Metrics */}
            <div className="flex flex-wrap items-center justify-center gap-8 pt-8 border-t border-white/20">
              <div className="flex -space-x-2 space-x-reverse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-12 h-12 rounded-full border-2 border-background overflow-hidden relative bg-muted shadow-lg">
                    <img 
                      src={`https://randomuser.me/api/portraits/${i % 2 === 0 ? 'women' : 'men'}/${i * 10}.jpg`} 
                      alt="Client" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                ))}
                <div className="w-12 h-12 rounded-full border-2 border-background bg-accent flex items-center justify-center text-xs font-bold text-white shadow-[0_0_15px_rgba(234,88,12,0.4)]">
                  99+
                </div>
              </div>
              <div className="text-center">
                <div className="flex gap-1 text-[#FFB800] mb-1 justify-center">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                </div>
                <span className="text-sm font-semibold text-white">عملاء موثقون بـ 5 نجوم</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
