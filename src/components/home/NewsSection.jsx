import { Gallery4 } from "@/components/ui/gallery4";
import { LivingOrigamiBgLarge } from "@/components/ui/living-origami-bg-large";
import { useMemo, memo } from "react";
import articles from "@/data/articles";
import { useTranslation } from 'react-i18next';

function NewsSection() {
  const { t } = useTranslation();
  
  // Memoize articles transformation - only first 6 for performance
  const articlesData = useMemo(() => 
    articles.slice(0, 6).map((article) => ({
      id: article.id.toString(),
      title: article.title,
      description: article.content.substring(0, 120) + "...", // Reduced to 120 chars
      href: `/article/${article.id}`,
      image: article.image,
      date: article.created_at,
    })), []
  );

  return (
    <div className="bg-gradient-to-b from-card/50 via-card to-background/80 relative overflow-hidden">
      <LivingOrigamiBgLarge />
      <div className="relative z-10">
        <Gallery4
          title={t('news.title')}
          description={t('news.description')}
          items={articlesData}
        />
      </div>
    </div>
  );
}

export default memo(NewsSection);
