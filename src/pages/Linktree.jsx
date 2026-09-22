import { memo, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Globe, Users, ArrowUpRight, ShieldCheck, MapPin } from "lucide-react";

// Inline SVG icons for brand logos
const InstagramIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
  </svg>
);

const FacebookIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const WhatsAppIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 340,
      damping: 28,
    },
  },
};

const logoVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

// Links matching user specifications:
// - website: NO description
// - instagram: NO description
// - group: NO description
const links = [
  {
    id: "website",
    label: "Visit Our Website",
    sublabel: null,
    href: "https://www.crossworldspain.com",
    icon: Globe,
    badge: "Official",
    isPrimary: true,
    external: true,
  },
  {
    id: "whatsapp",
    label: "Chat on WhatsApp",
    sublabel: null,
    href: "https://wa.me/34624783598",
    icon: WhatsAppIcon,
    badge: "Direct",
    isPrimary: false,
    external: true,
  },
  {
    id: "instagram",
    label: "Follow us on Instagram",
    sublabel: null,
    href: "https://www.instagram.com/crossworld.spain",
    icon: InstagramIcon,
    badge: null,
    isPrimary: false,
    external: true,
  },
  {
    id: "facebookPage",
    label: "Our Facebook Page",
    sublabel: null,
    href: "https://www.facebook.com/crossworldspain/",
    icon: FacebookIcon,
    badge: null,
    isPrimary: false,
    external: true,
  },
  {
    id: "facebookGroup",
    label: "Join our Facebook Group",
    sublabel: null,
    href: "https://www.facebook.com/groups/808772868210091",
    icon: Users,
    badge: null,
    isPrimary: false,
    external: true,
  },
  {
    id: "email",
    label: "Email Us",
    sublabel: null,
    href: "mailto:info@crossworldspain.com",
    icon: Mail,
    badge: null,
    isPrimary: false,
    external: false,
  },
];

