import { Mail, Phone, MapPin, Facebook, Users } from "lucide-react";

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-background text-white overflow-hidden pt-16 pb-8 border-t border-white/5">
      <div className="absolute top-0 inset-x-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-accent/5 blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">

          {/* Contact Info */}
          <div>
            <h4 className="font-changa text-lg font-bold mb-6 text-white">تواصل معنا</h4>
            <div className="space-y-5">
              <a href="mailto:Info.crossworldspain@gmail.com" className="flex items-start gap-4 group">
                <div className="mt-1 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-accent/10 group-hover:border-accent/30 group-hover:shadow-[0_0_10px_rgba(234,88,12,0.2)] transition-all">
                  <Mail className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground mb-1">البريد الإلكتروني</span>
                  <span className="text-sm text-white/90 group-hover:text-white transition-colors" dir="ltr">Info.crossworldspain@gmail.com</span>
                </div>
              </a>

              <a href="tel:+34604811874" className="flex items-start gap-4 group">
                <div className="mt-1 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-accent/10 group-hover:border-accent/30 group-hover:shadow-[0_0_10px_rgba(234,88,12,0.2)] transition-all">
                  <Phone className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground mb-1">الهاتف / واتساب</span>
                  <span className="text-sm text-white/90 group-hover:text-white transition-colors" dir="ltr">+34 604 811 874</span>
                </div>
              </a>

              <div className="flex items-start gap-4">
                <div className="mt-1 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground mb-1">العنوان</span>
                  <span className="text-sm text-white/90">Madrid, España</span>
                </div>
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="font-changa text-lg font-bold mb-6 text-white">تابعنا</h4>
            <div className="space-y-4">
              <a
                href="https://www.facebook.com/crossworldspain/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-accent/10 hover:border-accent/30 hover:shadow-[0_0_15px_rgba(234,88,12,0.3)] transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-accent/20 group-hover:border-accent transition-all">
                  <Facebook className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-all" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white group-hover:text-accent transition-colors">صفحة الفيسبوك</span>
                  <span className="text-xs text-muted-foreground">تابع آخر الأخبار والتحديثات</span>
                </div>
              </a>

              <a
                href="https://www.facebook.com/groups/808772868210091"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-accent/10 hover:border-accent/30 hover:shadow-[0_0_15px_rgba(234,88,12,0.3)] transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-accent/20 group-hover:border-accent transition-all">
                  <Users className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-all" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white group-hover:text-accent transition-colors">مجموعة الفيسبوك</span>
                  <span className="text-xs text-muted-foreground">انضم إلى مجتمعنا</span>
                </div>
              </a>
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

        {/* Bottom Section */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} CrossWorld Spain Services. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}