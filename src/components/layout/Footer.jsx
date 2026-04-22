import { Mail, Phone, MapPin, Facebook, Users } from "lucide-react";

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-background text-white overflow-hidden py-12 border-t border-white/10">
      <div className="absolute top-0 inset-x-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">

          {/* Contact Info */}
          <div>
            <h4 className="font-changa text-lg font-bold mb-5 text-white">تواصل معنا</h4>
            <div className="space-y-3">
              <a href="mailto:Info.crossworldspain@gmail.com" className="flex items-center gap-3 group text-sm hover:text-accent transition-colors">
                <Mail className="w-4 h-4 text-accent" />
                <span dir="ltr">Info.crossworldspain@gmail.com</span>
              </a>

              <a href="tel:+34604811874" className="flex items-center gap-3 group text-sm hover:text-accent transition-colors">
                <Phone className="w-4 h-4 text-accent" />
                <span dir="ltr">+34 604 811 874</span>
              </a>

              <div className="flex items-center gap-3 text-sm text-white/80">
                <MapPin className="w-4 h-4 text-accent" />
                <span>Madrid, España</span>
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="font-changa text-lg font-bold mb-5 text-white">تابعنا على فيسبوك</h4>
            <div className="space-y-3">
              <a
                href="https://www.facebook.com/crossworldspain/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm hover:text-accent transition-colors group"
              >
                <Facebook className="w-4 h-4 text-accent" />
                <div>
                  <div className="font-semibold">CrossWorld Spain Services</div>
                  <div className="text-xs text-white/60">الخدمات الإسبانية</div>
                </div>
              </a>

              <a
                href="https://www.facebook.com/groups/808772868210091"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm hover:text-accent transition-colors group"
              >
                <Users className="w-4 h-4 text-accent" />
                <div>
                  <div className="font-semibold">الإقامة في إسبانيا</div>
                  <div className="text-xs text-white/60">Digital Nomad & Spain Residency</div>
                </div>
              </a>
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

        {/* Bottom Section */}
        <div className="text-center">
          <p className="text-sm text-white/60">
            © {new Date().getFullYear()} CrossWorld Spain Services · جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  );
}