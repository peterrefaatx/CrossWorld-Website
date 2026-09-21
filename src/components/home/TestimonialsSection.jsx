import React, { memo, useState, useEffect } from "react";
import Testimonial1 from "@/components/ui/testimonial-section-1";
import staticTestimonials from "@/data/testimonials";
import { testimonials as apiTestimonials } from "@/api/apiClient";

function TestimonialsSection() {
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

  return (
    <section id="testimonials" className="relative overflow-hidden bg-[#F8FAFC]">
      <Testimonial1 testimonials={testimonialsData} />
    </section>
  );
}

export default memo(TestimonialsSection);
