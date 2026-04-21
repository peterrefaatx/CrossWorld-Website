import { Gallery4 } from "@/components/ui/gallery4";
import { useMemo } from "react";
import articles from "@/data/articles";

export default function NewsSection() {
  // Memoize articles transformation to prevent recalculation on every render
  const articlesData = useMemo(() => 
    articles.map((article) => ({
      id: article.id.toString(),
      title: article.title,
      description: article.content.substring(0, 150) + "...", // Truncate to 150 chars
      href: `/article/${article.id}`,
      image: article.image,
    })), []
  );

  return (
    <div className="bg-card">
      <Gallery4
        title="أخبار ومستجدات"
        description="آخر التحديثات القانونية والمعلومات المهمة لعام 2026"
        items={articlesData}
      />
    </div>
  );
}
