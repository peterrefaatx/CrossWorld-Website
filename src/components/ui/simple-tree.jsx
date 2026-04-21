import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

function TreeItem({ item, level = 0, currentPath }) {
  const [isExpanded, setIsExpanded] = useState(item.defaultExpanded || false);
  const hasChildren = item.children && item.children.length > 0;
  const isCurrent = item.href && currentPath === item.href;
  const indent = level * 20;

  const handleToggle = (e) => {
    if (hasChildren) {
      e.preventDefault();
      setIsExpanded(!isExpanded);
    }
  };

  const content = (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-sm px-3 py-2 text-sm transition-colors cursor-pointer",
        "hover:bg-accent hover:text-accent-foreground",
        isCurrent && "bg-accent text-accent-foreground font-semibold"
      )}
      style={{ paddingRight: `${indent + 12}px` }}
    >
      <span className="flex-1 text-right">{item.name}</span>
      {hasChildren && (
        <ChevronDownIcon
          className={cn(
            "text-muted-foreground size-4 transition-transform flex-shrink-0",
            !isExpanded && "rotate-90"
          )}
        />
      )}
    </div>
  );

  return (
    <div>
      {item.href && !hasChildren ? (
        <Link to={item.href} onClick={handleToggle}>
          {content}
        </Link>
      ) : (
        <div onClick={handleToggle}>{content}</div>
      )}

      {hasChildren && isExpanded && (
        <div className="mt-1">
          {item.children.map((child, index) => (
            <TreeItem
              key={index}
              item={child}
              level={level + 1}
              currentPath={currentPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SimpleTree({ data, currentPath = "/" }) {
  console.log("SimpleTree rendering with data:", data);
  console.log("Current path:", currentPath);
  
  if (!data || data.length === 0) {
    return <div className="text-red-500 text-sm">No tree data provided</div>;
  }
  
  return (
    <div className="flex flex-col">
      {data.map((item, index) => {
        console.log("Rendering tree item:", item.name);
        return (
          <TreeItem key={index} item={item} currentPath={currentPath} />
        );
      })}
    </div>
  );
}
