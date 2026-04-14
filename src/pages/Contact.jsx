import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/api/apiClient";
import ScrollReveal from "../components/ui/ScrollReveal";
import { Phone, Mail, MapPin, Send, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { CONTACT, VALIDATION } from "@/config/constants";

const contacts = [
  { icon: Phone, label: "هاتف", value: CONTACT.whatsapp, note: CONTACT.workingHours },
  { icon: Mail, label: "بريد إلكتروني", value: CONTACT.email, note: `نرد خلال ${CONTACT.responseTime}` },
  { icon: MapPin, label: "العنوان", value: CONTACT.location, note: "الاجتماعات بالتنسيق المسبق" },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", service: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState({});

  const validateEmail = (email) => {
    return VALIDATION.email.pattern.test(email);
  };

  const validatePhone = (phone) => {
    if (!phone) return true;
    return VALIDATION.phone.pattern.test(phone);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.name || form.name.trim().length < VALIDATION.name.minLength) {
      newErrors.name = `يرجى إدخال ${VALIDATION.name.minLength} أحرف على الأقل`;
    }
    
    if (!form.email || !validateEmail(form.email)) {
      newErrors.email = 'صيغة البريد الإلكتروني غير صحيحة';
    }
    
    if (form.phone && !validatePhone(form.phone)) {
      newErrors.phone = 'رقم الهاتف غير صحيح';
    }
    
    if (!form.message || form.message.trim().length < VALIDATION.message.minLength) {
      newErrors.message = `التفاصيل قصيرة جداً، نرجو التوضيح أكثر`;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("يرجى مراجعة الحقول المطلوبة");
      return;
    }
    
    setLoading(true);
    try {
      await api.submissions.create(form);
      setSent(true);
      toast.success("تم إرسال رسالتك بنجاح");
      setForm({ name: "", phone: "", email: "", service: "", message: "" });
      setErrors({});
      setTimeout(() => setSent(false), 5000);
    } catch (error) {
      toast.error("عذراً، حدث خطأ. يرجى المحاولة لاحقاً");
    }
    setLoading(false);
  };

  const handleFieldChange = (field, value) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  return (
    <div dir="rtl" className="bg-white min-h-screen">
      {/* Hero */}
      <section className="pt-40 pb-20 lg:pt-48 lg:pb-24 bg-secondary/20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent text-sm font-semibold rounded-full mb-6">
              تواصل معنا
            </span>
            <h1 className="font-changa text-5xl lg:text-6xl font-bold text-primary mb-6">
              استشارة قانونية متخصصة
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              نقدم لك تقييماً شاملاً لحالتك ونحدد أفضل مسار قانوني للحصول على الإقامة في إسبانيا
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
            
            {/* Contact Info */}
            <div className="lg:col-span-2">
              <ScrollReveal>
                <div className="space-y-8">
                  <div>
                    <h2 className="font-changa text-2xl font-bold text-primary mb-6">
                      معلومات التواصل
                    </h2>
                    <div className="space-y-6">
                      {contacts.map((c, i) => (
                        <div key={i} className="flex gap-4">
                          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                            <c.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-muted-foreground mb-1">
                              {c.label}
                            </div>
                            <div className="text-base font-bold text-primary mb-1" dir={c.label !== "العنوان" ? "ltr" : "rtl"}>
                              {c.value}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {c.note}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-8 border-t border-border">
                    <h3 className="font-changa text-lg font-bold text-primary mb-4">
                      ساعات العمل
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">الأحد - الخميس</span>
                        <span className="font-semibold text-primary">9:00 - 18:00</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">الجمعة - السبت</span>
                        <span className="font-semibold text-primary">مغلق</span>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Form */}
            <div className="lg:col-span-3">
              <ScrollReveal delay={0.2}>
                <div className="bg-white rounded-xl border border-border p-8 lg:p-10">
                  <h2 className="font-changa text-2xl font-bold text-primary mb-2">
                    احجز استشارتك المجانية
                  </h2>
                  <p className="text-muted-foreground mb-8">
                    املأ النموذج وسنتواصل معك خلال 24 ساعة
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="name" className="block text-sm font-semibold text-primary mb-2">
                          الاسم الكامل *
                        </label>
                        <input
                          id="name"
                          type="text"
                          value={form.name}
                          onChange={(e) => handleFieldChange('name', e.target.value)}
                          className={`w-full px-4 py-3 rounded-lg border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all ${
                            errors.name ? 'border-red-500' : 'border-border'
                          }`}
                          placeholder="محمد عبدالله"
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
                        <label htmlFor="phone" className="block text-sm font-semibold text-primary mb-2">
                          رقم الهاتف
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => handleFieldChange('phone', e.target.value)}
                          className={`w-full px-4 py-3 rounded-lg border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all ${
                            errors.phone ? 'border-red-500' : 'border-border'
                          }`}
                          dir="ltr"
                          placeholder="+34 600 000 000"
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
                      <label htmlFor="email" className="block text-sm font-semibold text-primary mb-2">
                        البريد الإلكتروني *
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all ${
                          errors.email ? 'border-red-500' : 'border-border'
                        }`}
                        dir="ltr"
                        placeholder="info@example.com"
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

                    <div>
                      <label htmlFor="service" className="block text-sm font-semibold text-primary mb-2">
                        نوع الخدمة
                      </label>
                      <select
                        id="service"
                        value={form.service}
                        onChange={(e) => handleFieldChange('service', e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
                      >
                        <option value="">اختر الخدمة</option>
                        <option>تأشيرة الرحل الرقميين</option>
                        <option>إقامة Arraigo Sociolaboral</option>
                        <option>التأشيرة غير الربحية</option>
                        <option>التسوية الاستثنائية</option>
                        <option>استشارة عامة</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-semibold text-primary mb-2">
                        تفاصيل الاستفسار *
                      </label>
                      <textarea
                        id="message"
                        value={form.message}
                        onChange={(e) => handleFieldChange('message', e.target.value)}
                        rows={5}
                        className={`w-full px-4 py-3 rounded-lg border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all resize-none ${
                          errors.message ? 'border-red-500' : 'border-border'
                        }`}
                        placeholder="اكتب تفاصيل استفسارك هنا..."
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
                      className={`w-full flex items-center justify-center gap-2 py-4 font-semibold rounded-lg text-base transition-all ${
                        sent 
                          ? 'bg-green-500 text-white' 
                          : 'bg-accent text-white hover:bg-accent/90 hover:shadow-lg'
                      } disabled:opacity-70 disabled:cursor-not-allowed`}
                    >
                      {loading ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> جاري الإرسال...</>
                      ) : sent ? (
                        <><CheckCircle className="w-5 h-5" /> تم الإرسال بنجاح</>
                      ) : (
                        <><Send className="w-5 h-5" /> إرسال الطلب</>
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
