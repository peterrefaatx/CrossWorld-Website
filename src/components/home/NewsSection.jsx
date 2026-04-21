import { Gallery4 } from "@/components/ui/gallery4";
import { useMemo, memo } from "react";
import articles from "@/data/articles";

function NewsSection() {
  // Memoize articles transformation - only first 6 for performance
  const articlesData = useMemo(() => 
    articles.slice(0, 6).map((article) => ({
      id: article.id.toString(),
      title: article.title,
      description: article.content.substring(0, 120) + "...", // Reduced to 120 chars
      href: `/article/${article.id}`,
      image: article.image,
    })), []
  );

  return (
    <div className="bg-gradient-to-b from-background via-background/95 to-card/50 relative overflow-hidden">
      {/* Smooth transition overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/20 to-card/40 pointer-events-none" />
      <Gallery4
        title="أخبار ومستجدات"
        description="آخر التحديثات القانونية والمعلومات المهمة لعام 2026"
        items={articlesData}
      />
    </div>
  );
}

export default memo(NewsSection);
