import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Users, ArrowUpRight } from "lucide-react";
import Logo from "../Logo"; // Assuming Logo works well in dark context if not we can add logic

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-[#021f35] text-white overflow-hidden pt-20 pb-8 border-t border-border/50">
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-12 lg:gap-8 mb-20">

          {/* Brand & About */}
          <div className="space-y-6">
            <div className="space-y-4">
              <a
                href="https://www.facebook.com/crossworldspain/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-secondary border border-border hover:bg-accent hover:border-accent flex items-center justify-center transition-all duration-300">
                  <Facebook className="w-4 h-4 text-muted-foreground group-hover:text-white group-hover:scale-110 transition-all" />
                </div>
                <span className="text-sm text-muted-foreground group-hover:text-accent transition-colors">صفحة الفيسبوك</span>
              </a>
              <a
                href="https://www.facebook.com/groups/808772868210091"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-secondary border border-border hover:bg-accent hover:border-accent flex items-center justify-center transition-all duration-300">
                  <Users className="w-4 h-4 text-muted-foreground group-hover:text-white group-hover:scale-110 transition-all" />
                </div>
                <span className="text-sm text-muted-foreground group-hover:text-accent transition-colors">مجموعة الفيسبوك</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-changa text-sm font-bold tracking-wider mb-6 text-primary">روابط</h4>
            <ul className="space-y-4">
              {[
                { label: "الرئيسية", path: "/" },
                { label: "من نحن", path: "/about" },
                { label: "تواصل معنا", path: "/contact" },
              ].map((l) => (
                <li key={l.path}>
                  <Link
                    to={l.path}
                    className="group inline-flex items-center text-sm text-muted-foreground hover:text-accent font-medium transition-colors"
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
            <h4 className="font-changa text-sm font-bold tracking-wider mb-6 text-primary">خدماتنا</h4>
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
                    className="group inline-flex items-center text-sm text-muted-foreground hover:text-accent font-medium transition-colors"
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
            <h4 className="font-changa text-sm font-bold tracking-wider mb-6 text-primary">تواصل</h4>
            <div className="space-y-5">
              <a href="mailto:Info.crossworldspain@gmail.com" className="flex items-start gap-4 group">
                <div className="mt-1 w-8 h-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-accent/20 group-hover:text-accent transition-colors">
                  <Mail className="w-4 h-4 text-muted-foreground group-hover:text-accent" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground mb-1">البريد الإلكتروني</span>
                  <span className="text-sm text-primary group-hover:text-accent transition-colors" dir="ltr">Info.crossworldspain@gmail.com</span>
                </div>
              </a>

              <a href="tel:+34604811874" className="flex items-start gap-4 group">
                <div className="mt-1 w-8 h-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-accent/20 group-hover:text-accent transition-colors">
                  <Phone className="w-4 h-4 text-muted-foreground group-hover:text-accent" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground mb-1">الهاتف / واتساب</span>
                  <span className="text-sm text-primary group-hover:text-accent transition-colors" dir="ltr">+34 604 811 874</span>
                </div>
              </a>

              <div className="flex items-start gap-4">
                <div className="mt-1 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground mb-1">العنوان</span>
                  <span className="text-sm text-primary">Madrid, España</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-border to-transparent mb-8" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground font-medium">
            © {new Date().getFullYear()} CrossWorld Spain Services. جميع الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-6 text-xs text-muted-foreground font-medium">
            <Link to="#" className="hover:text-accent transition-colors">سياسة الخصوصية</Link>
            <Link to="#" className="hover:text-accent transition-colors">الشروط والأحكام</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}