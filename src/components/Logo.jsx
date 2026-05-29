import { Link } from "react-router-dom";
import { useTheme } from "@/lib/ThemeContext";

export default function Logo({ 
  size = "default", 
  className = "", 
  showText = false,
  linkTo = "/"
}) {
  const { theme } = useTheme();
  
  const sizes = {
    small: "h-7",
    default: "h-8 sm:h-10",
    large: "h-14 sm:h-16"
  };

  // Use dark logo in light mode, regular logo in dark mode
  // Light theme disabled - always use light logo for dark mode
  const logoSrc = "/images/logo full.svg";

  const LogoImage = () => (
    <div className="flex items-center gap-3">
      <img 
        src={logoSrc}
        alt="CrossWorld Spain Services - خدمات الهجرة والإقامة في إسبانيا" 
        className={`${sizes[size]} w-auto object-contain transition-all ${className}`}
        style={{ imageRendering: 'crisp-edges' }}
        loading="eager"
        fetchPriority="high"
      />
      {showText && (
        <div className="flex flex-col" dir="rtl">
          <span className="font-heading text-lg font-bold text-primary leading-tight">
            CrossWorld
          </span>
          <span className="text-xs text-muted-foreground">
            خدمات الهجرة في إسبانيا
          </span>
        </div>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link 
        to={linkTo} 
        className="group inline-flex items-center"
        aria-label="الصفحة الرئيسية"
      >
        <div className="group-hover:scale-105 transition-transform">
          <LogoImage />
        </div>
      </Link>
    );
  }

  return <LogoImage />;
}
