import React from "react";
import { hotkeysCoreFeature, syncDataLoaderFeature } from "@headless-tree/core";
import { useTree } from "@headless-tree/react";
import { Tree, TreeItem, TreeItemLabel } from "@/components/ui/tree";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const items = {
  main: { name: "خدماتنا", children: ["visa-services", "residency-services", "resources"] },
  
  "visa-services": {
    name: "خدمات التأشيرات",
    children: ["digital-nomad", "non-lucrative"],
  },
  "digital-nomad": {
    name: "تأشيرة الرحل الرقميين",
    href: "/nomadas-digitales",
    description: "للعاملين عن بُعد والمستقلين",
  },
  "non-lucrative": {
    name: "الإقامة غير المربحة",
    href: "/non-lucrativa",
    description: "للمتقاعدين وأصحاب الدخل السلبي",
  },
  
  "residency-services": {
    name: "خدمات الإقامة",
    children: ["arraigo", "exceptional"],
  },
  arraigo: {
    name: "الإقامة بالتجذر",
    href: "/arraigo-sociolaboral",
    description: "للمقيمين في إسبانيا",
  },
  exceptional: {
    name: "التسوية الاستثنائية",
    href: "/regularizacion-excepcional",
    description: "حلول قانونية خاصة",
  },
  
  resources: {
    name: "الموارد",
    children: ["about", "contact", "news"],
  },
  about: {
    name: "من نحن",
    href: "/about",
  },
  contact: {
    name: "تواصل معنا",
    href: "/contact",
  },
  news: {
    name: "الأخبار",
    href: "/#news",
  },
};

const indent = 20;

// Find the path from root to the current item based on URL
function findPathToCurrent(items, rootId, currentPath) {
  const path = [];
  
  function findPath(itemId) {
    const item = items[itemId];
    if (!item) return false;
    
    // If this item's href matches current path
    if (item.href && currentPath.includes(item.href)) {
      path.unshift(itemId);
      return true;
    }
    
    // If this item has children, search them
    if (item.children?.length) {
      for (const childId of item.children) {
        if (findPath(childId)) {
          path.unshift(itemId);
          return true;
        }
      }
    }
    
    return false;
  }
  
  findPath(rootId);
  return path;
}

export default function ServicesTree({ currentPath = "/" }) {
  const pathToCurrent = findPathToCurrent(items, "main", currentPath);
  const expandedItems = pathToCurrent.filter((id) => items[id].children?.length);
  
  const tree = useTree({
    initialState: {
      expandedItems,
    },
    indent,
    rootItemId: "main",
    getItemName: (item) => item.getItemData().name,
    isItemFolder: (item) => (item.getItemData()?.children?.length ?? 0) > 0,
    dataLoader: {
      getItem: (itemId) => items[itemId],
      getChildren: (itemId) => items[itemId].children ?? [],
    },
    features: [syncDataLoaderFeature, hotkeysCoreFeature],
  });
  
  return (
    <div className="flex h-full flex-col gap-2">
      <Tree indent={indent} tree={tree}>
        {tree.getItems().map((item) => {
          const itemData = item.getItemData();
          const isCurrent = itemData?.href && currentPath === itemData.href;
          
          return (
            <TreeItem
              key={item.getId()}
              item={item}
              asChild={!!itemData?.href}
            >
              {itemData?.href ? (
                <Link
                  to={itemData.href}
                  data-current={isCurrent}
                >
                  <TreeItemLabel
                    className={cn(
                      isCurrent && "bg-accent text-accent-foreground font-semibold"
                    )}
                  />
                </Link>
              ) : (
                <TreeItemLabel />
              )}
            </TreeItem>
          );
        })}
      </Tree>
    </div>
  );
}
