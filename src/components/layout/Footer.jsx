import { Mail, Phone, MapPin, Facebook, Users } from "lucide-react";

export default function Footer() {
  return (
    <footer dir="rtl" className="relative bg-background text-white overflow-hidden py-12 border-t border-white/10">
      <div className="absolute top-0 inset-x-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        
        {/* Contact Info - Horizontal */}
        <div className="mb-10">
          <h4 className="font-changa text-lg font-bold mb-5 text-white/90">تواصل معنا</h4>
          <div className="flex flex-wrap gap-8">
            <a 
              href="mailto:Info.crossworldspain@gmail.com" 
              className="group flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-accent/50 hover:bg-white/10 transition-all"
            >
              <Mail className="w-5 h-5 text-accent" />
              <span className="text-sm" dir="ltr">Info.crossworldspain@gmail.com</span>
            </a>

            <a 
              href="tel:+34604811874" 
              className="group flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-accent/50 hover:bg-white/10 transition-all"
            >
              <Phone className="w-5 h-5 text-accent" />
              <span className="text-sm" dir="ltr">+34 604 811 874</span>
            </a>

            <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10">
              <MapPin className="w-5 h-5 text-accent" />
              <span className="text-sm">Madrid, España</span>
            </div>
          </div>
        </div>

        {/* Social Media - Horizontal */}
        <div className="mb-10">
          <h4 className="font-changa text-lg font-bold mb-5 text-white/90">تابعنا على فيسبوك</h4>
          <div className="flex flex-wrap gap-6">
            <a
              href="https://www.facebook.com/crossworldspain/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 px-5 py-3 rounded-lg bg-white/5 border border-white/10 hover:border-accent/50 hover:bg-white/10 transition-all"
            >
              <Facebook className="w-5 h-5 text-accent" />
              <span className="text-sm font-medium">CrossWorld Spain Services - الخدمات الإسبانية</span>
            </a>

            <a
              href="https://www.facebook.com/groups/808772868210091"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 px-5 py-3 rounded-lg bg-white/5 border border-white/10 hover:border-accent/50 hover:bg-white/10 transition-all"
            >
              <Users className="w-5 h-5 text-accent" />
              <span className="text-sm font-medium">الإقامة في إسبانيا | Digital Nomad & Spain Residency</span>
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-8" />

        {/* Bottom Section */}
        <div className="text-center">
          <p className="text-sm text-white/50">
            © {new Date().getFullYear()} CrossWorld Spain Services · جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  );
}