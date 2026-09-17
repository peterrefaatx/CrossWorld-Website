import { memo, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Globe, Users } from "lucide-react";

// Inline SVG icons for brand logos (lucide doesn't have brand icons)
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
      staggerChildren: 0.08,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
};

const logoVariants = {
  hidden: { opacity: 0, scale: 0.5, rotate: -10 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 15,
      delay: 0.1,
    },
  },
};

// Links with "Visit Our Website" moved to the top
const links = [
  {
    id: "website",
    label: "Visit Our Website",
    href: "https://www.crossworldspain.com",
    icon: Globe,
    color: "from-amber-500/20 to-orange-500/20",
    hoverColor: "hover:border-amber-400/50",
    iconColor: "text-amber-400",
    external: true,
  },
  {
    id: "whatsapp",
    label: "Chat on WhatsApp",
    href: "https://wa.me/34624783598",
    icon: WhatsAppIcon,
    color: "from-green-500/20 to-emerald-500/20",
    hoverColor: "hover:border-green-400/50",
    iconColor: "text-green-400",
    external: true,
  },
  {
    id: "instagram",
    label: "Follow us on Instagram",
    href: "https://www.instagram.com/crossworld.spain",
    icon: InstagramIcon,
    color: "from-pink-500/20 to-purple-500/20",
    hoverColor: "hover:border-pink-400/50",
    iconColor: "text-pink-400",
    external: true,
  },
  {
    id: "facebookPage",
    label: "Our Facebook Page",
    href: "https://www.facebook.com/crossworldspain/",
    icon: FacebookIcon,
    color: "from-blue-500/20 to-indigo-500/20",
    hoverColor: "hover:border-blue-400/50",
    iconColor: "text-blue-400",
    external: true,
  },
  {
    id: "facebookGroup",
    label: "Join our Facebook Group",
    href: "https://www.facebook.com/groups/808772868210091",
    icon: Users,
    color: "from-indigo-500/20 to-blue-500/20",
    hoverColor: "hover:border-indigo-400/50",
    iconColor: "text-indigo-400",
    external: true,
  },
  {
    id: "email",
    label: "Email Us",
    href: "mailto:info@crossworldspain.com",
    icon: Mail,
    color: "from-rose-500/20 to-orange-500/20",
    hoverColor: "hover:border-rose-400/50",
    iconColor: "text-rose-400",
    external: false,
  },
];

function Linktree() {
  // Ensure standalone Linktree page is always LTR and English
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
      className="min-h-screen relative flex flex-col items-center justify-center overflow-x-hidden py-10 px-4 sm:px-6 font-roboto"
      style={{
        fontFamily: "'Roboto', sans-serif",
        backgroundColor: "#eae6de",
        backgroundImage:
          "radial-gradient(at 0% 0%, rgba(245, 165, 77, 0.15) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(217, 119, 6, 0.08) 0px, transparent 50%)",
      }}
    >
      {/* SEO */}
      <title>CrossWorld Spain — Links</title>
      <meta
        name="description"
        content="Connect with CrossWorld Spain — your trusted partner for residency in Spain. Find all our social profiles and contact info."
      />

      {/* Subtle grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md mx-auto px-2 sm:px-6 py-6 sm:py-12">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8 sm:mb-12">
          <motion.div
            variants={logoVariants}
            initial="hidden"
            animate="visible"
            className="relative mb-3"
          >
            <img
              src="/images/logo last.svg"
              alt="CrossWorld Spain"
              className="h-24 sm:h-28 w-auto object-contain drop-shadow-sm pointer-events-none select-none"
            />
          </motion.div>

          {/* Decorative divider */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
            className="w-16 h-px bg-gradient-to-r from-transparent via-black/15 to-transparent"
          />
        </div>

        {/* Social media description text — positioned right near the links */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-center px-4 mb-3.5"
        >
          <p className="text-xs sm:text-sm font-medium text-gray-700 tracking-wide">
            Official Social Media & Channels
          </p>
          <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
            Connect with us directly through the links below
          </p>
        </motion.div>

        {/* Links */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {links.map((link) => {
            const IconComponent = link.icon;
            return (
              <motion.a
                key={link.id}
                variants={itemVariants}
                href={link.href}
                target={link.external ? "_blank" : "_self"}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="group relative flex items-center gap-4 w-full px-5 py-4 rounded-xl border border-black/[0.08] bg-white/80 hover:bg-white hover:border-black/20 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] active:bg-white/95 transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out cursor-pointer overflow-hidden touch-manipulation select-none transform-gpu"
              >
                {/* Hover / Tap gradient background */}
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${link.color} opacity-0 group-hover:opacity-40 group-active:opacity-30 transition-opacity duration-150 pointer-events-none`}
                />

                {/* Icon container */}
                <div
                  className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-lg bg-white border border-black/[0.06] flex items-center justify-center ${link.iconColor} group-hover:scale-105 group-active:scale-95 transition-transform duration-150 shadow-xs`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>

                {/* Label */}
                <span className="relative z-10 flex-1 text-sm font-semibold text-gray-800 group-hover:text-gray-950 transition-colors duration-150">
                  {link.label}
                </span>

                {/* Arrow indicator */}
                <svg
                  className="relative z-10 w-4 h-4 text-gray-300 group-hover:text-gray-600 group-hover:translate-x-1 transition-all duration-150"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </motion.a>
            );
          })}
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="text-center text-[11px] text-gray-400 mt-10 sm:mt-12 tracking-wide select-none"
        >
          © {new Date().getFullYear()} CrossWorld Spain Services. All rights reserved.
        </motion.p>
      </div>
    </div>
  );
}

export default memo(Linktree);
