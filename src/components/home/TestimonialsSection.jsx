import { motion } from "motion/react";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { TestimonialsColumn } from "@/components/ui/testimonials-columns";
import testimonials from "@/data/testimonials";
import { memo, useMemo } from "react";

function TestimonialsSection() {
  // Memoize column splits to prevent recalculation
  const columns = useMemo(() => ({
    first: testimonials.slice(0, 2),
    second: testimonials.slice(2, 4),
    third: testimonials.slice(4, 6)
  }), []);

  return (
    <section className="bg-gradient-to-b from-background via-background/98 to-background/95 py-20 relative overflow-hidden">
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
              آراء العملاء
            </div>
          </div>
          <AnimatedH2 
            variant="scale-bounce"
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold tracking-tighter mt-5 font-changa text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
          >
            ماذا يقولون عنا
          </AnimatedH2>
          <p className="text-center mt-5 opacity-75 text-muted-foreground">
            أكثر من 50 عميل وثقوا بنا في رحلتهم نحو الإقامة في إسبانيا
          </p>
        </motion.div>

        <div className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] max-h-[740px] overflow-hidden">
          <TestimonialsColumn testimonials={columns.first} duration={15} />
          <TestimonialsColumn
            testimonials={columns.second}
            className="hidden md:block"
            duration={19}
          />
          <TestimonialsColumn
            testimonials={columns.third}
            className="hidden lg:block"
            duration={17}
          />
        </div>
      </div>
    </section>
  );
}

export default memo(TestimonialsSection);
