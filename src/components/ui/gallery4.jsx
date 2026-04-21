import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState, useCallback, memo } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

// Ultra-fast memoized carousel item to prevent unnecessary re-renders
const CarouselItemMemo = memo(({ item }) => (
  <CarouselItem className="pl-2 sm:pl-4 basis-[90%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
    <motion.a 
      href={item.href} 
      className="group block rounded-xl"
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -3 }}
    >
      <div className="group relative h-full min-h-[27rem] max-w-full overflow-hidden rounded-xl">
        <img
          src={item.image}
          alt={item.title}
          className="absolute h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-105"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
          style={{
            contentVisibility: 'auto',
            containIntrinsicSize: '300px 432px'
          }}
        />
        <div className="absolute inset-0 h-full bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-end p-6 text-white md:p-8">
          <div className="mb-2 pt-4 text-xl font-bold md:mb-3 md:pt-4 lg:pt-4 text-right font-changa">
            {item.title}
          </div>
          <div className="mb-8 line-clamp-2 md:mb-12 lg:mb-9 text-right text-white/90">
            {item.description}
          </div>
          <div className="flex items-center text-sm font-medium text-accent">
            اقرأ المزيد{" "}
            <ArrowLeft className="mr-2 size-5 transition-transform group-hover:-translate-x-1" />
          </div>
        </div>
      </div>
    </motion.a>
  </CarouselItem>
));

CarouselItemMemo.displayName = 'CarouselItemMemo';

const Gallery4 = ({
  title = "خدماتنا",
  description = "نقدم حلولاً متكاملة للحصول على الإقامة في إسبانيا",
  items = [],
}) => {
  const [carouselApi, setCarouselApi] = useState(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Memoized update function to prevent recreation
  const updateSelection = useCallback(() => {
    if (!carouselApi) return;
    setCanScrollPrev(carouselApi.canScrollPrev());
    setCanScrollNext(carouselApi.canScrollNext());
    setCurrentSlide(carouselApi.selectedScrollSnap());
  }, [carouselApi]);

  useEffect(() => {
    if (!carouselApi) return;

    updateSelection();
    carouselApi.on("select", updateSelection);

    return () => {
      carouselApi.off("select", updateSelection);
    };
  }, [carouselApi, updateSelection]);

  // Memoized scroll handler
  const scrollToSlide = useCallback((index) => {
    carouselApi?.scrollTo(index);
  }, [carouselApi]);

  // Animation refs and states
  const headerRef = useRef(null);
  const isHeaderInView = useInView(headerRef, { 
    once: true, 
    threshold: 0.3,
    margin: "-50px 0px"
  });

  return (
    <section className="py-32" dir="rtl">
      <div className="container mx-auto px-4">
        <motion.div 
          ref={headerRef}
          className="mb-8 flex flex-col items-center justify-center text-center md:mb-14 lg:mb-16"
          initial={{ opacity: 0, y: 15 }}
          animate={isHeaderInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <div className="flex flex-col gap-4 max-w-3xl w-full px-4">
            <AnimatedH2 
              variant="zoom-blur"
              delay={0.1}
              className="text-2xl font-bold md:text-4xl lg:text-5xl font-changa leading-tight text-white drop-shadow-lg"
            >
              {title}
            </AnimatedH2>
            <motion.p 
              className="text-muted-foreground text-base md:text-lg leading-relaxed text-white/80"
              initial={{ opacity: 0, y: 10 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
            >
              {description}
            </motion.p>
          </div>
        </motion.div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isHeaderInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
        >
          <Carousel
            setApi={setCarouselApi}
            opts={{
              align: "start",
              loop: false,
              direction: "rtl",
              breakpoints: {
                "(max-width: 768px)": {
                  dragFree: true,
                },
              },
            }}
          >
            <CarouselContent className="-ml-2 sm:-ml-4" dir="rtl">
              {items.map((item) => (
                <CarouselItemMemo key={item.id} item={item} />
              ))}
            </CarouselContent>
          </Carousel>

          <motion.div 
            className="mt-8 flex justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={isHeaderInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            {items.map((_, index) => (
              <button
                key={index}
                className={`h-2 w-2 rounded-full transition-all duration-300 cursor-pointer hover:scale-125 ${
                  currentSlide === index ? "bg-accent w-8" : "bg-accent/20"
                }`}
                onClick={() => scrollToSlide(index)}
                aria-label={`الانتقال إلى الشريحة ${index + 1}`}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export { Gallery4 };
