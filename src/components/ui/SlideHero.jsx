import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

function SlideHero({ slides = [], autoPlayDuration = 7000 }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;

    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, autoPlayDuration);

    return () => {
      clearInterval(slideTimer);
    };
  }, [isPlaying, autoPlayDuration, slides.length]);

  const handleSlideClick = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const slide = slides[currentSlide];

  return (
    <section 
      className="relative h-screen overflow-hidden cursor-pointer"
      onClick={handleSlideClick}
      dir="rtl"
    >
      {/* Slides */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slide.image})` }}
          />
          
          {/* Overlay */}
          <div className="absolute inset-0 bg-background/80" />
          <div className="absolute inset-0 bg-radial-glow opacity-80" />
          <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.03]" />

          {/* Content */}
          <div className="relative z-20 h-full flex items-center justify-center px-6 lg:px-12 pt-24 lg:pt-32">
            <div className="max-w-7xl w-full">
              <div className="max-w-4xl mx-auto text-center">
                <motion.h1
                  initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.3, duration: 0.8, ease: [0.25, 0.4, 0.25, 1] }}
                  className="font-cairo text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white mb-8 drop-shadow-2xl"
                  style={{ lineHeight: '1.3' }}
                  dangerouslySetInnerHTML={{ __html: slide.title }}
                />

                {slide.description && (
                  <motion.p
                    initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.5, duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
                    className="text-lg sm:text-xl lg:text-2xl text-white/80 leading-relaxed max-w-3xl mx-auto"
                  >
                    {slide.description}
                  </motion.p>
                )}

                {slide.bullets && (
                  <div className="mt-12 max-w-3xl mx-auto">
                    <div className="glass-card rounded-2xl p-8 lg:p-12 border border-white/10">
                      <div className="space-y-6">
                        {slide.bullets.map((bullet, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 + i * 0.15, duration: 0.6 }}
                            className="flex items-start gap-4 text-right"
                          >
                            <div className="w-2 h-2 rounded-full bg-accent mt-2.5 flex-shrink-0" />
                            <div className="text-base lg:text-lg text-white/90 leading-relaxed">
                              {bullet}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {slide.sections && (
                  <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {slide.sections.map((section, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6 + i * 0.2, duration: 0.6 }}
                        className="glass-card rounded-2xl p-8 border border-white/10 text-center"
                      >
                        <div className="text-xs font-bold uppercase tracking-widest text-accent mb-4">
                          {section.label}
                        </div>
                        <div className="text-base lg:text-lg text-white/90 leading-relaxed">
                          {section.text}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {slide.stats && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto"
                  >
                    {slide.stats.map((stat, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 + i * 0.1, duration: 0.6 }}
                        className="glass-card rounded-xl p-6 border border-white/10 text-center"
                      >
                        <div className="text-2xl lg:text-3xl font-bold text-accent mb-2 drop-shadow-[0_0_20px_rgba(234,88,12,0.6)]">
                          {stat.value}
                        </div>
                        <div className="text-sm text-white/70">
                          {stat.label}
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}

                {slide.cta && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                    className="mt-12"
                  >
                    <div className="glass-card rounded-2xl p-8 border border-accent/20 max-w-2xl mx-auto">
                      <div className="text-xl lg:text-2xl font-bold text-white mb-4">
                        {slide.cta.title}
                      </div>
                      <div className="text-sm text-white/60 font-mono">
                        {slide.cta.contact}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

export default SlideHero;
