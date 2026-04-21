import { Gallery4 } from "@/components/ui/gallery4";
import { LivingOrigamiBgLarge } from "@/components/ui/living-origami-bg-large";
import { memo } from "react";

// Memoize services data to prevent recreation on every render
const servicesData = [
  {
    id: "nomadas-digitales",
    title: "إقامة Digital Nomad",
    description: "للعاملين عن بُعد والمستقلين — إقامة قانونية في إسبانيا مع الاحتفاظ بعملائك خارجها.",
    href: "/nomadas-digitales",
    image: "/images/service-nomadas.png",
  },
  {
    id: "non-lucrativa",
    title: "تأشيرة Non-Lucrativa",
    description: "للمقيمين بدخل ثابت من خارج إسبانيا دون الحاجة للعمل داخلها.",
    href: "/non-lucrativa",
    image: "/images/service-nolucrativa.jpg",
  },
  {
    id: "arraigo-sociolaboral",
    title: "إقامة Arraigo Sociolaboral",
    description: "للمقيمين في إسبانيا — تسوية الوضع القانوني من خلال عقد عمل واندماج اجتماعي.",
    href: "/arraigo-sociolaboral",
    image: "/images/service-arraigo.jpg",
  },
  {
    id: "arraigo-socioformativo",
    title: "إقامة Arraigo Socioformativo",
    description: "إقامة قانونية من خلال التكوين الرسمي — فرصة للدراسة والعمل الجزئي في إسبانيا.",
    href: "/arraigo-socioformativo",
    image: "/images/service-arraigo.jpg",
  },
  {
    id: "arraigo-segunda-oportunidad",
    title: "إقامة Arraigo Segunda Oportunidad",
    description: "فرصة ثانية لمن فقدوا إقامتهم السابقة — مسارات متعددة للحصول على إقامة جديدة.",
    href: "/arraigo-segunda-oportunidad",
    image: "/images/service-arraigo.jpg",
  },
  {
    id: "regularizacion-excepcional",
    title: "إقامة Regularización Excepcional",
    description: "فرصة محدودة لتقنين الأوضاع — شروط مبسطة ومعالجة سريعة (في حال التطبيق).",
    href: "/regularizacion-excepcional",
    image: "/images/regur.jpg",
  },
];

function ServicesSection() {
  return (
    <div id="services" className="bg-gradient-to-b from-card/50 via-card to-background/80 relative overflow-hidden">
      <LivingOrigamiBgLarge />
      {/* Smooth gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-background/30 pointer-events-none" />
      <Gallery4
        title="حلول متكاملة للإقامة في إسبانيا"
        description="نساعدك في الحصول على الاستشارات القانونية المتخصصة ودعم شامل لجميع أنواع التأشيرات والإقامات"
        items={servicesData}
      />
    </div>
  );
}

export default memo(ServicesSection);
