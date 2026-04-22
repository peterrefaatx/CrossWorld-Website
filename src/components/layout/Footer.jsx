import { Mail, Phone, MapPin, Facebook, Users } from "lucide-react";

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-gradient-to-b from-background to-card/30 text-white overflow-hidden py-16 border-t border-white/10">
      {/* Decorative Elements */}
      <div className="absolute top-0 inset-x-0 w-full h-[2px] bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2/3 h-24 bg-accent/5 blur-[100px] pointer-events-none" />
      <div className="absolute top-10 right-10 w-32 h-32 bg-accent/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-32 h-32 bg-accent/5 rounded-full blur-[80px] pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-10">

          {/* Contact Info */}
          <div className="space-y-6">
            <div>
              <h4 className="font-changa text-xl font-bold mb-1 text-white bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">تواصل معنا</h4>
              <div className="w-12 h-1 bg-gradient-to-r from-accent to-transparent rounded-full" />
            </div>
            <div className="space-y-4">
              <a 
                href="mailto:Info.crossworldspain@gmail.com" 
                className="group flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-accent/50 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center group-hover:from-accent/30 group-hover:to-accent/10 transition-all">
                  <Mail className="w-5 h-5 text-accent" />
                </div>
                <span className="text-sm text-white/80 group-hover:text-white transition-colors" dir="ltr">Info.crossworldspain@gmail.com</span>
              </a>

              <a 
                href="tel:+34604811874" 
                className="group flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-accent/50 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center group-hover:from-accent/30 group-hover:to-accent/10 transition-all">
                  <Phone className="w-5 h-5 text-accent" />
                </div>
                <span className="text-sm text-white/80 group-hover:text-white transition-colors" dir="ltr">+34 604 811 874</span>
              </a>

              <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-accent" />
                </div>
                <span className="text-sm text-white/80">Madrid, España</span>
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div className="space-y-6">
            <div>
              <h4 className="font-changa text-xl font-bold mb-1 text-white bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">تابعنا على فيسبوك</h4>
              <div className="w-12 h-1 bg-gradient-to-r from-accent to-transparent rounded-full" />
            </div>
            <div className="space-y-4">
              <a
                href="https://www.facebook.com/crossworldspain/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 hover:border-accent/50 hover:shadow-[0_0_20px_rgba(234,88,12,0.2)] transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1877F2] to-[#0C63D4] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Facebook className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white group-hover:text-accent transition-colors">CrossWorld Spain Services</div>
                  <div className="text-xs text-white/60">الخدمات الإسبانية</div>
                </div>
              </a>

              <a
                href="https://www.facebook.com/groups/808772868210091"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 hover:border-accent/50 hover:shadow-[0_0_20px_rgba(234,88,12,0.2)] transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1877F2] to-[#0C63D4] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white group-hover:text-accent transition-colors">الإقامة في إسبانيا</div>
                  <div className="text-xs text-white/60">Digital Nomad & Spain Residency</div>
                </div>
              </a>
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="relative h-[1px] w-full mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/30 to-transparent blur-sm" />
        </div>

        {/* Bottom Section */}
        <div className="text-center">
          <p className="text-sm text-white/60">
            © {new Date().getFullYear()} <span className="text-accent font-semibold">CrossWorld Spain Services</span> · جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  );
}