import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function ProfessionalCard({ 
  variant = "default", 
  icon, 
  number, 
  title, 
  description, 
  image, 
  link, 
  badge,
  className = "" 
}) {
  const baseClasses = "group relative bg-white rounded-xl border border-border overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full";
  
  const content = (
    <>
      {/* Image variant */}
      {variant === "image" && image && (
        <div className="relative h-48 overflow-hidden bg-secondary">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          {number && (
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-accent text-white font-bold text-sm">
                {number}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Icon variant */}
      {variant === "icon" && icon && (
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
            {icon}
          </div>
          {number && (
            <span className="text-5xl font-bold text-accent/10 leading-none">
              {number}
            </span>
          )}
        </div>
      )}

      {/* Number variant */}
      {variant === "number" && number && (
        <div className="mb-4">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-accent/10 text-accent font-bold text-lg">
            {number}
          </span>
        </div>
      )}

      <div className={variant === "image" ? "p-6" : "p-6"}>
        {badge && (
          <span className="inline-block px-3 py-1 bg-accent/10 text-accent text-xs font-semibold rounded-full mb-3">
            {badge}
          </span>
        )}
        
        <h3 className="font-changa text-xl font-bold text-primary mb-3 group-hover:text-accent transition-colors">
          {title}
        </h3>
        
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {description}
        </p>
        
        {link && (
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
            اعرف أكثر
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </span>
        )}
      </div>
    </>
  );

  if (link) {
    return (
      <Link to={link} className={`${baseClasses} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <div className={`${baseClasses} ${className}`}>
      {content}
    </div>
  );
}
