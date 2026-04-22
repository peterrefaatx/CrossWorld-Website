import { Mail, Phone, MapPin, Facebook, Users } from "lucide-react";

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-background text-white overflow-hidden py-12 border-t border-white/5">
      <div className="absolute top-0 inset-x-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">

          {/* Contact Info */}
          <div>
            <h4 className="font-changa text-base font-bold mb-4 text-white">تواصل معنا</h4>
            <div className="space-y-3">
              <a href="mailto:Info.crossworldspain@gmail.com" className="flex items-center gap-3 group text-sm">
                <Mail className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="text-white/80 group-hover:text-white transition-colors" dir="ltr">Info.crossworldspain@gmail.com</span>
              </a>

              <a href="tel:+34604811874" className="flex items-center gap-3 group text-sm">
                <Phone className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="text-white/80 group-hover:text-white transition-colors" dir="ltr">+34 604 811 874</span>
              </a>

              <div className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-white/80">Madrid, España</span>
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="font-changa text-base font-bold mb-4 text-white">تابعنا</h4>
            <div className="space-y-3">
              <a
                href="https://www.facebook.com/crossworldspain/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 group text-sm"
              >
                <Facebook className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="text-white/80 group-hover:text-white transition-colors">CrossWorld Spain Services - الخدمات الإسبانية</span>
              </a>

              <a
                href="https://www.facebook.com/groups/808772868210091"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 group text-sm"
              >
                <Users className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
                <span className="text-white/80 group-hover:text-white transition-colors">الإقامة في إسبانيا | Digital Nomad & Spain Residency</span>
              </a>
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6" />

        {/* Bottom Section */}
        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} CrossWorld Spain Services. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}