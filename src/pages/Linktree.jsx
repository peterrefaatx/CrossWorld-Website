import { memo, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail, Globe, Users } from "lucide-react";
import SEO from "@/components/SEO";

const InstagramIcon=({className})=><svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-9.964a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>;
const FacebookIcon=({className})=><svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073C24 5.446 18.627.073 12 .073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
const WhatsAppIcon=({className})=><svg className={className} viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" clipRule="evenodd" d="M18.403 5.638A8.955 8.955 0 0 0 12.053 3c-4.968 0-9.013 4.045-9.015 9.017a8.98 8.98 0 0 0 1.393 4.871L3 21.01l4.24-1.111a8.98 8.98 0 0 0 4.813 1.257h.004c4.968 0 9.013-4.045 9.015-9.017a8.958 8.958 0 0 0-2.669-6.401zm-6.35 13.997h-.003a7.488 7.488 0 0 1-3.818-1.047l-.273-.162-2.52.661.672-2.457-.178-.283a7.48 7.48 0 0 1-1.147-3.99c.002-4.14 3.37-7.508 7.513-7.508 2.006 0 3.892.782 5.309 2.2 1.417 1.418 2.197 3.305 2.195 5.311-.002 4.14-3.37 7.509-7.513 7.509zm4.121-5.626c-.226-.113-1.336-.66-1.543-.736-.207-.075-.358-.113-.509.113-.151.226-.584.736-.716.887-.132.151-.264.17-.49.056-.226-.113-.954-.352-1.817-1.122-.672-.599-1.126-1.339-1.258-1.566-.132-.226-.014-.349.099-.461.102-.102.226-.264.339-.396.113-.132.151-.226.226-.377.075-.151.038-.283-.019-.396-.057-.113-.509-1.226-.697-1.679-.184-.44-.37-.38-.509-.387-.132-.007-.283-.008-.434-.008-.151 0-.396.056-.603.283-.207.226-.792.773-.792 1.886 0 1.113.811 2.188.924 2.339.113.151 1.597 2.438 3.869 3.418.54.233.962.372 1.291.477.543.173 1.037.149 1.428.09.435-.065 1.336-.547 1.525-1.075.188-.528.188-.981.132-1.075-.057-.094-.207-.151-.433-.264z"/></svg>;

const links=[
 {id:"website",label:"Visit our website",href:"https://www.crossworldspain.com",icon:Globe,primary:true},
 {id:"whatsapp",label:"Chat with us on WhatsApp",href:"https://wa.me/34624783598",icon:WhatsAppIcon,primary:true},
 {id:"instagram",label:"Instagram",href:"https://www.instagram.com/crossworld.spain",icon:InstagramIcon},
 {id:"facebook",label:"Facebook",href:"https://www.facebook.com/crossworldspain/",icon:FacebookIcon},
 {id:"group",label:"Facebook community",href:"https://www.facebook.com/groups/808772868210091",icon:Users},
 {id:"email",label:"Email us",href:"mailto:info@crossworldspain.com",icon:Mail,external:false}
];
const item={hidden:{opacity:0,y:10},visible:{opacity:1,y:0,transition:{type:"spring",stiffness:360,damping:30}}};

function Linktree(){
 useEffect(()=>{const d=document.documentElement,dir=d.dir,lang=d.lang;d.dir="ltr";d.lang="en";return()=>{d.dir=dir;d.lang=lang}},[]);
 return <main className="relative min-h-screen overflow-hidden bg-[#f4f1eb] text-[#032C48]">
  <SEO fallbackTitle="CrossWorld | Official Links" fallbackDesc="Connect with CrossWorld through our official website, WhatsApp and social channels." noindex />
  <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
   <img
    src="/images/Spainflag.jpg"
    alt=""
    className="h-full w-full object-cover object-center opacity-25"
   />
   <div className="absolute inset-0 bg-gradient-to-b from-[#f4f1eb]/70 via-[#f4f1eb]/55 to-[#f4f1eb]/80" />
   <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#032C48]/[0.05] blur-3xl"/>
   <div className="absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-[#F15F22]/[0.08] blur-3xl"/>
   <img src="/images/logostencil.svg" alt="" className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 opacity-[0.03]" />
  </div>
  <div className="absolute left-0 top-0 h-1 w-full bg-[#F15F22] z-20"/>
  <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[520px] flex-col px-5 py-10 sm:px-8 sm:py-14">
   <motion.header initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} transition={{duration:.5}} className="mb-8 text-center sm:mb-10">
    <div className="mb-6 flex justify-center"><img src="/images/logo last.svg" alt="CrossWorld" className="h-28 w-auto object-contain sm:h-36 drop-shadow-xs"/></div>
    <h1 className="sr-only">CrossWorld</h1>
    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F15F22]">Residency · Relocation · Study</p>
    <p className="mx-auto max-w-[390px] text-[12px] leading-6 text-[#032C48]/70 sm:text-[13px] font-medium">Your trusted connection to life, residency and opportunities in Spain.</p>
   </motion.header>
   <motion.nav initial="hidden" animate="visible" transition={{staggerChildren:.06,delayChildren:.08}} aria-label="CrossWorld official links" className="space-y-2.5">
    {links.map(link=>{
      const Icon=link.icon;
      const isWA=link.id==="whatsapp";
      return <motion.a
        key={link.id}
        variants={item}
        href={link.href}
        target={link.external===false?"_self":"_blank"}
        rel={link.external===false?undefined:"noopener noreferrer"}
        className="group relative flex min-h-[64px] items-center gap-4 overflow-hidden rounded-[7px] bg-white/60 px-4 py-3.5 backdrop-blur-md shadow-[0_4px_20px_rgba(3,44,72,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-[0_10px_28px_rgba(3,44,72,0.08)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F15F22]"
      >
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[5px] bg-[#032C48]/[0.06] text-[#032C48] transition-colors duration-300 ${
          isWA
            ? "group-hover:bg-[#25D366] group-hover:text-white"
            : "group-hover:bg-[#F15F22] group-hover:text-white"
        }`}>
          <Icon className="h-[18px] w-[18px]"/>
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block text-[13px] font-semibold tracking-[-0.01em] text-[#032C48] sm:text-sm">{link.label}</span>
        </span>
        <ArrowUpRight className={`h-4 w-4 shrink-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${
          isWA
            ? "text-[#032C48]/30 group-hover:text-[#25D366]"
            : "text-[#032C48]/30 group-hover:text-[#F15F22]"
        }`}/>
      </motion.a>;
    })}
   </motion.nav>
   <motion.footer initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.55,duration:.5}} className="mt-auto pt-10 text-center">
    <div className="mx-auto mb-4 h-px w-12 bg-[#F15F22]/45"/>
    <p className="text-[10px] uppercase tracking-[0.22em] text-[#032C48]/40 font-medium">Madrid · Spain</p>
    <p className="mt-2 text-[10px] text-[#032C48]/35 font-medium">© {new Date().getFullYear()} CrossWorld</p>
   </motion.footer>
  </div>
 </main>
}
export default memo(Linktree);
