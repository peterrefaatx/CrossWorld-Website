import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AeroHero() {
  return (
    <section className="relative flex h-screen w-full items-center justify-center">
      {/* Grid Overlay */}
      <div className="absolute inset-0 z-10 size-full">
        <div className="grid w-full grid-cols-12 divide-x divide-white/20">
          <div className="col-span-1 h-screen" />
          <div className="col-span-3 h-screen" />
          <div className="col-span-4 h-screen" />
          <div className="col-span-3 h-screen" />
          <div className="col-span-1 h-screen" />
        </div>
      </div>

      {/* Background Image */}
      <div
        className="absolute inset-0 bg-center bg-cover"
        style={{
          backgroundImage: "url(/images/headerhome.jpg)",
        }}
      >
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Content */}
      <div className="relative z-20 max-w-5xl px-6 text-center text-white">
        <h1 className="text-center font-changa font-bold text-5xl text-white tracking-tight md:text-6xl lg:text-8xl mb-12 leading-relaxed md:leading-relaxed lg:leading-relaxed">
          شريكك القانوني للإقامة في إسبانيا
        </h1>
        <p className="mx-auto mb-16 max-w-2xl text-center font-light text-lg text-white/90 md:text-xl">
          نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني
        </p>
        
        {/* Animated Button */}
        <Button 
          className="group mx-auto flex cursor-pointer items-center justify-center gap-0 rounded-full border-none bg-transparent px-0 py-5 font-normal shadow-none hover:bg-transparent"
          asChild
        >
          <a href="#contact">
            <span className="rounded-full bg-accent px-6 py-3 text-white duration-500 ease-in-out group-hover:bg-[#032c48] group-hover:text-accent transition-colors">
              ابدأ رحلتك
            </span>
            <div className="relative flex h-fit cursor-pointer items-center overflow-hidden rounded-full bg-accent p-5 text-white duration-500 ease-in-out group-hover:bg-[#032c48] group-hover:text-accent transition-colors">
              <ArrowUpRight className="absolute h-5 w-5 -translate-x-1/2 transition-all duration-500 ease-in-out group-hover:translate-x-10" />
              <ArrowUpRight className="absolute h-5 w-5 -translate-x-10 transition-all duration-500 ease-in-out group-hover:-translate-x-1/2" />
            </div>
          </a>
        </Button>
      </div>
    </section>
  );
}
