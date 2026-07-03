import { motion } from "motion/react";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { TestimonialsColumn, TestimonialCard } from "@/components/ui/testimonials-columns";
import staticTestimonials from "@/data/testimonials";
import { testimonials as apiTestimonials } from "@/api/apiClient";
import { memo, useMemo, useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { Link } from "react-router-dom";
import { MessageSquarePlus } from "lucide-react";

function TestimonialsSection() {
  const { t, i18n } = useTranslation();
  const [testimonialsData, setTestimonialsData] = useState(staticTestimonials);

  useEffect(() => {
    const loadTestimonials = async () => {
      try {
        const data = await apiTestimonials.getPublished();
        if (data && data.length > 0) {
          setTestimonialsData(data);
        }
      } catch (err) {
        console.warn('Failed to load testimonials from CDN, using static data:', err);
      }
    };
    loadTestimonials();
  }, []);

  // Memoize column splits to prevent recalculation when testimonialsData changes
  const columns = useMemo(() => {
    const half = Math.ceil(testimonialsData.length / 2);
    const third = Math.ceil(testimonialsData.length / 3);
    return {
      tabFirst: testimonialsData.slice(0, half),
      tabSecond: testimonialsData.slice(half),
      first: testimonialsData.slice(0, third),
      second: testimonialsData.slice(third, third * 2),
      third: testimonialsData.slice(third * 2)
    };
  }, [testimonialsData]);

  return (
    <section className="bg-gradient-to-b from-background via-background/98 to-background/95 py-16 relative overflow-hidden">
      <div className="container z-10 mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          viewport={{ once: true }}
          className="flex flex-col items-center justify-center max-w-[540px] mx-auto"
        >
          <div className="flex justify-center">
            <div className="border border-border py-1 px-4 rounded-lg text-sm">
              {t('testimonials.label')}
            </div>
          </div>
          <AnimatedH2 
            variant="scale-bounce"
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold tracking-tighter mt-5 font-heading text-foreground dark:text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
          >
            {t('testimonials.title')}
          </AnimatedH2>
          <p className="text-center mt-5 opacity-75 text-muted-foreground dark:text-muted-foreground">
            {t('testimonials.description')}
          </p>
        </motion.div>

        {testimonialsData.length >= 6 ? (
          <div className="flex justify-center gap-4 sm:gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)] max-h-[480px] sm:max-h-[740px] overflow-hidden w-full px-4 sm:px-0">
            {/* Mobile: single column with ALL testimonials */}
            <TestimonialsColumn
              testimonials={testimonialsData}
              className="block sm:hidden w-full"
              duration={25}
            />

            {/* Tablet: 2 columns */}
            <TestimonialsColumn
              testimonials={columns.tabFirst}
              className="hidden sm:flex lg:hidden"
              duration={15}
            />
            <TestimonialsColumn
              testimonials={columns.tabSecond}
              className="hidden sm:flex lg:hidden"
              duration={19}
            />

            {/* Desktop: 3 columns */}
            <TestimonialsColumn
              testimonials={columns.first}
              className="hidden lg:flex"
              duration={15}
            />
            <TestimonialsColumn
              testimonials={columns.second}
              className="hidden lg:flex"
              duration={19}
            />
            <TestimonialsColumn
              testimonials={columns.third}
              className="hidden lg:flex"
              duration={17}
            />
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-6 mt-12 w-full px-4 max-w-6xl mx-auto">
            {testimonialsData.map((testimonial) => (
              <motion.div 
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="w-full sm:w-[calc(50%-12px)] md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] max-w-[320px] flex"
              >
                <TestimonialCard testimonial={testimonial} />
              </motion.div>
            ))}
          </div>
        )}

        {/* Share Experience Button */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          viewport={{ once: true }}
          className="flex justify-center mt-12 relative z-20"
        >
          <Link
            id="share-experience-btn"
            to={`/${i18n.language}/share-experience`}
            className="inline-flex items-center gap-2 px-8 py-4 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 text-base group"
          >
            <MessageSquarePlus className="w-5 h-5 transition-transform group-hover:scale-110" />
            <span>{t('testimonials.shareBtn')}</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export default memo(TestimonialsSection);
