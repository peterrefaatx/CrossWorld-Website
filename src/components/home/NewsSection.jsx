import { Gallery4 } from "@/components/ui/gallery4";
import { useMemo, memo } from "react";
import articles from "@/data/articles";
import { useTranslation } from 'react-i18next';

function NewsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  
  // Memoize articles transformation - only first 6 for performance
  const articlesData = useMemo(() => 
    articles.slice(0, 6).map((article) => ({
      id: article.id.toString(),
      title: article.title,
      description: article.content.substring(0, 120) + "...", // Reduced to 120 chars
      href: `/${currentLang}/article/${article.id}`,
      image: article.image,
      date: article.created_at,
    })), [currentLang]
  );

  return (
    <div className="bg-gradient-to-b from-card/50 via-card to-background/80 relative overflow-hidden">
      <Gallery4
        title={t('news.title')}
        description={t('news.description')}
        items={articlesData}
      />
    </div>
  );
}

export default memo(NewsSection);
