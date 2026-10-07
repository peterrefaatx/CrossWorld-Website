import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageSquarePlus, Star } from "lucide-react";
import { TestimonialsColumn } from "@/components/ui/testimonials-columns-1";
import { motion } from "framer-motion";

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
  description?: string | React.ReactNode | null;
  tag?: string | React.ReactNode | null;
  badge?: string | React.ReactNode | null;
  id?: string;
  className?: string;
  titleClassName?: string;
  dir?: "rtl" | "ltr" | string;
  showShareButton?: boolean;
  shareUrl?: string;
  shareText?: string;
}

export const Testimonials = ({
  testimonials: customTestimonials,
  title = "Client Reviews",
  subtitle = null,
  description = null,
  tag = null,
  badge = null,
  id = "testimonials",
  className = "",
  titleClassName = "",
  dir,
  showShareButton = true,
  shareUrl,
  shareText,
}: TestimonialsProps = {}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const activeTestimonials =
    customTestimonials && customTestimonials.length >= 3
      ? customTestimonials
      : testimonials;

  const colSize = Math.ceil(activeTestimonials.length / 3);
  const col1 = activeTestimonials.slice(0, colSize);
  const col2 = activeTestimonials.slice(colSize, colSize * 2);
  const col3 = activeTestimonials.slice(colSize * 2);

  const activeBadge = badge || tag;

  const finalDescription = description || subtitle || null;

  return (
    <section
      id={id}
      dir={dir}
      className={`bg-[#F8FAFC] py-16 sm:py-24 relative overflow-hidden ${className}`}
    >
      {/* Soft luminous light ambient gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-48 bg-gradient-to-b from-sky-100/30 via-transparent to-transparent pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Title Card: 100% width of the container */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ ease: "easeOut", duration: 0.4 }}
          viewport={{ once: true, margin: "120px 0px" }}
          className="w-full flex flex-col justify-center py-5 px-6 sm:py-6 sm:px-8 lg:py-6 lg:px-10 bg-[#EAEFF3] transition-all duration-300 relative overflow-hidden rounded-[7px] mb-6 sm:mb-8 text-start"
        >
          {/* Logo Stencil Watermark in Section Background Color */}
          <div
            className="absolute -bottom-5 -right-5 rtl:-left-5 rtl:right-auto w-40 h-40 sm:w-56 sm:h-56 lg:w-72 lg:h-72 pointer-events-none select-none z-0"
            aria-hidden="true"
          >
            <img
              src="/images/logostencil-bg.svg"
              alt=""
              className="w-full h-full object-contain"
            />
          </div>

          {/* Optional Badge */}
          {activeBadge ? (
            <div className="flex justify-start mb-2 relative z-10">
              <span className="inline-flex items-center gap-1.5 bg-[#E1EAF2] text-[#032C48] border border-[#C4D7E6] px-3 py-0.5 rounded-full text-[11px] font-semibold tracking-wider uppercase shadow-2xs font-cairo">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E87A10]" />
                {activeBadge}
              </span>
            </div>
          ) : null}

          {/* Heading - All Navy Blue with 5 stars at the other side */}
          {title ? (
            <div className="flex items-center gap-2.5 sm:gap-3.5 relative z-10 flex-wrap">
              <h2
                className={`text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-[#032C48] leading-tight rtl:font-cairo ${titleClassName}`}
              >
                {title}
              </h2>
              <div className="flex items-center gap-0.5 sm:gap-1 shrink-0" role="img" aria-label="5 stars rating">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-4 h-4 sm:w-5 sm:h-5 lg:w-[22px] lg:h-[22px] text-[#F15F22] fill-[#F15F22]"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
          ) : null}

          {/* Optional Description Text */}
          {finalDescription ? (
            <p className="text-xs sm:text-sm lg:text-[15px] text-[#032C48]/80 leading-relaxed max-w-xl relative z-10 mt-1.5">
              {finalDescription}
            </p>
          ) : null}
        </motion.div>

        {/* 2-Column Marquee on Mobile, 3-Column on Desktop: GPU-Friendly Overlays */}
        <div className="relative flex justify-center gap-3 sm:gap-6 mt-6 max-h-[720px] overflow-hidden w-full">
          {/* Top and Bottom soft gradient fade overlays (0 GPU mask penalty) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F8FAFC] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F8FAFC] to-transparent z-10" />

          <TestimonialsColumn
            testimonials={col1.length ? col1 : firstColumn}
            duration={16}
            className="flex-1 min-w-0"
          />
          <TestimonialsColumn
            testimonials={col2.length ? col2 : secondColumn}
            duration={20}
            className="flex-1 min-w-0"
          />
          <TestimonialsColumn
            testimonials={col3.length ? col3 : thirdColumn}
            className="hidden lg:block flex-1 min-w-0"
            duration={18}
          />
        </div>

        {/* Call to Action Button: Add Your Experience */}
        {showShareButton && (
          <div className="flex justify-center mt-8 sm:mt-10 relative z-20">
            <Link
              to={shareUrl || `/${currentLang}/share-experience`}
              className="inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-[7px] bg-[#032C48] text-white hover:bg-[#E87A10] active:scale-98 text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition-all duration-300 group font-cairo cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4 text-[#E87A10] group-hover:text-white transition-colors duration-300" />
              <span>
                {shareText || t("testimonials.shareBtn", isRTL ? "أضف تجربتك معنا" : "Add Your Experience")}
              </span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

const Exported = Object.assign(Testimonials, { Testimonials });
export default Exported;
