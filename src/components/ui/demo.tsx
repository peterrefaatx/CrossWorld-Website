import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageSquarePlus } from "lucide-react";
import { TestimonialsColumn } from "@/components/ui/testimonials-columns-1";
import { motion } from "framer-motion";
import TrustpilotWidget from "@/components/TrustpilotWidget";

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
  duration?: number;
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
  duration = 20,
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

  const finalDescription =
    description ||
    subtitle ||
    t(
      "testimonials.description",
      isRTL
        ? "أكثر من ١٠٠ عميل وثقوا بنا في رحلتهم نحو الإقامة في إسبانيا"
        : "More than 100 clients trusted us on their journey to residency in Spain"
    );

  return (
    <section
      id={id}
      dir={dir}
      className={`bg-white py-16 sm:py-24 relative overflow-hidden ${className}`}
    >
      {/* Soft luminous light ambient gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-48 bg-gradient-to-b from-sky-100/30 via-transparent to-transparent pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Minimal Clean Center Stage Header */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ ease: "easeOut", duration: 0.4 }}
          viewport={{ once: true, margin: "120px 0px" }}
          className="w-full max-w-3xl mx-auto flex flex-col items-center text-center mb-10 sm:mb-14 px-4"
        >
          {/* Heading */}
          {title ? (
            <h2
              className={`text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#032C48] leading-tight rtl:font-cairo ${titleClassName}`}
            >
              {title}
            </h2>
          ) : null}

          {/* Subtitle / Description Text */}
          {finalDescription ? (
            <p className="text-sm sm:text-base text-[#032C48]/75 leading-relaxed max-w-xl mx-auto mt-2.5 font-opensans">
              {finalDescription}
            </p>
          ) : null}

          {/* Centered Official Trustpilot Widget */}
          <div className="mt-4 w-full max-w-[280px] flex items-center justify-center mix-blend-multiply">
            <TrustpilotWidget height="52px" width="100%" />
          </div>
        </motion.div>

        {/* 2-Column Marquee on Mobile, 3-Column on Desktop: GPU-Friendly Overlays */}
        <div className="relative flex justify-center gap-3 sm:gap-6 mt-6 max-h-[720px] overflow-hidden w-full">
          {/* Top and Bottom soft gradient fade overlays (0 GPU mask penalty) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white to-transparent z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent z-10" />

          <TestimonialsColumn
            testimonials={col1.length ? col1 : firstColumn}
            duration={duration}
            className="flex-1 min-w-0"
          />
          <TestimonialsColumn
            testimonials={col2.length ? col2 : secondColumn}
            duration={duration}
            className="flex-1 min-w-0"
          />
          <TestimonialsColumn
            testimonials={col3.length ? col3 : thirdColumn}
            className="hidden lg:block flex-1 min-w-0"
            duration={duration}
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
