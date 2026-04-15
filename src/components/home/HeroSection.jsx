import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Star, ShieldCheck, Earth } from "lucide-react";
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
            <span className="absolute bottom-1 sm:bottom-2 left-0 w-full h-[30%] bg-accent/20 -rotate-2 z-0" />
          </span>
        )}
      </span>
    ));
  };

  return (
    <section dir="rtl" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-background">
      {/* Background Decor Elements */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-accent/5 rounded-full blur-[100px] opacity-70 pointer-events-none" />
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Background Mesh */}
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.03] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center gap-16">
        
        {/* Text Content */}
        <div className="flex-1 text-center lg:text-right">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-8 mx-auto lg:mx-0 shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent"></span>
              </span>
              <span className="text-xs font-semibold text-accent tracking-wide" style={{ letterSpacing: '0.3em' }}>
                CROSSWORLD SPAIN SERVICES
              </span>
            </div>

            <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-primary mb-6 leading-[1.2]">
              <span className="block mb-2">{highlightText(heroSettings.title_line1, heroSettings.accent_word)}</span>
              <span className="block">{highlightText(heroSettings.title_line2, heroSettings.accent_word)}</span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed mb-10">
              {heroSettings.description}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-14">
              <Link
                to="/contact"
                className="w-full sm:w-auto group relative flex items-center justify-center gap-3 px-8 py-4 bg-accent text-white text-base font-bold rounded-full overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-accent/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-accent/80 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-300 ease-out" />
                <span className="relative z-10 flex items-center gap-2">
                  ابدأ رحلتك معنا
                  <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </span>
              </Link>
              
              <a
                href="#services"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-foreground/80 hover:text-foreground bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
              >
                استعرض خدماتنا
              </a>
            </div>
            
            {/* Trust Metrics */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-8 pt-6 border-t border-border/50">
              <div className="flex -space-x-3 -space-x-reverse">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-background overflow-hidden relative bg-muted">
                    <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="Client" className="w-full h-full object-cover" />
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-xs font-bold text-primary z-10">
                  +200
                </div>
              </div>
              <div className="text-right">
                <div className="flex gap-1 text-[#FFB800] mb-1 justify-center lg:justify-start">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <span className="text-sm font-semibold text-primary">عملاء موثقون بـ 5 نجوم</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Visual Content / Images */}
        <div className="flex-1 relative w-full max-w-lg lg:max-w-none mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="relative"
          >
            {/* Main Image Base */}
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/20 aspect-[4/5] sm:aspect-square lg:aspect-[4/5] border-8 border-white/50 bg-card">
              <img
                src="/images/headerhome.jpg"
                alt="Madrid City"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-1000"
              />
              {/* Image Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent" />
              
              {/* Bottom Card Inside Image */}
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                <div className="bg-card/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                    <Earth className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg leading-none mb-1">مدريد، إسبانيا</h4>
                    <p className="text-white/70 text-sm">مقرنا الرئيسي لخدمتك</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Card 1 */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-6 -right-6 sm:-right-12 bg-card p-4 rounded-2xl shadow-xl shadow-black/5 border border-border flex items-center gap-3 z-20"
            >
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-primary">نسبة نجاح 98%</p>
                <p className="text-xs text-muted-foreground">لطلبات الإقامة</p>
              </div>
            </motion.div>

            {/* Floating Card 2 */}
            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute top-1/3 -left-6 sm:-left-12 bg-card p-4 rounded-2xl shadow-xl shadow-black/5 border border-border flex items-center gap-3 z-20"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-primary">معتمد قانونياً</p>
                <p className="text-xs text-muted-foreground">خبراء هجرة معتمدون</p>
              </div>
            </motion.div>

          </motion.div>
        </div>

      </div>
    </section>
  );
}