function Linktree() {
  useEffect(() => {
    const prevDir = document.documentElement.dir;
    const prevLang = document.documentElement.lang;
    document.documentElement.dir = "ltr";
    document.documentElement.lang = "en";
    return () => {
      document.documentElement.dir = prevDir;
      document.documentElement.lang = prevLang;
    };
  }, []);

  return (
    <div
      dir="ltr"
      className="min-h-screen relative flex flex-col items-center justify-between overflow-x-hidden py-10 px-4 sm:px-6 font-roboto bg-[#F8FAFB] text-[#032C48] select-none"
    >
      {/* SEO */}
      <title>CrossWorld Spain — Official Links</title>
      <meta
        name="description"
        content="Connect with CrossWorld Spain — Legal residency, immigration, and translation services in Madrid, Spain."
      />

      {/* Top Brand Accent Bar */}
      <div className="h-1.5 w-full bg-[#F15F22] absolute top-0 left-0 z-30" />

      {/* Background Stencil Watermark (Light theme, matching home page) */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] sm:w-[600px] sm:h-[600px] pointer-events-none select-none z-0 opacity-[0.06]"
        aria-hidden="true"
      >
        <img
          src="/images/logostencil.svg"
          alt=""
          className="w-full h-full object-contain"
        />
      </div>

      {/* Subtle Ambient Background Highlight */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 10%, rgba(230, 239, 246, 0.9) 0px, transparent 65%)",
        }}
      />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-md mx-auto py-4 sm:py-8 flex-1 flex flex-col justify-center">
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
          <motion.div
            variants={logoVariants}
            initial="hidden"
            animate="visible"
            className="relative mb-3.5"
          >
            <img
              src="/images/logo last.svg"
              alt="CrossWorld Spain"
              className="h-16 sm:h-20 w-auto object-contain pointer-events-none drop-shadow-xs"
            />
          </motion.div>

          {/* Location / Status Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] sm:text-[11px] font-bold rounded-none bg-[#F15F22] text-white shadow-xs tracking-wider uppercase mb-2">
            <MapPin className="w-3 h-3" />
            <span>Madrid • Spain</span>
            <span className="opacity-60">|</span>
            <ShieldCheck className="w-3 h-3" />
            <span>Official Portal</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#032C48] tracking-tight">
            CrossWorld Spain
          </h1>

          <p className="text-xs sm:text-[13px] text-[#032C48]/60 font-medium font-roboto mt-0.5">
            Immigration, Residency & Legal Consultancy
          </p>
        </div>

        {/* Links Bento Stack */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-2.5 sm:space-y-3"
        >
          {links.map((link) => {
            const IconComponent = link.icon;
            const isWhatsApp = link.id === "whatsapp";
            return (
              <motion.a
                key={link.id}
                variants={itemVariants}
                href={link.href}
                target={link.external ? "_blank" : "_self"}
                rel={link.external ? "noopener noreferrer" : undefined}
                className={`group relative flex items-center gap-3.5 w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-none border transition-all duration-200 cursor-pointer overflow-hidden touch-manipulation select-none ${
                  link.isPrimary
                    ? "bg-[#EEF4F8] hover:bg-white border-[#032C48]/15 border-l-4 border-l-[#F15F22] hover:border-l-[#F15F22] hover:border-[#032C48]/30 shadow-xs hover:shadow-md"
                    : isWhatsApp
                    ? "bg-white hover:bg-[#25D366]/5 border-[#032C48]/10 hover:border-[#25D366]/60 border-l-4 border-l-[#25D366] shadow-xs hover:shadow-md"
                    : "bg-white hover:bg-[#EEF4F8]/60 border-[#032C48]/10 hover:border-[#F15F22]/70 shadow-xs hover:shadow-md"
                } hover:-translate-y-0.5 active:scale-[0.99]`}
              >
                {/* Icon Container with sharp square */}
                <div
                  className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-none flex items-center justify-center transition-all duration-200 ${
                    link.isPrimary
                      ? "bg-[#F15F22] text-white shadow-xs"
                      : isWhatsApp
                      ? "bg-[#25D366] text-white shadow-xs group-hover:bg-[#20bd5a]"
                      : "bg-[#F8FAFB] text-[#032C48] group-hover:bg-[#F15F22] group-hover:text-white border border-[#032C48]/10 shadow-xs"
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>

                {/* Text Content */}
                <div className="relative z-10 flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs sm:text-sm font-bold transition-colors truncate ${
                      isWhatsApp ? "text-[#032C48] group-hover:text-[#25D366]" : "text-[#032C48] group-hover:text-[#F15F22]"
                    }`}>
                      {link.label}
                    </span>
                    {link.badge && (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-none text-white shrink-0 tracking-wide uppercase shadow-xs ${
                        isWhatsApp ? "bg-[#25D366]" : "bg-[#F15F22]"
                      }`}>
                        {link.badge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Arrow Icon */}
                <div className={`relative z-10 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  isWhatsApp ? "text-[#032C48]/35 group-hover:text-[#25D366]" : "text-[#032C48]/35 group-hover:text-[#F15F22]"
                }`}>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </motion.a>
            );
          })}
        </motion.div>

        {/* Decorative Divider */}
        <div className="my-6 flex items-center justify-center gap-3">
          <div className="h-px w-12 bg-[#032C48]/15" />
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#032C48]/40">
            CrossWorld Spain
          </span>
          <div className="h-px w-12 bg-[#032C48]/15" />
        </div>

        {/* Direct WhatsApp Callout */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="text-center"
        >
          <a
            href="https://wa.me/34624783598"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs rounded-none shadow-sm transition-colors active:scale-98"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Chat on WhatsApp: +34 624 783 598</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-white/90" />
          </a>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center py-4 text-[#032C48]/45 text-[11px] tracking-wide select-none">
        <p>Madrid, Spain • Legal & Immigration Services</p>
        <p className="mt-0.5 opacity-80">
          © {new Date().getFullYear()} CrossWorld Spain Services. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default memo(Linktree);
