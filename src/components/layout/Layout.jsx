import { Outlet } from "react-router-dom";
import { AnimatedNavFramer } from "@/components/ui/animated-nav-framer";
import Footer from "./Footer";
import WhatsAppButton from "../WhatsAppButton";

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <AnimatedNavFramer />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}