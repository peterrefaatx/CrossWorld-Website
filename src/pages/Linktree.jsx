import { memo, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail, Globe, Users } from "lucide-react";
import SEO from "@/components/SEO";

const InstagramIcon=({className})=><svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-9.964a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>;
const FacebookIcon=({className})=><svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073C24 5.446 18.627.073 12 .073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
const WhatsAppIcon=({className})=><svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.198.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26C7.604 6.443 12.04 2.01 17.49 2.01c2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884"/></svg>;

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
  <SEO fallbackTitle="CrossWorld | Official Links" fallbackDesc="Connect with CrossWorld Spain through our official website, WhatsApp and social channels." noindex />
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
   <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#032C48]/[0.055] blur-3xl"/>
   <div className="absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-[#F15F22]/[0.09] blur-3xl"/>
   <img src="/images/logostencil.svg" alt="" className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 opacity-[0.025]"/>
  </div>
  <div className="absolute left-0 top-0 h-1 w-full bg-[#F15F22]"/>
  <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[520px] flex-col px-5 py-10 sm:px-8 sm:py-14">
   <motion.header initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} transition={{duration:.5}} className="mb-8 text-center sm:mb-10">
    <div className="mb-7 flex justify-center"><img src="/images/logo last.svg" alt="CrossWorld Spain" className="h-14 w-auto object-contain sm:h-16"/></div>
    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F15F22]">Residency · Relocation · Services</p>
    <h1 className="font-roboto text-[27px] font-semibold tracking-[-0.035em] sm:text-[31px]">CrossWorld Spain</h1>
    <p className="mx-auto mt-2 max-w-[390px] text-[12px] leading-6 text-[#032C48]/60 sm:text-[13px]">Your trusted connection to life, residency and opportunities in Spain.</p>
   </motion.header>
   <motion.nav initial="hidden" animate="visible" transition={{staggerChildren:.06,delayChildren:.08}} aria-label="CrossWorld official links" className="space-y-2.5">
    {links.map(link=>{const Icon=link.icon;return <motion.a key={link.id} variants={item} href={link.href} target={link.external===false?"_self":"_blank"} rel={link.external===false?undefined:"noopener noreferrer"} className={`group relative flex min-h-[64px] items-center gap-4 overflow-hidden border px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F15F22] ${link.primary?"border-[#032C48]/10 bg-white/80 shadow-[0_8px_30px_rgba(3,44,72,0.06)] backdrop-blur-sm hover:border-[#F15F22]/35 hover:bg-white hover:shadow-[0_14px_36px_rgba(3,44,72,0.10)]":"border-[#032C48]/[0.09] bg-white/55 backdrop-blur-sm hover:border-[#032C48]/20 hover:bg-white/80"}`}>
     <span className={`flex h-10 w-10 shrink-0 items-center justify-center transition-colors duration-300 ${link.primary?"bg-[#032C48] text-white group-hover:bg-[#F15F22]":"bg-[#032C48]/[0.055] text-[#032C48] group-hover:bg-[#F15F22] group-hover:text-white"}`}><Icon className="h-[18px] w-[18px]"/></span>
     <span className="min-w-0 flex-1 text-left"><span className="block text-[13px] font-semibold tracking-[-0.01em] sm:text-sm">{link.label}</span></span>
     <ArrowUpRight className="h-4 w-4 shrink-0 text-[#032C48]/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F15F22]"/>
    </motion.a>})}
   </motion.nav>
   <motion.footer initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.55,duration:.5}} className="mt-auto pt-10 text-center">
    <div className="mx-auto mb-4 h-px w-12 bg-[#F15F22]/45"/>
    <p className="text-[10px] uppercase tracking-[0.22em] text-[#032C48]/35">Madrid · Spain</p>
    <p className="mt-2 text-[10px] text-[#032C48]/30">© {new Date().getFullYear()} CrossWorld Spain</p>
   </motion.footer>
  </div>
 </main>
}
export default memo(Linktree);
