import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ParticleBackground from "./ParticleBackground";
import { useTranslation } from 'react-i18next';

function SlideHero({ slides = [], autoPlayDuration = 7000 }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [imagesLoaded, setImagesLoaded] = useState({});

  // Preload all slide images
  useEffect(() => {
    // Add preload links to document head for priority loading
    const preloadLinks = slides.map((slide, index) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = slide.image;
      if (index === 0) {
        link.fetchPriority = 'high'; // First image gets highest priority
      }
      document.head.appendChild(link);
      return link;
    });

    const preloadImages = async () => {
      const loadPromises = slides.map((slide, index) => {
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            setImagesLoaded(prev => ({ ...prev, [index]: true }));
            resolve();
          };
          img.onerror = () => resolve(); // Continue even if image fails
          img.src = slide.image;
        });
      });
      
      await Promise.all(loadPromises);
    };

    if (slides.length > 0) {
      preloadImages();
    }

    // Cleanup preload links on unmount
    return () => {
      preloadLinks.forEach(link => {
        if (link.parentNode) {
          link.parentNode.removeChild(link);
        }
      });
    };
  }, [slides]);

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
  const isHeroSlide = slide.isHero;

  return (
    <section 
      className="relative h-screen overflow-hidden cursor-pointer"
      onClick={handleSlideClick}
      dir={isRTL ? "rtl" : "ltr"}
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
          {/* Particle Background */}
          <ParticleBackground 
            imageUrl={slide.image}
            intensity="medium"
          />
          
          {/* Loading placeholder */}
          {!imagesLoaded[currentSlide] && (
            <div className="absolute inset-0 bg-background/90 animate-pulse z-10" />
          )}

          {/* Content */}
          <div className={`relative z-20 h-full flex items-center justify-center px-4 sm:px-6 lg:px-12 ${isHeroSlide ? 'py-32 sm:py-48' : 'py-20 sm:py-24 lg:py-32'}`}>
            <div className="max-w-7xl w-full">
              <div className={isHeroSlide ? 'text-center' : 'max-w-4xl mx-auto text-center'}>
                <motion.h1
                  initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.3, duration: 0.8, ease: [0.25, 0.4, 0.25, 1] }}
                  className={`font-heading ${isHeroSlide ? 'text-6xl sm:text-7xl lg:text-8xl xl:text-9xl' : 'text-5xl sm:text-5xl lg:text-7xl xl:text-8xl'} font-extrabold text-white mb-6 sm:mb-8 drop-shadow-2xl line-clamp-2`}
                  style={{ lineHeight: '1.3' }}
                  dangerouslySetInnerHTML={{ __html: slide.title }}
                />

                {slide.description && (
                  <motion.p
                    initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.5, duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
                    className="text-xl sm:text-lg lg:text-2xl text-white/80 leading-relaxed max-w-3xl mx-auto"
                  >
                    {slide.description}
                  </motion.p>
                )}

                {slide.bullets && (
                  <div className="mt-8 sm:mt-12 max-w-3xl mx-auto">
                    <div className="space-y-4 sm:space-y-6">
                      {slide.bullets.map((bullet, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: isRTL ? -30 : 30 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 + i * 0.15, duration: 0.6 }}
                          className={`flex items-start gap-3 sm:gap-4 ${isRTL ? 'text-right' : 'text-left'}`}
                        >
                          <div className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-accent mt-2 sm:mt-2.5 flex-shrink-0 shadow-[0_0_12px_rgba(234,88,12,0.8)]" />
                          <div className="text-lg sm:text-lg lg:text-xl text-white font-medium leading-relaxed drop-shadow-lg">
                            {bullet}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {slide.sections && (
                  <div className="mt-8 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
                    {slide.sections.map((section, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6 + i * 0.2, duration: 0.6 }}
                        className="text-center"
                      >
                        <div className="text-sm sm:text-sm font-bold uppercase tracking-widest text-accent mb-3 sm:mb-4 drop-shadow-[0_0_10px_rgba(234,88,12,0.6)]">
                          {section.label}
                        </div>
                        <div className="text-lg sm:text-lg lg:text-xl text-white font-medium leading-relaxed drop-shadow-lg">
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
                    className={`${isHeroSlide ? 'mt-8 sm:mt-12 pt-6 border-t border-white/20' : 'mt-8 sm:mt-12'} grid ${isHeroSlide ? 'grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-12' : 'grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto'}`}
                  >
                    {slide.stats.map((stat, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7 + i * 0.1, duration: 0.6 }}
                        whileHover={isHeroSlide ? { scale: 1.05 } : {}}
                        className="text-center"
                      >
                        <motion.div 
                          className={`font-tajawal ${isHeroSlide ? 'text-3xl lg:text-3xl' : 'text-2xl sm:text-3xl lg:text-4xl'} font-bold text-accent mb-2 sm:mb-3 drop-shadow-[0_0_20px_rgba(234,88,12,0.6)]`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 1, delay: 0.6 + i * 0.1 }}
                        >
                          {stat.value}
                        </motion.div>
                        <div className={`${isHeroSlide ? 'text-sm lg:text-sm' : 'text-sm sm:text-base lg:text-lg'} font-tajawal font-medium text-white leading-tight drop-shadow-lg`}>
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
                    className="mt-8 sm:mt-12 max-w-2xl mx-auto text-center"
                  >
                    <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-3 sm:mb-4 drop-shadow-lg">
                      {slide.cta.title}
                    </div>
                    <div className="text-sm sm:text-base text-white/80 font-mono drop-shadow-lg">
                      {slide.cta.contact}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Scroll Down Indicator */}
          <div className="absolute bottom-16 sm:bottom-8 left-0 right-0 z-30 flex justify-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8, repeat: Infinity, repeatType: "reverse", repeatDelay: 0.5 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="text-white/60 text-sm font-medium">
                {isRTL ? 'مرر للأسفل للتفاصيل الكاملة' : 'Scroll down for full details'}
              </div>
              <svg 
                className="w-6 h-6 text-white/60" 
                fill="none" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
              </svg>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

export default SlideHero;
