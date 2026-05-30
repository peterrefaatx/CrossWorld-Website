import { motion } from "motion/react";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { TestimonialsColumn } from "@/components/ui/testimonials-columns";
import { testimonials } from "@/api/apiClient";
import { memo, useMemo, useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';

function TestimonialsSection() {
  const { t } = useTranslation();
  const [testimonialsData, setTestimonialsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadTestimonials = async () => {
      try {
        setLoading(true);
        const data = await testimonials.getPublished();
        setTestimonialsData(data);
        setError(null);
      } catch (err) {
        console.error('Failed to load testimonials:', err);
        setError('Failed to load testimonials');
        setTestimonialsData([]);
      } finally {
        setLoading(false);
      }
    };

    loadTestimonials();
  }, []);

  // Memoize column splits to prevent recalculation
  const columns = useMemo(() => {
    const third = Math.ceil(testimonialsData.length / 3);
    return {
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

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-muted-foreground">
            {error}
          </div>
        ) : testimonialsData.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No testimonials available
          </div>
        ) : (
          <div className="flex justify-center gap-4 sm:gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] max-h-[480px] sm:max-h-[740px] overflow-hidden">
            <TestimonialsColumn testimonials={columns.first} duration={15} />
            <TestimonialsColumn
              testimonials={columns.second}
              duration={19}
            />
            <TestimonialsColumn
              testimonials={columns.third}
              className="hidden lg:block"
              duration={17}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default memo(TestimonialsSection);
