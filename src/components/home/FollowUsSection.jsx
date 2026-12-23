import React, { memo } from "react";
import { useTranslation } from "react-i18next";
import { CONTACT } from "@/config/constants";

// Modern premium official brand vector icons
const MapPinIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" fill="currentColor" fillOpacity="0.16" />
    <circle cx="12" cy="10" r="3" fill="currentColor" />
  </svg>
);

const InstagramIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.225.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const FacebookIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const FacebookGroupIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
  </svg>
);

const EmailIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
  </svg>
);

const socialLinks = [
  {
    id: "instagram",
    name: "Instagram",
    href: "https://www.instagram.com/crossworld.spain",
    icon: InstagramIcon,
  },
  {
    id: "facebookPage",
    name: "Facebook",
    href: "https://www.facebook.com/crossworldspain/",
    icon: FacebookIcon,
  },
  {
    id: "facebookGroup",
    name: "Facebook Group",
    href: "https://www.facebook.com/groups/808772868210091",
    icon: FacebookGroupIcon,
  },
  {
    id: "email",
    name: "Email",
    href: "mailto:info@crossworldspain.com",
    icon: EmailIcon,
  },
];

function FollowUsSection() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang.startsWith("ar");

  return (
    <section
      id="follow-us"
      aria-label="Location and Social Media"
      className="py-3 sm:py-3.5 bg-white border-b border-[#E2E8F0]"
    >
      <div
        dir="ltr"
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 sm:gap-3 flex-wrap ${
          isRTL ? "justify-start" : "justify-end"
        }`}
      >
        {/* Address Display (Plain Text) */}
        <div
          className={`inline-flex items-center gap-1.5 sm:gap-2 text-[#032C48]/80 text-xs sm:text-sm font-medium ${
            isRTL ? "order-3" : "order-1"
          }`}
          dir="ltr"
        >
          <MapPinIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#F15F22] flex-shrink-0" />
          <span className="truncate sm:hidden">
            Av. de los Pirineos, 9, Madrid
          </span>
          <span className="hidden sm:inline">
            {CONTACT.address}
          </span>
        </div>

        {/* Subtle divider */}
        <span
          className={`w-px h-5 bg-[#E2E8F0] hidden sm:inline-block ${
            isRTL ? "order-2" : "order-2"
          }`}
          aria-hidden="true"
        />

        {/* Social Media Links */}
        <div
          dir="ltr"
          className={`flex items-center gap-1 sm:gap-1.5 flex-wrap ${
            isRTL ? "order-1" : "order-3"
          }`}
        >
          {socialLinks.map((item) => {
            const IconComponent = item.icon;
            const label = isRTL
              ? (item.id === "instagram" ? "إنستغرام" : item.id === "facebookPage" ? "فيسبوك" : item.id === "facebookGroup" ? "مجموعة فيسبوك" : "البريد الإلكتروني")
              : item.name;

            return (
              <a
                key={item.id}
                href={item.href}
                target={item.id === "email" ? "_self" : "_blank"}
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="p-2 sm:p-2.5 rounded-lg text-[#032C48]/75 hover:text-[#F15F22] hover:bg-[#EEF4F8] transition-colors duration-200 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
              >
                <IconComponent className="w-5 h-5 sm:w-[22px] sm:h-[22px] transition-transform duration-200 hover:scale-110" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(FollowUsSection);
