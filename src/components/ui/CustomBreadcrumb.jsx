import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

export default function CustomBreadcrumb({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <nav dir="rtl" className="flex items-center gap-2 text-sm mb-6">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          {item.path ? (
            <Link 
              to={item.path}
              className="text-accent hover:text-accent/80 transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-muted-foreground">{item.label}</span>
          )}
          {i < items.length - 1 && (
            <ChevronLeft className="w-4 h-4 text-border" />
          )}
        </div>
      ))}
    </nav>
  );
}
