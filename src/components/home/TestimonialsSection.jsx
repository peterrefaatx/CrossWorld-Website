import React, { memo, useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Testimonials } from "@/components/home/TestimonialsCarousel";
import staticTestimonials from "@/data/testimonials";
import { testimonials as apiTestimonials } from "@/api/apiClient";

function TestimonialsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const [testimonialsData, setTestimonialsData] = useState(staticTestimonials);
  const [shouldFetchLive, setShouldFetchLive] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (shouldFetchLive) return;
    if (typeof IntersectionObserver === "undefined" || !sectionRef.current) {
      setShouldFetchLive(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldFetchLive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px 0px", threshold: 0.01 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [shouldFetchLive]);

  useEffect(() => {
    if (!shouldFetchLive) return;
    let isMounted = true;
    const fetchLiveTestimonials = async () => {
      try {
        const live = await apiTestimonials.getPublished();
        if (isMounted && live && live.length > 0) {
          setTestimonialsData(live);
        }
      } catch {
        // Silently fallback to staticTestimonials
      }
    };
    fetchLiveTestimonials();
    return () => {
      isMounted = false;
    };
  }, [shouldFetchLive]);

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
    <div ref={sectionRef}>
      <Testimonials
        id="testimonials"
        dir={isRTL ? "rtl" : "ltr"}
        title={t("testimonials.title", isRTL ? "آراء العملاء" : "Client Reviews")}
        badge={null}
        tag={null}
        subtitle={null}
        testimonials={formattedTestimonials}
      />
    </div>
  );
}

export default memo(TestimonialsSection);
