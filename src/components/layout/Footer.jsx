import { Mail, Phone, MapPin, Facebook, Users } from "lucide-react";
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  return (
    <footer dir={isRTL ? "rtl" : "ltr"} className="relative bg-gradient-to-b from-background via-card/30 to-gray-100 dark:to-slate-950 border-t border-gray-200 dark:border-white/5 overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 via-transparent to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 relative z-10">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-center">
          
          {/* Contact Info */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider">{t('footer.contactUs')}</h4>
            <div className="space-y-3 text-sm text-gray-600 dark:text-white/70">
              <a href="mailto:Info.crossworldspain@gmail.com" className="flex items-center justify-center gap-2 hover:text-accent transition-colors">
                <Mail className="w-4 h-4 text-accent" />
                <span>Info.crossworldspain@gmail.com</span>
              </a>
              <a href="tel:+34604811874" className="flex items-center justify-center gap-2 hover:text-accent transition-colors font-english" dir="ltr">
                <span>+34 604 811 874</span>
                <Phone className="w-4 h-4 text-accent" />
              </a>
            </div>
          </div>

          {/* Facebook Page */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider">{t('footer.facebookPage')}</h4>
            <a
              href="https://www.facebook.com/crossworldspain/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-center gap-2 text-sm text-gray-600 dark:text-white/70 hover:text-accent transition-colors"
            >
              <Facebook className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
              <div>
                CrossWorld Spain Services<br />
                <span className="text-xs text-gray-500 dark:text-white/50">الخدمات الإسبانية</span>
              </div>
            </a>
          </div>

          {/* Facebook Group */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider">{t('footer.facebookGroup')}</h4>
            <a
              href="https://www.facebook.com/groups/808772868210091"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-center gap-2 text-sm text-gray-600 dark:text-white/70 hover:text-accent transition-colors"
            >
              <Users className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
              <div>
                الإقامة في إسبانيا<br />
                <span className="text-xs text-gray-500 dark:text-white/50">Digital Nomad & Spain Residency</span>
              </div>
            </a>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-200 dark:border-white/10">
          <p className="text-center text-sm text-gray-500 dark:text-white/50">
            © {new Date().getFullYear()} CrossWorld Spain Services. {t('footer.rights')}
          </p>
        </div>

      </div>
    </footer>
  );
}