// @ts-nocheck
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState, useCallback, memo } from "react";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { useTranslation } from 'react-i18next';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

/**
 * @typedef {Object} CarouselItemProps
 * @property {Object} item - The carousel item data
 * @property {string|number} item.id - Unique identifier
 * @property {string} item.href - Link URL
 * @property {string} item.image - Image URL
 * @property {string} item.title - Item title
 * @property {string} item.description - Item description
 * @property {boolean} isRTL - Whether the layout is RTL
 * @property {Function} t - Translation function
 */

/**
 * Ultra-fast memoized carousel item without animations
 * @param {CarouselItemProps} props
 */
const CarouselItemMemo = memo(({ item, isRTL, t }) => (
  <CarouselItem className="pl-2 sm:pl-4 basis-[90%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
    <a 
      href={item.href} 
      className="group block rounded-xl"
    >
      <div className="group relative h-full min-h-[27rem] max-w-full overflow-hidden rounded-xl bg-gray-900">
        <img
          src={item.image}
          alt={item.title}
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-105"
          style={{ zIndex: 0 }}
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 h-full bg-gradient-to-t from-black/90 via-black/50 to-transparent" style={{ zIndex: 10 }} />
        <div className={`absolute inset-x-0 bottom-0 flex flex-col p-6 text-white md:p-8 ${isRTL ? 'items-end' : 'items-start'}`} style={{ zIndex: 20 }}>
          <div className={`mb-2 text-xl font-bold md:mb-3 font-changa w-full ${isRTL ? 'text-right' : 'text-left'}`}>
            {item.title}
          </div>
          {item.date && (
            <div className={`text-xs text-white/60 mb-3 ${isRTL ? 'text-right' : 'text-left'} w-full`}>
              {new Date(item.date).toLocaleDateString(isRTL ? 'ar' : 'en', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          )}
          <div className={`mb-8 line-clamp-2 md:mb-12 lg:mb-9 text-white/90 w-full ${isRTL ? 'text-right' : 'text-left'}`}>
            {item.description}
          </div>
          <div className="flex items-center text-sm font-medium text-accent">
            {isRTL ? (
              <>
                {t('services.readMore')}{" "}
                <ArrowLeft className="mr-2 size-5 transition-transform group-hover:-translate-x-1" />
              </>
            ) : (
              <>
                {t('services.readMore')}{" "}
                <ArrowRight className="ml-2 size-5 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </div>
        </div>
      </div>
    </a>
  </CarouselItem>
));

CarouselItemMemo.displayName = 'CarouselItemMemo';

/**
 * @typedef {Object} Gallery4Props
 * @property {string} [title] - Section title
 * @property {string} [description] - Section description
 * @property {Array<Object>} [items] - Array of carousel items
 */

/**
 * Gallery carousel component with RTL/LTR support
 * @param {Gallery4Props} props
 */
const Gallery4 = ({
  title = "خدماتنا",
  description = "نقدم حلولاً متكاملة للحصول على الإقامة في إسبانيا",
  items = [],
}) => {
  const { i18n, t } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const [carouselApi, setCarouselApi] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);

  // Memoized update function to prevent recreation
  const updateSelection = useCallback(() => {
    if (!carouselApi) return;
    setCurrentSlide(carouselApi.selectedScrollSnap());
  }, [carouselApi]);

  useEffect(() => {
    if (!carouselApi) return;

    // Get the actual scroll snap points (pages)
    setScrollSnaps(carouselApi.scrollSnapList());
    updateSelection();
    carouselApi.on("select", updateSelection);
    carouselApi.on("reInit", () => {
      setScrollSnaps(carouselApi.scrollSnapList());
      updateSelection();
    });

    return () => {
      carouselApi.off("select", updateSelection);
    };
  }, [carouselApi, updateSelection]);

  // Memoized scroll handler
  const scrollToSlide = useCallback((index) => {
    carouselApi?.scrollTo(index);
  }, [carouselApi]);

  return (
    <section className="py-20" dir={isRTL ? "rtl" : "ltr"}>
      <div className="container mx-auto px-4">
        <div 
          className="mb-8 flex flex-col items-center justify-center text-center md:mb-14 lg:mb-16"
        >
          <div className="flex flex-col gap-4 max-w-3xl w-full px-4">
            <AnimatedH2 
              variant="zoom-blur"
              delay={0.1}
              className="text-2xl font-bold md:text-4xl lg:text-5xl font-changa leading-tight text-[#032c48] dark:text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
            >
              {title}
            </AnimatedH2>
            <p 
              className="text-[#0a5a8a] dark:text-muted-foreground text-base md:text-lg leading-relaxed dark:text-white/80"
            >
              {description}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div>
          <Carousel
            setApi={setCarouselApi}
            opts={{
              align: "start",
              loop: false,
              direction: isRTL ? "rtl" : "ltr",
              breakpoints: {
                "(max-width: 768px)": {
                  dragFree: true,
                },
              },
            }}
          >
            <CarouselContent className="-ml-2 sm:-ml-4" dir={isRTL ? "rtl" : "ltr"}>
              {items.map((item) => (
                <CarouselItemMemo key={item.id} item={item} isRTL={isRTL} t={t} />
              ))}
            </CarouselContent>
          </Carousel>

          <div 
            className="mt-8 flex justify-center gap-2"
          >
            {scrollSnaps.map((_snap, index) => (
              <button
                key={index}
                className={`h-2 w-2 rounded-full transition-all duration-300 cursor-pointer hover:scale-125 ${
                  currentSlide === index ? "bg-accent w-8" : "bg-accent/20"
                }`}
                onClick={() => scrollToSlide(index)}
                aria-label={isRTL ? `الانتقال إلى الشريحة ${index + 1}` : `Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export { Gallery4 };
