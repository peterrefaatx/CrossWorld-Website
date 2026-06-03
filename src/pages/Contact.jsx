import { useState, useEffect, memo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/api/apiClient";
import ScrollReveal from "../components/ui/ScrollReveal";
import { Phone, Mail, MapPin, Send, Loader2, CheckCircle, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { CONTACT, VALIDATION } from "@/config/constants";
import { useTranslation } from 'react-i18next';

// Memoized contact info component
const ContactInfo = memo(() => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const contacts = [
    { icon: Phone, label: t('contact.info.phone'), value: CONTACT.whatsapp, note: t('contact.info.phoneNote') },
    { icon: Mail, label: t('contact.info.email'), value: CONTACT.email, note: t('contact.info.emailNote') },
    { icon: MapPin, label: t('contact.info.address'), value: CONTACT.location, note: t('contact.info.addressNote') },
  ];
  
  return (
  <ScrollReveal>
    <div className="space-y-8">
      <div>
        <h2 className="font-heading text-2xl font-bold text-white mb-6">
          {t('contact.info.title')}
        </h2>
        <div className="space-y-6">
          {contacts.map((c, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                  <c.icon className="w-5 h-5" />
                </div>
                <div className={`${isRTL ? 'text-right' : 'text-left'} flex-1`}>
                  <div className="text-sm font-semibold text-white/70 mb-1">
                    {c.label}
                  </div>
                  <div className="text-base font-bold text-white mb-1" dir="ltr">
                    {c.value}
                  </div>
                  <div className="text-sm text-white/60">
                    {c.note}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-8 border-t border-white/10">
        <h3 className="font-heading text-lg font-bold text-white mb-4">
          {t('contact.hours.title')}
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-white/70">{t('contact.hours.weekdays')}</span>
            <span className="font-semibold text-white">{t('contact.hours.weekdaysTime')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/70">{t('contact.hours.weekend')}</span>
            <span className="font-semibold text-white">{t('contact.hours.weekendTime')}</span>
          </div>
        </div>
      </div>
    </div>
  </ScrollReveal>
);
});

ContactInfo.displayName = 'ContactInfo';

import SEO from "../components/SEO";

function Contact() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [form, setForm] = useState({ name: "", phone: "", email: "", service: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState({});
  const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);
  
  const serviceOptions = [
    { value: "", label: t('contact.form.selectService'), disabled: true },
    { value: "digital-nomad", label: t('services.digitalNomad.title'), desc: t('services.digitalNomad.description') },
    { value: "non-lucrativa", label: t('services.nonLucrativa.title'), desc: t('services.nonLucrativa.description') },
    { value: "arraigo-sociolaboral", label: t('services.arraigoSociolaboral.title'), desc: t('services.arraigoSociolaboral.description') },
    { value: "arraigo-socioformativo", label: t('services.arraigoSocioformativo.title'), desc: t('services.arraigoSocioformativo.description') },
    { value: "arraigo-segunda", label: t('services.arraigoSegunda.title'), desc: t('services.arraigoSegunda.description') },
    { value: "regularizacion", label: t('services.regularizacion.title'), desc: t('services.regularizacion.description') },
    { value: "general", label: isRTL ? "استشارة عامة" : "General Consultation", desc: isRTL ? "استشارة شاملة حول خيارات الإقامة" : "Comprehensive consultation on residency options" },
  ];

  const validateEmail = useCallback((email) => {
    return VALIDATION.email.pattern.test(email);
  }, []);

  const validatePhone = useCallback((phone) => {
    if (!phone) return true;
    return VALIDATION.phone.pattern.test(phone);
  }, []);

  const validateForm = useCallback(() => {
    const newErrors = {};
    
    if (!form.name || form.name.trim().length < VALIDATION.name.minLength) {
      newErrors.name = t('contact.form.errors.nameShort');
    }
    
    if (!form.email || !validateEmail(form.email)) {
      newErrors.email = t('contact.form.errors.emailInvalid');
    }
    
    if (form.phone && !validatePhone(form.phone)) {
      newErrors.phone = t('contact.form.errors.phoneInvalid');
    }
    
    if (!form.message || form.message.trim().length < VALIDATION.message.minLength) {
      newErrors.message = t('contact.form.errors.messageShort');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form, validateEmail, validatePhone, t]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error(t('contact.form.toast.validation'));
      return;
    }
    
    setLoading(true);
    try {
      // Convert service value to label for submission
      const serviceLabel = form.service ? serviceOptions.find(opt => opt.value === form.service)?.label : "";
      const submissionData = { ...form, service: serviceLabel };
      
      await api.submissions.create(submissionData);
      setSent(true);
      toast.success(t('contact.form.toast.success'));
      setForm({ name: "", phone: "", email: "", service: "", message: "" });
      setErrors({});
      setTimeout(() => setSent(false), 5000);
    } catch (error) {
      toast.error(t('contact.form.toast.error'));
    }
    setLoading(false);
  }, [form, validateForm, serviceOptions, t]);

  const handleFieldChange = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);

  // Close dropdown when clicking outside
  const handleClickOutside = useCallback((e) => {
    if (serviceDropdownOpen && !e.target.closest('.service-dropdown')) {
      setServiceDropdownOpen(false);
    }
  }, [serviceDropdownOpen]);

  // Add event listener for click outside
  useEffect(() => {
    if (serviceDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [serviceDropdownOpen, handleClickOutside]);

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="bg-background">
      <SEO titleKey="seo.contact.title" descriptionKey="seo.contact.desc" />
      {/* Hero */}
      <section className="relative pt-32 pb-32 lg:pt-48 lg:pb-40 overflow-hidden bg-background h-screen flex items-center">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          {/* Solid color placeholder */}
          <div className="absolute inset-0 bg-[#0a1929]" />
          
          {/* Actual image */}
          <img
            src="/images/Professional_diverse_workers_202604220537.jpeg"
            alt="Contact CrossWorld"
            className="absolute inset-0 w-full h-full object-cover"
            loading="eager"
            decoding="async"
          />
          
          {/* Gradient overlay matching next section: 100% opacity for bottom 20%, fading to 50% at top */}
          <div className="absolute inset-0 bg-gradient-to-t from-background from-0% via-background via-20% to-background/50 to-100%" />
        </div>
        
        <div className="absolute left-[-10%] top-[20%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute right-[-10%] bottom-[-10%] w-[300px] h-[300px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-4xl text-center"
          >
            <motion.h1 
              className="font-heading text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white leading-[1.1] mb-8 drop-shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {t('contact.title')}
            </motion.h1>
            <motion.p 
              className="text-xl lg:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed font-light"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              {t('contact.subtitle')}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-24 lg:py-32 bg-gradient-to-b from-background via-card/50 to-card relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
            
            {/* Contact Info - Mobile First (shows above form on mobile) */}
            <div className="lg:col-span-2 lg:order-2">
              <ContactInfo />
            </div>

            {/* Form - Desktop First (shows after contact info on mobile) */}
            <div className="lg:col-span-3 lg:order-1">
              <ScrollReveal delay={0.2}>
                <div className="glass-card rounded-2xl border border-white/10 p-8 lg:p-10">
                  <h2 className="font-heading text-2xl font-bold text-white mb-2">
                    {t('contact.form.title')}
                  </h2>
                  <p className="text-white/70 mb-8">
                    {t('contact.form.subtitle')}
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="name" className="block text-sm font-semibold text-white mb-2">
                          {t('contact.form.name')} {t('contact.form.required')}
                        </label>
                        <input
                          id="name"
                          type="text"
                          value={form.name}
                          onChange={(e) => handleFieldChange('name', e.target.value)}
                          dir={isRTL ? "rtl" : "ltr"}
                          className={`w-full h-11 px-4 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm text-white text-sm ${isRTL ? 'text-right' : 'text-left'} placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent focus:shadow-[0_0_0_3px_rgba(232,122,16,0.08)] transition-all duration-200 ${
                            errors.name ? 'border-red-500' : 'border-white/20'
                          }`}
                        />
                        <AnimatePresence>
                          {errors.name && (
                            <motion.p 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="text-xs text-red-500 mt-2"
                            >
                              {errors.name}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>

                      <div>
                        <label htmlFor="phone" className="block text-sm font-semibold text-white mb-2">
                          {t('contact.form.phone')}
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => handleFieldChange('phone', e.target.value)}
                          dir={isRTL ? "rtl" : "ltr"}
                          className={`w-full h-11 px-4 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm text-white text-sm ${isRTL ? 'text-right' : 'text-left'} placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent focus:shadow-[0_0_0_3px_rgba(232,122,16,0.08)] transition-all duration-200 ${
                            errors.phone ? 'border-red-500' : 'border-white/20'
                          }`}
                        />
                        <AnimatePresence>
                          {errors.phone && (
                            <motion.p 
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="text-xs text-red-500 mt-2"
                            >
                              {errors.phone}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-white mb-2">
                        {t('contact.form.email')} {t('contact.form.required')}
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        dir={isRTL ? "rtl" : "ltr"}
                        className={`w-full h-11 px-4 py-2.5 rounded-lg border bg-card/50 backdrop-blur-sm text-white text-sm ${isRTL ? 'text-right' : 'text-left'} placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent focus:shadow-[0_0_0_3px_rgba(232,122,16,0.08)] transition-all duration-200 ${
                          errors.email ? 'border-red-500' : 'border-white/20'
                        }`}
                      />
                      <AnimatePresence>
                        {errors.email && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-xs text-red-500 mt-2"
                          >
                            {errors.email}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="relative service-dropdown">
                      <label htmlFor="service" className="block text-sm font-semibold text-white mb-2">
                        {t('contact.form.service')}
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setServiceDropdownOpen(!serviceDropdownOpen)}
                          className={`w-full px-4 py-3 rounded-lg border border-white/20 bg-card/50 backdrop-blur-sm text-white text-sm ${isRTL ? 'text-right' : 'text-left'} focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all flex items-center justify-between`}
                        >
                          <span className={form.service ? "text-white" : "text-white/60"}>
                            {form.service ? serviceOptions.find(opt => opt.value === form.service)?.label : t('contact.form.selectService')}
                          </span>
                          <motion.div
                            animate={{ rotate: serviceDropdownOpen ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="w-4 h-4 text-white/60" />
                          </motion.div>
                        </button>
                        
                        <AnimatePresence>
                          {serviceDropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -10, scale: 0.95 }}
                              transition={{ duration: 0.15, ease: "easeOut" }}
                              className="absolute top-full left-0 right-0 mt-2 bg-card/95 backdrop-blur-xl rounded-xl border border-white/20 shadow-2xl z-50 overflow-hidden"
                            >
                              <div className="max-h-64 overflow-y-auto">
                                {serviceOptions.map((option, index) => (
                                  <motion.button
                                    key={option.value}
                                    type="button"
                                    disabled={option.disabled}
                                    onClick={() => {
                                      if (!option.disabled) {
                                        handleFieldChange('service', option.value);
                                        setServiceDropdownOpen(false);
                                      }
                                    }}
                                    className={`w-full px-4 py-3 ${isRTL ? 'text-right' : 'text-left'} transition-all ${
                                      option.disabled 
                                        ? "text-white/40 cursor-not-allowed" 
                                        : form.service === option.value
                                          ? "bg-accent/20 text-accent"
                                          : "text-white hover:bg-white/5 hover:text-accent"
                                    }`}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.02, duration: 0.2 }}
                                  >
                                    <div className={`flex flex-col ${isRTL ? 'items-end' : 'items-start'}`}>
                                      <span className="text-sm font-semibold">{option.label}</span>
                                      {option.desc && !option.disabled && (
                                        <span className="text-xs text-white/60 mt-1">{option.desc}</span>
                                      )}
                                    </div>
                                  </motion.button>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-semibold text-white mb-2">
                        {t('contact.form.message')} {t('contact.form.required')}
                      </label>
                      <textarea
                        id="message"
                        value={form.message}
                        onChange={(e) => handleFieldChange('message', e.target.value)}
                        rows={5}
                        dir={isRTL ? "rtl" : "ltr"}
                        className={`w-full px-4 py-3 rounded-lg border bg-card/50 backdrop-blur-sm text-white text-sm ${isRTL ? 'text-right' : 'text-left'} placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent focus:shadow-[0_0_0_3px_rgba(232,122,16,0.08)] transition-all duration-200 resize-none ${
                          errors.message ? 'border-red-500' : 'border-white/20'
                        }`}
                      />
                      <AnimatePresence>
                        {errors.message && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-xs text-red-500 mt-2"
                          >
                            {errors.message}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || sent}
                      className={`w-full flex items-center justify-center gap-2 py-4 font-semibold tracking-wide rounded-lg text-base transition-all duration-200 ease-out ${
                        sent 
                          ? 'bg-green-500 text-white' 
                          : 'bg-accent text-white hover:bg-accent/90 hover:shadow-md hover:-translate-y-px active:translate-y-0 active:scale-[0.98]'
                      } disabled:opacity-70 disabled:cursor-not-allowed`}
                    >
                      {loading ? (
                        <><Loader2 className="w-5 h-5 animate-spin will-change-transform" /> {t('contact.form.sending')}</>
                      ) : sent ? (
                        <><CheckCircle className="w-5 h-5" /> {t('contact.form.sent')}</>
                      ) : (
                        <><Send className="w-5 h-5" /> {t('contact.form.submit')}</>
                      )}
                    </button>
                  </form>
                </div>
              </ScrollReveal>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(Contact);
