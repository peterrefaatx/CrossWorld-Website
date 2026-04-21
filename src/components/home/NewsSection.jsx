import { Gallery4 } from "@/components/ui/gallery4";
import articles from "@/data/articles";

// Transform articles data to Gallery4 format
const articlesData = articles.map((article) => ({
  id: article.id.toString(),
  title: article.title,
  description: article.content.substring(0, 150) + "...", // Truncate to 150 chars
  href: `/article/${article.id}`,
  image: article.image,
}));

export default function NewsSection() {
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
