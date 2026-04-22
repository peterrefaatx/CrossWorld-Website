import { Mail, Phone, MapPin, Facebook, Users } from "lucide-react";

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-background text-white overflow-hidden py-10 border-t border-white/10">
      <div className="absolute top-0 inset-x-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        
        {/* Contact Info - Horizontal */}
        <div className="mb-8">
          <h4 className="font-changa text-base font-bold mb-4 text-white">تواصل معنا</h4>
          <div className="flex flex-wrap gap-6">
            <a href="mailto:Info.crossworldspain@gmail.com" className="flex items-center gap-2 text-sm hover:text-accent transition-colors">
              <Mail className="w-4 h-4 text-accent flex-shrink-0" />
              <span dir="ltr">Info.crossworldspain@gmail.com</span>
            </a>

            <a href="tel:+34604811874" className="flex items-center gap-2 text-sm hover:text-accent transition-colors">
              <Phone className="w-4 h-4 text-accent flex-shrink-0" />
              <span dir="ltr">+34 604 811 874</span>
            </a>

            <div className="flex items-center gap-2 text-sm text-white/80">
              <MapPin className="w-4 h-4 text-accent flex-shrink-0" />
              <span>Madrid, España</span>
            </div>
          </div>
        </div>

        {/* Social Media - Horizontal */}
        <div className="mb-8">
          <h4 className="font-changa text-base font-bold mb-4 text-white">تابعنا على فيسبوك</h4>
          <div className="flex flex-wrap gap-6">
            <a
              href="https://www.facebook.com/crossworldspain/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:text-accent transition-colors"
            >
              <Facebook className="w-4 h-4 text-accent flex-shrink-0" />
              <span>CrossWorld Spain Services - الخدمات الإسبانية</span>
            </a>

            <a
              href="https://www.facebook.com/groups/808772868210091"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:text-accent transition-colors"
            >
              <Users className="w-4 h-4 text-accent flex-shrink-0" />
              <span>الإقامة في إسبانيا | Digital Nomad & Spain Residency</span>
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6" />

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