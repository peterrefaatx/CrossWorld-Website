import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/api/apiClient";
import ScrollReveal from "../components/ui/ScrollReveal";
import { Phone, Mail, MapPin, Send, Loader2, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { CONTACT, VALIDATION } from "@/config/constants";

const contacts = [
  { icon: Phone, label: "واتساب مباشر", value: CONTACT.whatsapp, note: CONTACT.workingHours, color: "from-green-400 to-green-600" },
  { icon: Mail, label: "البريد الإلكتروني", value: CONTACT.email, note: `الرد خلال ${CONTACT.responseTime}`, color: "from-blue-400 to-blue-600" },
  { icon: MapPin, label: "المقر الرئيسي", value: CONTACT.location, note: "الاجتماعات تتم بالتنسيق المسبق", color: "from-accent to-accent/80" },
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
    if (!phone) return true; // Optional field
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
      toast.success("رسالتك في أيدٍ أمينة، سنتواصل معك قريباً");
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

  const InputField = ({ label, id, children, error }) => (
    <div className="relative">
      <label htmlFor={id} className="text-sm font-bold text-primary mb-2 block tracking-wide">
        {label}
      </label>
      <div className="relative group">
        {children}
        {/* Glow behind input */}
        <div className="absolute inset-0 bg-accent/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 -z-10" />
      </div>
      <AnimatePresence>
        {error && (
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, shrink: true }}
            className="text-xs text-red-500 mt-2 font-semibold flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div dir="rtl" className="bg-background min-h-screen">
      {/* Contact Hero */}
      <section className="relative pt-40 pb-20 lg:pt-56 lg:pb-32 overflow-hidden bg-primary rounded-b-[3rem] lg:rounded-b-[5rem] z-10 shadow-2xl">
        <div className="absolute inset-0 bg-[url('/grid-pattern-light.svg')] bg-[length:32px_32px] opacity-10" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/30 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/4" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 mb-6 backdrop-blur-sm shadow-xl">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
              </span>
              <span className="text-xs font-bold text-white tracking-widest">تواصل مباشر</span>
            </span>
            <h1 className="font-changa text-5xl lg:text-7xl font-extrabold text-white mb-6 drop-shadow-md">
              نبدأ الرحلة <span className="text-accent underline decoration-white/20 underline-offset-8">معاً</span>
            </h1>
            <p className="text-lg text-white/70 max-w-2xl mx-auto leading-relaxed">
              خبراء القانون الإسباني في انتظارك لتوجيهك للطريق الأمثل للإقامة في مدريد أو أي مدينة إسبانية.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-20 lg:py-24 -mt-16 lg:-mt-24 relative z-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-12 lg:gap-16">
            
            {/* Contact Details Column */}
            <ScrollReveal>
              <div className="space-y-6">
                {contacts.map((c, i) => (
                  <div key={i} className="group relative bg-white/80 backdrop-blur-xl rounded-3xl border border-border/60 p-8 shadow-xl shadow-black/5 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-5 rounded-full blur-2xl -z-10 group-hover:opacity-20 transition-opacity duration-500" />
                    
                    <div className="flex gap-6 items-start">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${c.color} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-500 text-white`}>
                        <c.icon className="w-6 h-6 drop-shadow-md" />
                      </div>
                      <div className="pt-1">
                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                          {c.label}
                        </div>
                        <div className="text-lg font-changa font-bold text-primary mb-1" dir={c.label !== "المقر الرئيسي" ? "ltr" : "rtl"}>
                          {c.value}
                        </div>
                        <div className="text-sm font-medium text-accent mt-2 flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                          <Clock className="w-4 h-4" />
                          {c.note}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Banner */}
                <div className="bg-gradient-to-r from-accent to-accent/90 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl shadow-accent/20">
                  <div className="absolute top-0 right-0 w-full h-full bg-[url('/grid-pattern-light.svg')] opacity-10 pointer-events-none" />
                  <h4 className="font-changa text-xl font-bold mb-2 relative z-10 flex items-center gap-2">
                    <span className="text-2xl">⚡</span> عرض حصري وحصري فقط
                  </h4>
                  <p className="text-white/90 text-sm leading-relaxed relative z-10 font-medium pb-2 border-b border-white/20 mb-4">
                    لأول 10 عملاء هذا الشهر: تقييم مجاني شامل لملفك قبل بدء الإجراءات.
                  </p>
                  <p className="text-xs font-bold text-white outline-none relative z-10 tracking-wider">
                    احجز موعدك الآن قبل نفاذ العدد المقدر.
                  </p>
                </div>
              </div>
            </ScrollReveal>

            {/* Form Column */}
            <ScrollReveal delay={0.2}>
              <div className="bg-white rounded-[3rem] border border-border p-8 lg:p-12 shadow-[0_20px_60px_rgb(0,0,0,0.05)] relative overflow-hidden h-full">
                <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -z-10" />
                
                <div className="mb-10 text-center lg:text-right">
                  <h3 className="font-changa text-3xl font-extrabold text-primary mb-3">نموذج الاستشارة</h3>
                  <p className="text-muted-foreground text-sm font-medium">املأ البيانات أدناه، وسيتواصل معك مستشار قانوني في أقرب وقت بمكالمة هاتفية أو رسالة.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputField label="الاسم الكامل" id="name" error={errors.name}>
                      <input
                        id="name"
                        type="text"
                        value={form.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        className={`w-full px-5 py-4 rounded-2xl border-2 text-sm bg-white focus:border-accent shadow-sm focus:shadow-md transition-all outline-none ${
                          errors.name ? 'border-red-500' : 'border-border'
                        }`}
                        placeholder="محمد عبدالله"
                      />
                    </InputField>

                    <InputField label="رقم الهاتف (واتساب)" id="phone" error={errors.phone}>
                      <input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        className={`w-full px-5 py-4 rounded-2xl border-2 text-sm bg-white focus:border-accent shadow-sm focus:shadow-md transition-all outline-none text-left tracking-wider ${
                          errors.phone ? 'border-red-500' : 'border-border'
                        }`}
                        dir="ltr"
                        placeholder="+34 600..."
                      />
                    </InputField>
                  </div>

                  <InputField label="البريد الإلكتروني" id="email" error={errors.email}>
                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      className={`w-full px-5 py-4 rounded-2xl border-2 text-sm bg-white focus:border-accent shadow-sm focus:shadow-md transition-all outline-none text-left tracking-wide ${
                        errors.email ? 'border-red-500' : 'border-border'
                      }`}
                      dir="ltr"
                      placeholder="info@example.com"
                    />
                  </InputField>

                  <InputField label="نوع الخدمة أو الاستفسار" id="service" error={null}>
                    <div className="relative">
                      <select
                        id="service"
                        value={form.service}
                        onChange={(e) => handleFieldChange('service', e.target.value)}
                        className="w-full px-5 py-4 rounded-2xl border-2 border-border text-sm bg-white focus:border-accent shadow-sm focus:shadow-md transition-all outline-none appearance-none font-medium text-primary cursor-pointer"
                      >
                        <option value="">-- اضغط لاختيار الخدمة المطلوبة --</option>
                        <option>تأشيرة الرحل الرقميين (Digital Nomad)</option>
                        <option>إقامة Arraigo (الاجتماعي / العمالي)</option>
                        <option>التأشيرة غير الربحية (Non-Lucrative)</option>
                        <option>أخرى / استشارة قانونية عامة</option>
                      </select>
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 text-primary opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                  </InputField>

                  <InputField label="الرجاء توضيح طلبك" id="message" error={errors.message}>
                    <textarea
                      id="message"
                      value={form.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      rows={5}
                      className={`w-full px-5 py-4 rounded-2xl border-2 text-sm bg-white focus:border-accent shadow-sm focus:shadow-md transition-all outline-none resize-none leading-relaxed ${
                        errors.message ? 'border-red-500' : 'border-border'
                      }`}
                      placeholder="اكتب هنا كافة التفاصيل والأسئلة لكي نتمكن من دراسة حالتك بدقة قبل التواصل معك..."
                    />
                  </InputField>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading || sent}
                      className={`relative w-full overflow-hidden flex items-center justify-center gap-3 py-5 font-bold rounded-2xl text-lg transition-all duration-300 disabled:opacity-80 disabled:cursor-not-allowed ${
                        sent 
                          ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' 
                          : 'bg-primary text-white shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 group'
                      }`}
                    >
                      {/* Button Hover Glow */}
                      {!sent && !loading && (
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                      )}

                      <span className="relative z-10 flex items-center gap-2">
                        {loading ? (
                          <><Loader2 className="w-5 h-5 animate-spin" /> جاري التشفير والإرسال...</>
                        ) : sent ? (
                          <><CheckCircle className="w-5 h-5" /> لقد استلمنا طلبك بنجاح</>
                        ) : (
                          <><Send className="w-5 h-5" /> أرسل طلب الاستشارة</>
                        )}
                      </span>
                    </button>
                    <p className="text-center text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1.5 font-medium">
                      <Shield className="w-3.5 h-3.5 text-green-500" />
                      بياناتك مشفرة ومحمية بالكامل
                    </p>
                  </div>
                </form>
              </div>
            </ScrollReveal>

          </div>
        </div>
      </section>
    </div>
  );
}

const Shield = (props) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
  </svg>
)