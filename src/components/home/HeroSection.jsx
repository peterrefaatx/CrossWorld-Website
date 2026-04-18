import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";

export default function HeroSection() {
  const [heroSettings, setHeroSettings] = useState({
    title_line1: "شريكك القانوني",
    title_line2: "للإقامة في إسبانيا",
    description: "نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني — من تأشيرة الرحل الرقميين إلى الإقامة الدائمة.",
    accent_word: "إسبانيا"
  });

  useEffect(() => {
    api.settings.get()
      .then(data => {
        if (data.hero) {
          setHeroSettings(data.hero);
        }
      })
      .catch(err => console.error('Failed to load settings:', err));
  }, []);

  const highlightText = (text, accentWord) => {
    if (!accentWord) return text;
    const parts = text.split(accentWord);
    return parts.map((part, i) => (
      <span key={i}>
        {part}
        {i < parts.length - 1 && (
          <span className="relative inline-block text-accent px-1">
            <span className="relative z-10">{accentWord}</span>
            <span className="absolute bottom-1 sm:bottom-2 left-0 w-full h-[35%] bg-accent/30 -rotate-1 z-0" />
          </span>
        )}
      </span>
    ));
  };

  return (
    <section dir="rtl" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-[#032c48] min-h-[85vh] flex items-center">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/headerhome.jpg"
          alt="Madrid City"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#032c48]/95 via-[#032c48]/90 to-[#032c48]/95" />
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.05]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-[1.2]">
              <span className="block mb-4 sm:mb-8 lg:mb-12">{highlightText(heroSettings.title_line1, heroSettings.accent_word)}</span>
              <span className="block">{highlightText(heroSettings.title_line2, heroSettings.accent_word)}</span>
            </h1>

            <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed mb-10">
              {heroSettings.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link
                to="/contact"
                className="w-full sm:w-auto group relative flex items-center justify-center gap-3 px-10 py-5 bg-accent text-white text-lg font-bold rounded-full overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.3)] hover:shadow-accent/40 transition-all duration-300 hover:-translate-y-1 hover:scale-105"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-300 ease-out" />
                <span className="relative z-10 flex items-center gap-2">
                  ابدأ رحلتك معنا
                  <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </span>
              </Link>
              
              <a
                href="#services"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-5 text-lg font-bold text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm border-2 border-white/20 rounded-full transition-all duration-300"
              >
                استعرض خدماتنا
              </a>
            </div>
            
            {/* Trust Metrics */}
            <div className="flex flex-wrap items-center justify-center gap-8 pt-8 border-t border-white/20">
              <div className="flex -space-x-2 space-x-reverse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-12 h-12 rounded-full border-2 border-[#032c48] overflow-hidden relative bg-muted">
                    <img 
                      src={`https://randomuser.me/api/portraits/${i % 2 === 0 ? 'women' : 'men'}/${i * 10}.jpg`} 
                      alt="Client" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                ))}
                <div className="w-12 h-12 rounded-full border-2 border-[#032c48] bg-accent flex items-center justify-center text-xs font-bold text-white">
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
