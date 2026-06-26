import { Mail, Phone, Facebook, Users, ArrowRight, ArrowLeft, Instagram } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function Footer() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;
  const lang = i18n.language || 'ar';
  
  return (
    <footer dir={isRTL ? "rtl" : "ltr"} className="relative bg-gradient-to-b from-background via-card/30 to-gray-100 dark:to-slate-950 border-t border-gray-200 dark:border-white/5 overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 via-transparent to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 relative z-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-12">
          
          {/* Company & Brand (Col span 4) */}
          <div className="md:col-span-4 space-y-6 group">
            <div className="relative">
              {/* Logo / Brand Name */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center shadow-lg border border-gray-100 dark:border-white/10 rotate-3 group-hover:-rotate-3 transition-transform duration-500 ease-out p-2">
                  <img src="/images/favicon.svg" alt="CrossWorld Icon" className="w-full h-full object-contain drop-shadow-sm" />
                </div>
                <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-white/60 tracking-tight transition-all duration-300">
                  CrossWorld Spain
                </h3>
              </div>
              
              {/* Description */}
              <div className="relative">
                {/* Decorative accent line */}
                <div className={`absolute top-0 bottom-0 w-1 bg-gradient-to-b from-accent to-transparent rounded-full opacity-50 group-hover:opacity-100 transition-opacity duration-300 ${isRTL ? 'right-0' : 'left-0'}`}></div>
                <p className={`text-sm text-gray-600 dark:text-white/60 leading-relaxed font-medium max-w-[280px] ${isRTL ? 'pr-5 ml-auto' : 'pl-5 mr-auto'}`}>
                  {t('footer.description', 'Expert guidance for your residency, study, and digital nomad journey in Spain. We turn your Spanish dream into reality.')}
                </p>
              </div>
            </div>
            
            {/* Social & Contact Icons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <a href="mailto:info@crossworldspain.com" title="Email Us" className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-white/70 hover:bg-accent hover:text-white hover:border-accent transition-all shadow-sm">
                <Mail className="w-5 h-5" />
              </a>
              <a href="tel:+34624783598" title="Call Us" className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-white/70 hover:bg-accent hover:text-white hover:border-accent transition-all shadow-sm">
                <Phone className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/crossworld.spain" target="_blank" rel="noopener noreferrer" title="Instagram" className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-white/70 hover:bg-accent hover:text-white hover:border-accent transition-all shadow-sm">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://www.facebook.com/crossworldspain/" target="_blank" rel="noopener noreferrer" title="Facebook Page" className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-white/70 hover:bg-accent hover:text-white hover:border-accent transition-all shadow-sm">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://www.facebook.com/groups/808772868210091" target="_blank" rel="noopener noreferrer" title="Facebook Group" className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-white/70 hover:bg-accent hover:text-white hover:border-accent transition-all shadow-sm">
                <Users className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links (Col span 4) */}
          <div className="md:col-span-4">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-6 uppercase tracking-wider">{t('footer.quickLinks', 'Quick Links')}</h4>
            <ul className="space-y-3 text-sm text-gray-600 dark:text-white/70">
              <li>
                <Link to={`/${lang}`} className="flex items-center gap-2 hover:text-accent transition-colors group">
                  <ArrowIcon className="w-3 h-3 text-accent/50 group-hover:text-accent transition-colors" /> {t('nav.home', 'Home')}
                </Link>
              </li>
              <li>
                <Link to={`/${lang}/about`} className="flex items-center gap-2 hover:text-accent transition-colors group">
                  <ArrowIcon className="w-3 h-3 text-accent/50 group-hover:text-accent transition-colors" /> {t('nav.about', 'About Us')}
                </Link>
              </li>
              <li>
                <Link to={`/${lang}/articles`} className="flex items-center gap-2 hover:text-accent transition-colors group">
                  <ArrowIcon className="w-3 h-3 text-accent/50 group-hover:text-accent transition-colors" /> {t('nav.news', 'Articles & News')}
                </Link>
              </li>
              <li>
                <Link to={`/${lang}/contact`} className="flex items-center gap-2 hover:text-accent transition-colors group">
                  <ArrowIcon className="w-3 h-3 text-accent/50 group-hover:text-accent transition-colors" /> {t('nav.contact', 'Contact Us')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Services (Col span 4) */}
          <div className="md:col-span-4">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-6 uppercase tracking-wider">{t('footer.services', 'Our Services')}</h4>
            <ul className="space-y-3 text-sm text-gray-600 dark:text-white/70">
              <li>
                <Link to={`/${lang}/nomadas-digitales`} className="flex items-center gap-2 hover:text-accent transition-colors group">
                  <ArrowIcon className="w-3 h-3 text-accent/50 group-hover:text-accent transition-colors" /> {t('footer.digitalNomad', 'Digital Nomad')}
                </Link>
              </li>
              <li>
                <Link to={`/${lang}/non-lucrativa`} className="flex items-center gap-2 hover:text-accent transition-colors group">
                  <ArrowIcon className="w-3 h-3 text-accent/50 group-hover:text-accent transition-colors" /> {t('footer.nonLucrative', 'Non-Lucrative Visa')}
                </Link>
              </li>

              <li>
                <Link to={`/${lang}/arraigo-sociolaboral`} className="flex items-center gap-2 hover:text-accent transition-colors group">
                  <ArrowIcon className="w-3 h-3 text-accent/50 group-hover:text-accent transition-colors" /> {t('footer.socialRoots', 'Social Roots (Arraigo)')}
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-200 dark:border-white/10 flex flex-col items-center justify-center gap-4">
          <p className="text-center text-sm text-gray-500 dark:text-white/50 w-full">
            © {new Date().getFullYear()} CrossWorld Spain Services. {t('footer.rights')}
          </p>
        </div>

      </div>
    </footer>
  );
}