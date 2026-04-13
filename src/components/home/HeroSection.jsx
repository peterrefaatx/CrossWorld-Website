import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";

const stats = [
  { num: "+200", label: "ملف تم معالجته بنجاح" },
  { num: "3 سنوات", label: "خبرة في الهجرة الإسبانية" },
  { num: "Madrid", label: "مقرنا في قلب إسبانيا" },
];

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

  // Helper function to highlight accent word
  const highlightText = (text, accentWord) => {
    if (!accentWord) return text;
    const parts = text.split(accentWord);
    return parts.map((part, i) => (
      <span key={i}>
        {part}
        {i < parts.length - 1 && <span className="text-accent">{accentWord}</span>}
      </span>
    ));
  };

  return (
    <section dir="rtl" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="/images/headerhome.jpg"
          alt="Madrid"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-white/95 via-white/85 to-white/40 dark:from-black/90 dark:via-black/80 dark:to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-white/20 dark:from-black/70 dark:to-black/30" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-1/4 right-[10%] w-96 h-96 bg-accent/5 rounded-full blur-3xl dark:bg-accent/10" />
      <div className="absolute bottom-1/4 left-[20%] w-64 h-64 bg-primary/5 rounded-full blur-3xl dark:bg-primary/10" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-20 w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-4 mb-7">
            <div className="w-8 h-[1px] bg-accent" />
            <span className="text-[11px] font-cairo text-accent font-medium" style={{ letterSpacing: '0.3em' }}>
              CROSSWORLD SPAIN SERVICES
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-bold text-primary mb-7">
            <span className="block mb-3">{highlightText(heroSettings.title_line1, heroSettings.accent_word)}</span>
            <span className="block">{highlightText(heroSettings.title_line2, heroSettings.accent_word)}</span>
          </h1>

          {/* Sub */}
          <p className="text-base lg:text-lg text-muted-foreground max-w-lg leading-relaxed mb-10">
            {heroSettings.description}
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap gap-4 mb-10">
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 px-10 py-5 bg-accent text-white text-base font-semibold rounded-full hover:bg-accent/90 transition-all shadow-2xl shadow-accent/40 hover:shadow-accent/50 hover:scale-105 active:scale-95"
            >
              ابدأ رحلتك معنا
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            </Link>
            <a
              href="#services"
              className="inline-flex items-center gap-2 px-8 py-5 text-base text-primary/70 hover:text-primary underline underline-offset-4 decoration-2 hover:decoration-accent transition-all"
            >
              استعرض خدماتنا
            </a>
          </div>

          {/* Trust Signals */}
          <div className="flex flex-wrap items-center gap-6 mb-16">
            <div className="flex -space-x-2">
              <div className="w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br from-accent to-accent/80 flex items-center justify-center text-white text-xs font-bold">
                A
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white text-xs font-bold">
                M
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white text-xs font-bold">
                S
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                K
              </div>
            </div>
            <div className="text-sm">
              <div className="flex items-center gap-1 text-yellow-500 mb-1">
                {'★★★★★'}
              </div>
              <p className="text-muted-foreground">
                <strong className="text-primary">200+</strong> عميل راضٍ عن خدماتنا
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-row gap-4 sm:gap-0 border-t border-border/50 pt-10"
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`flex-1 text-center sm:text-right ${
                i > 0 ? "sm:border-r border-border/50 sm:pr-8" : ""
              } ${i < stats.length - 1 ? "sm:pl-8" : ""}`}
            >
              <div className="font-cairo text-lg sm:text-2xl lg:text-3xl font-bold text-accent leading-none mb-2">
                {stat.num}
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground leading-tight">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}