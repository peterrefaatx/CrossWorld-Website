import React, { memo, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Testimonials } from "@/components/ui/demo";
import staticTestimonials from "@/data/testimonials";
import { testimonials as apiTestimonials } from "@/api/apiClient";

function TestimonialsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const [testimonialsData, setTestimonialsData] = useState(staticTestimonials);

  useEffect(() => {
    let isMounted = true;
    const fetchLiveTestimonials = async () => {
      try {
        const live = await apiTestimonials.getPublished();
        if (isMounted && live && live.length > 0) {
          setTestimonialsData(live);
        }
      } catch (err) {
        // Silently fallback to staticTestimonials
      }
    };
    fetchLiveTestimonials();
    return () => {
      isMounted = false;
    };
  }, []);

  const formattedTestimonials = (testimonialsData || []).map((item) => ({
    text: item.text || item.quote || "",
    image:
      item.photo ||
      item.image ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face",
    name: item.name,
    role: [item.role, item.country].filter(Boolean).join(" • "),
  }));

  return (
    <Testimonials
      id="testimonials"
      dir={isRTL ? "rtl" : "ltr"}
      title={t("testimonials.title", isRTL ? "آراء العملاء" : "Client Reviews")}
      badge={null}
      tag={null}
      subtitle={null}
      testimonials={formattedTestimonials}
    />
  );
}

export default memo(TestimonialsSection);
