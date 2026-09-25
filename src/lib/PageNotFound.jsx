import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Home, MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";

export default function PageNotFound(){
 const {i18n}=useTranslation(),isRTL=i18n?.language==="ar",navigate=useNavigate();
 const copy=isRTL?{eyebrow:"404 · CrossWorld Spain",title:"هذه الصفحة غير موجودة",desc:"الرابط الذي وصلت إليه غير متاح أو ربما تم نقله. يمكنك العودة إلى الصفحة الرئيسية أو التواصل معنا.",home:"العودة للرئيسية",contact:"تواصل معنا",help:"تحتاج إلى مساعدة؟",wa:"تواصل معنا عبر واتساب"}:{eyebrow:"404 · CrossWorld Spain",title:"This page doesn't exist",desc:"The link you followed is unavailable or may have moved. Return to the main website or contact our team.",home:"Back to home",contact:"Contact us",help:"Need assistance?",wa:"Chat on WhatsApp"};
 return <main dir={isRTL?"rtl":"ltr"} className="relative min-h-screen overflow-hidden bg-[#f4f1eb] text-[#032C48]">
  <SEO fallbackTitle={copy.title} fallbackDesc={isRTL?"الصفحة المطلوبة غير متوفرة أو تم نقلها.":"The requested page was not found or has been moved."} noindex />
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
   <div className="absolute -left-40 top-0 h-[460px] w-[460px] rounded-full bg-[#032C48]/[0.045] blur-3xl"/>
   <div className="absolute -right-24 bottom-[-120px] h-[500px] w-[500px] rounded-full bg-[#F15F22]/[0.08] blur-3xl"/>
   <img src="/images/logostencil.svg" alt="" className="absolute bottom-[-110px] right-[-110px] h-[500px] w-[500px] opacity-[0.035]"/>
  </div>
  <div className="absolute left-0 top-0 h-1 w-full bg-[#F15F22]"/>
  <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 sm:px-10 lg:px-16">
   <div className="grid w-full items-center gap-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-20">
    <section className={isRTL?"text-right":"text-left"}>
     <div className="mb-8"><img src="/images/logo last.svg" alt="CrossWorld Spain" className="h-12 w-auto object-contain sm:h-14"/></div>
     <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F15F22]">{copy.eyebrow}</p>
     <div className="relative"><span aria-hidden="true" className="absolute -top-10 text-[clamp(8rem,24vw,15rem)] font-black leading-none tracking-[-0.09em] text-[#032C48]/[0.055] select-none" style={isRTL?{right:"-0.08em"}:{left:"-0.04em"}}>404</span><h1 className="relative max-w-2xl text-[clamp(2.4rem,6vw,5.4rem)] font-semibold leading-[.98] tracking-[-.055em]">{copy.title}</h1></div>
     <p className="mt-7 max-w-xl text-sm leading-7 text-[#032C48]/60 sm:text-base sm:leading-8">{copy.desc}</p>
     <div className="mt-9 flex flex-col gap-3 sm:flex-row">
      <button type="button" onClick={()=>navigate(isRTL?"/ar":"/en")} className="inline-flex items-center justify-center gap-2 bg-[#032C48] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F15F22] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F15F22]"><Home className="h-4 w-4"/>{copy.home}</button>
      <a href={isRTL?"/ar/contact":"/en/contact"} className="inline-flex items-center justify-center gap-2 border border-[#032C48]/15 bg-white/45 px-6 py-3.5 text-sm font-semibold backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#032C48]/30 hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F15F22]">{copy.contact}{isRTL?<ArrowLeft className="h-4 w-4"/>:<ArrowRight className="h-4 w-4"/>}</a>
     </div>
     <div className="mt-10 flex items-center gap-3 text-xs text-[#032C48]/45"><span>{copy.help}</span><a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold transition-colors hover:text-[#F15F22]"><MessageCircle className="h-3.5 w-3.5"/>{copy.wa}</a></div>
    </section>
    <aside className="hidden lg:block"><div className="relative aspect-[4/5] overflow-hidden border border-[#032C48]/10 bg-white/45 p-10 backdrop-blur-sm"><div className="absolute right-0 top-0 h-1/2 w-1 bg-[#F15F22]"/><div className="absolute bottom-0 left-0 h-1/3 w-1 bg-[#032C48]/15"/><div className="flex h-full flex-col justify-between"><p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#032C48]/35">CrossWorld Spain</p><div><div className="mb-5 h-px w-16 bg-[#F15F22]"/><p className="max-w-[230px] text-2xl font-medium leading-tight tracking-[-0.035em]">Residency.<br/>Relocation.<br/>Services.</p></div><p className="max-w-[250px] text-xs leading-6 text-[#032C48]/45">Your global move.<br/>Our expertise.</p></div></div></aside>
   </div>
  </div>
 </main>
}
