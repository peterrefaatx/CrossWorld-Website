import { Gallery4 } from "@/components/ui/gallery4";
import { memo } from "react";
import { useTranslation } from 'react-i18next';

function ServicesSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  
  // Memoize services data to prevent recreation on every render
  const servicesData = [
    {
      id: "nomadas-digitales",
      title: t('services.digitalNomad.title'),
      description: t('services.digitalNomad.description'),
      href: `/${currentLang}/nomadas-digitales`,
      image: "/images/Modern_digital_nomad_202604220537.jpeg",
    },
    {
      id: "non-lucrativa",
      title: t('services.nonLucrativa.title'),
      description: t('services.nonLucrativa.description'),
      href: `/${currentLang}/non-lucrativa`,
      image: "/images/Elegant_retired_couple_202604220537.jpeg",
    },
    {
      id: "arraigo-sociolaboral",
      title: t('services.arraigoSociolaboral.title'),
      description: t('services.arraigoSociolaboral.description'),
      href: `/${currentLang}/arraigo-sociolaboral`,
      image: "/images/Professional_diverse_workers_202604220537.jpeg",
    },
    {
      id: "arraigo-socioformativo",
      title: t('services.arraigoSocioformativo.title'),
      description: t('services.arraigoSocioformativo.description'),
      href: `/${currentLang}/arraigo-socioformativo`,
      image: "/images/Young_professional_student_202604220537.jpeg",
    },
    {
      id: "arraigo-segunda-oportunidad",
      title: t('services.arraigoSegunda.title'),
      description: t('services.arraigoSegunda.description'),
      href: `/${currentLang}/arraigo-segunda-oportunidad`,
      image: "/images/Hopeful_person_standing_202604220537.jpeg",
    },
    /*
    {
      id: "regularizacion-excepcional",
      title: t('services.regularizacion.title'),
      description: t('services.regularizacion.description'),
      href: `/${currentLang}/regularizacion-excepcional`,
      image: "/images/Diverse_group_of_202604220537.jpeg",
    },
    */
  ];

  return (
    <div id="services" className="bg-gradient-to-b from-background via-background/95 to-card/50 relative overflow-hidden">
      <Gallery4
        title={t('services.title')}
        description={t('services.description')}
        items={servicesData}
      />
    </div>
  );
}

export default memo(ServicesSection);
