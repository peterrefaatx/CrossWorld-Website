import React from "react";
import { TestimonialsColumn } from "@/components/ui/testimonials-columns-1";
import { motion } from "motion/react";

export interface TestimonialData {
  text: string;
  image?: string;
  photo?: string;
  name: string;
  role?: string;
}

const testimonials: TestimonialData[] = [
  {
    text: "This ERP revolutionized our operations, streamlining finance and inventory. The cloud-based platform keeps us productive, even remotely.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face",
    name: "Briana Patton",
    role: "Operations Manager",
  },
  {
    text: "Implementing this ERP was smooth and quick. The customizable, user-friendly interface made team training effortless.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    name: "Bilal Ahmed",
    role: "IT Manager",
  },
  {
    text: "The support team is exceptional, guiding us through setup and providing ongoing assistance, ensuring our satisfaction.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face",
    name: "Saman Malik",
    role: "Customer Support Lead",
  },
  {
    text: "This ERP's seamless integration enhanced our business operations and efficiency. Highly recommend for its intuitive interface.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
    name: "Omar Raza",
    role: "CEO",
  },
  {
    text: "Its robust features and quick support have transformed our workflow, making us significantly more efficient.",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
    name: "Zainab Hussain",
    role: "Project Manager",
  },
  {
    text: "The smooth implementation exceeded expectations. It streamlined processes, improving overall business performance.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face",
    name: "Aliza Khan",
    role: "Business Analyst",
  },
  {
    text: "Our business functions improved with a user-friendly design and positive customer feedback.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    name: "Farhan Siddiqui",
    role: "Marketing Director",
  },
  {
    text: "They delivered a solution that exceeded expectations, understanding our needs and enhancing our operations.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
    name: "Sana Sheikh",
    role: "Sales Manager",
  },
  {
    text: "Using this ERP, our online presence and conversions significantly improved, boosting business performance.",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face",
    name: "Hassan Ali",
    role: "E-commerce Manager",
  },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

export interface TestimonialsProps {
  testimonials?: TestimonialData[];
  title?: string | React.ReactNode;
  subtitle?: string | React.ReactNode | null;
  tag?: string | React.ReactNode | null;
  badge?: string | React.ReactNode | null;
  id?: string;
  className?: string;
  titleClassName?: string;
  dir?: "rtl" | "ltr" | string;
}

export const Testimonials = ({
  testimonials: customTestimonials,
  title = "Client Reviews",
  subtitle = null,
  tag = null,
  badge = null,
  id = "testimonials",
  className = "",
  titleClassName = "",
  dir,
}: TestimonialsProps = {}) => {
  const activeTestimonials =
    customTestimonials && customTestimonials.length >= 3
      ? customTestimonials
      : testimonials;

  const colSize = Math.ceil(activeTestimonials.length / 3);
  const col1 = activeTestimonials.slice(0, colSize);
  const col2 = activeTestimonials.slice(colSize, colSize * 2);
  const col3 = activeTestimonials.slice(colSize * 2);

  const activeBadge = badge || tag;

  return (
    <section
      id={id}
      dir={dir}
      className={`bg-[#F8FAFC] py-16 sm:py-24 relative overflow-hidden ${className}`}
    >
      {/* Soft luminous light ambient gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-48 bg-gradient-to-b from-sky-100/30 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true }}
          className="w-full text-center mb-8 sm:mb-12"
        >
          {/* Optional Badge */}
          {activeBadge ? (
            <div className="flex justify-center mb-2">
              <span className="inline-flex items-center gap-2 bg-[#E1EAF2] text-[#032C48] border border-[#C4D7E6] px-4 py-1 rounded-full text-xs font-semibold tracking-wider uppercase shadow-2xs font-cairo">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E87A10]" />
                {activeBadge}
              </span>
            </div>
          ) : null}

          {/* Heading - Cairo Font, Centered with decorative lines */}
          {title ? (
            <div className="flex items-center justify-center gap-3 sm:gap-6 md:gap-8">
              <span
                className="h-[3.5px] w-12 sm:w-28 md:w-44 lg:w-64 bg-[#032C48]/70 rounded-full shrink-0"
                aria-hidden="true"
              />
              <h2
                className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#032C48] leading-tight font-cairo text-center shrink-0 ${titleClassName}`}
              >
                {title}
              </h2>
              <span
                className="h-[3.5px] w-12 sm:w-28 md:w-44 lg:w-64 bg-[#032C48]/70 rounded-full shrink-0"
                aria-hidden="true"
              />
            </div>
          ) : null}

          {/* Optional Subtitle */}
          {subtitle ? (
            <p className="mt-3 text-slate-600 text-sm sm:text-base max-w-lg mx-auto leading-relaxed text-center">
              {subtitle}
            </p>
          ) : null}
        </motion.div>

        {/* 2-Column Marquee on Mobile, 3-Column on Desktop */}
        <div className="flex justify-center gap-3 sm:gap-6 mt-6 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] max-h-[720px] overflow-hidden">
          <TestimonialsColumn
            testimonials={col1.length ? col1 : firstColumn}
            duration={16}
          />
          <TestimonialsColumn
            testimonials={col2.length ? col2 : secondColumn}
            duration={20}
          />
          <TestimonialsColumn
            testimonials={col3.length ? col3 : thirdColumn}
            className="hidden lg:block"
            duration={18}
          />
        </div>
      </div>
    </section>
  );
};

const Exported = Object.assign(Testimonials, { Testimonials });
export default Exported;
