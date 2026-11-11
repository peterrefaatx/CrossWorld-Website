import { useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";

export default function PageNotFound() {
  const { i18n } = useTranslation();
  const isRTL = i18n?.language === "ar";
  const navigate = useNavigate();

  const copy = isRTL
    ? {
        title: "هذه الصفحة غير موجودة",
        desc: "الرابط الذي وصلت إليه غير متاح أو ربما تم نقله. يمكنك العودة إلى الصفحة الرئيسية.",
        home: "العودة للرئيسية",
      }
    : {
        title: "This page doesn't exist",
        desc: "The link you followed is unavailable or may have moved. Return to the main website.",
        home: "Back to home",
      };

  return (
    <main
      dir={isRTL ? "rtl" : "ltr"}
      className="relative min-h-screen overflow-hidden bg-[#f4f1eb] text-[#032C48] flex items-center justify-center font-opensans"
    >
      <SEO
        fallbackTitle={copy.title}
        fallbackDesc={
          isRTL
            ? "الصفحة المطلوبة غير متوفرة أو تم نقلها."
            : "The requested page was not found or has been moved."
        }
        noindex
      />

      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-40 top-0 h-[460px] w-[460px] rounded-full bg-[#032C48]/[0.045] blur-3xl" />
        <div className="absolute -right-24 bottom-[-120px] h-[500px] w-[500px] rounded-full bg-[#F15F22]/[0.08] blur-3xl" />
        <img
          src="/images/logostencil.svg"
          alt=""
          className="absolute bottom-[-110px] right-[-110px] h-[500px] w-[500px] opacity-[0.035]"
        />
      </div>

      <div className="absolute left-0 top-0 h-1 w-full bg-[#F15F22]" />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center justify-center px-6 py-16 text-center sm:px-10">
        <div className="relative flex flex-col items-center">
          <span
            aria-hidden="true"
            className="text-[clamp(7rem,22vw,12rem)] font-black leading-none tracking-[-0.07em] text-[#032C48]/[0.06] select-none"
          >
            404
          </span>
          <h1 className="-mt-10 sm:-mt-14 max-w-xl text-[clamp(2rem,5vw,3.6rem)] font-bold leading-tight tracking-tight text-[#032C48]">
            {copy.title}
          </h1>
        </div>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-[#032C48]/70 sm:text-base sm:leading-8">
          {copy.desc}
        </p>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => navigate(isRTL ? "/ar/" : "/en/")}
            className="inline-flex items-center justify-center gap-2 rounded-[5px] bg-[#032C48] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F15F22] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F15F22] cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>{copy.home}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
