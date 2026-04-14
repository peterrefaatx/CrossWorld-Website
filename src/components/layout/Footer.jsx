import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Users, ArrowUpRight } from "lucide-react";
import Logo from "../Logo"; // Assuming Logo works well in dark context if not we can add logic

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-primary text-white overflow-hidden pt-24 pb-8">
      {/* Abstract Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/3 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-12 lg:gap-8 mb-20">
          
          {/* Brand & About */}
          <div className="space-y-6">
            <h4 className="font-changa text-2xl font-bold text-white tracking-wide">CrossWorld</h4>
            <p className="text-sm text-white/60 leading-relaxed max-w-sm">
              CrossWorld هي شركة متخصصة في تقديم الاستشارات القانونية وخدمات الهجرة والإقامة في إسبانيا. نساعدك في تحقيق حلمك بالعيش والعمل في إسبانيا بطريقة قانونية وآمنة.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a 
                href="https://www.facebook.com/crossworldspain/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:bg-accent hover:border-accent flex items-center justify-center transition-all duration-300 group"
              >
                <Facebook className="w-4 h-4 text-white/70 group-hover:text-white group-hover:scale-110 transition-all" />
              </a>
              <a 
                href="https://www.facebook.com/groups/808772868210091" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:bg-accent hover:border-accent flex items-center justify-center transition-all duration-300 group"
              >
                <Users className="w-4 h-4 text-white/70 group-hover:text-white group-hover:scale-110 transition-all" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-changa text-sm font-bold tracking-wider mb-6 text-white/90">روابط</h4>
            <ul className="space-y-4">
              {[
                { label: "الرئيسية", path: "/" },
                { label: "من نحن", path: "/about" },
                { label: "تواصل معنا", path: "/contact" },
              ].map((l) => (
                <li key={l.path}>
                  <Link
                    to={l.path}
                    className="group inline-flex items-center text-sm text-white/50 hover:text-accent font-medium transition-colors"
                  >
                    <span className="w-0 h-[2px] bg-accent mr-0 group-hover:w-3 group-hover:ml-2 transition-all duration-300 ease-out" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-changa text-sm font-bold tracking-wider mb-6 text-white/90">خدماتنا</h4>
            <ul className="space-y-4">
              {[
                { label: "تأشيرة الرحل الرقميين", path: "/nomadas-digitales" },
                { label: "تأشيرة الإقامة غير الربحية", path: "/non-lucrativa" },
                { label: "إقامة Arraigo", path: "/arraigo-sociolaboral" },
                { label: "التسوية الاستثنائية", path: "/regularizacion-excepcional" },
              ].map((l) => (
                <li key={l.path}>
                  <Link
                    to={l.path}
                    className="group inline-flex items-center text-sm text-white/50 hover:text-accent font-medium transition-colors"
                  >
                    <span className="w-0 h-[2px] bg-accent mr-0 group-hover:w-3 group-hover:ml-2 transition-all duration-300 ease-out" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-changa text-sm font-bold tracking-wider mb-6 text-white/90">تواصل</h4>
            <div className="space-y-5">
              <a href="mailto:Info.crossworldspain@gmail.com" className="flex items-start gap-4 group">
                <div className="mt-1 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-accent/20 group-hover:text-accent transition-colors">
                  <Mail className="w-4 h-4 text-white/50 group-hover:text-accent" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-white/40 mb-1">البريد الإلكتروني</span>
                  <span className="text-sm text-white/80 group-hover:text-white transition-colors" dir="ltr">Info.crossworldspain@gmail.com</span>
                </div>
              </a>
              
              <a href="tel:+34604811874" className="flex items-start gap-4 group">
                <div className="mt-1 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-accent/20 group-hover:text-accent transition-colors">
                  <Phone className="w-4 h-4 text-white/50 group-hover:text-accent" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-white/40 mb-1">الهاتف / واتساب</span>
                  <span className="text-sm text-white/80 group-hover:text-white transition-colors" dir="ltr">+34 604 811 874</span>
                </div>
              </a>
              
              <div className="flex items-start gap-4">
                <div className="mt-1 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-white/50" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-white/40 mb-1">العنوان</span>
                  <span className="text-sm text-white/80">Madrid, España</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/40 font-medium">
            © {new Date().getFullYear()} CrossWorld Spain Services. جميع الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-6 text-xs text-white/40 font-medium">
            <Link to="#" className="hover:text-white transition-colors">سياسة الخصوصية</Link>
            <Link to="#" className="hover:text-white transition-colors">الشروط والأحكام</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}