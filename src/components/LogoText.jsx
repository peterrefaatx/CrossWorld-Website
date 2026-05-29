import { Link } from "react-router-dom";
import { Globe2 } from "lucide-react";

export default function LogoText({ 
  size = "default", 
  linkTo = "/",
  showIcon = true 
}) {
  const sizes = {
    small: "text-lg",
    default: "text-xl sm:text-2xl",
    large: "text-2xl sm:text-3xl"
  };

  const iconSizes = {
    small: "w-5 h-5",
    default: "w-6 h-6 sm:w-7 sm:h-7",
    large: "w-8 h-8 sm:w-10 sm:h-10"
  };

  const LogoContent = () => (
    <div className="flex items-center gap-2 sm:gap-3">
      {showIcon && (
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-accent to-accent/80 rounded-xl blur-sm opacity-50"></div>
          <div className="relative bg-gradient-to-br from-accent to-accent/90 p-2 rounded-xl shadow-lg">
            <Globe2 className={`${iconSizes[size]} text-white`} strokeWidth={2.5} />
          </div>
        </div>
      )}
      <div className="flex flex-col" dir="ltr">
        <span className={`font-heading ${sizes[size]} font-bold text-primary leading-tight tracking-tight`}>
          Cross<span className="text-accent">World</span>
        </span>
        <span className="text-[10px] sm:text-xs text-muted-foreground font-heading -mt-1" dir="rtl">
          خدمات الهجرة في إسبانيا
        </span>
      </div>
    </div>
  );

  if (linkTo) {
    return (
      <Link 
        to={linkTo} 
        className="group inline-flex items-center"
        aria-label="CrossWorld Spain Services - الصفحة الرئيسية"
      >
        <div className="group-hover:scale-105 transition-transform">
          <LogoContent />
        </div>
      </Link>
    );
  }

  return <LogoContent />;
}
