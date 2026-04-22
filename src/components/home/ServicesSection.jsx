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
    image: "/services pic/Modern_digital_nomad_202604220537.jpeg",
  },
  {
    id: "non-lucrativa",
    title: "تأشيرة Non-Lucrativa",
    description: "للمقيمين بدخل ثابت من خارج إسبانيا دون الحاجة للعمل داخلها.",
    href: "/non-lucrativa",
    image: "/services pic/Elegant_retired_couple_202604220537.jpeg",
  },
  {
    id: "arraigo-sociolaboral",
    title: "إقامة Arraigo Sociolaboral",
    description: "للمقيمين في إسبانيا — تسوية الوضع القانوني من خلال عقد عمل واندماج اجتماعي.",
    href: "/arraigo-sociolaboral",
    image: "/services pic/Professional_diverse_workers_202604220537.jpeg",
  },
  {
    id: "arraigo-socioformativo",
    title: "إقامة Arraigo Socioformativo",
    description: "إقامة قانونية من خلال التكوين الرسمي — فرصة للدراسة والعمل الجزئي في إسبانيا.",
    href: "/arraigo-socioformativo",
    image: "/services pic/Young_professional_student_202604220537.jpeg",
  },
  {
    id: "arraigo-segunda-oportunidad",
    title: "إقامة Arraigo Segunda Oportunidad",
    description: "فرصة ثانية لمن فقدوا إقامتهم السابقة — مسارات متعددة للحصول على إقامة جديدة.",
    href: "/arraigo-segunda-oportunidad",
    image: "/services pic/Hopeful_person_standing_202604220537.jpeg",
  },
  {
    id: "regularizacion-excepcional",
    title: "إقامة Regularización Excepcional",
    description: "فرصة محدودة لتقنين الأوضاع — شروط مبسطة ومعالجة سريعة (في حال التطبيق).",
    href: "/regularizacion-excepcional",
    image: "/services pic/Diverse_group_of_202604220537.jpeg",
  },
];

function ServicesSection() {
  return (
    <div id="services" className="bg-gradient-to-b from-card/50 via-card to-background/80 relative overflow-hidden">
      <LivingOrigamiBgLarge />
      <Gallery4
        title="حلول متكاملة للإقامة في إسبانيا"
        description="نساعدك في الحصول على الاستشارات القانونية المتخصصة ودعم شامل لجميع أنواع التأشيرات والإقامات"
        items={servicesData}
      />
    </div>
  );
}

export default memo(ServicesSection);
