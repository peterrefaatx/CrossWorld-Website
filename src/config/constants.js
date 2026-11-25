// API Configuration
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Contact Information
export const CONTACT = {
  whatsapp: '+34624783598',
  email: 'info@crossworldspain.com',
  location: 'Madrid, España',
  address: 'Av. de los Pirineos, 9, 28703 San Sebastián de los Reyes, Madrid, Spain',
  googleMapsUrl: 'https://maps.google.com/?q=Av.+de+los+Pirineos,+9,+28703+San+Sebasti%C3%A1n+de+los+Reyes,+Madrid,+Spain',
  workingHours: 'من 10 صباحاً حتى 7 مساءً (توقيت مدريد)',
  workingHoursEn: 'Mon - Fri: 10:00 AM - 7:00 PM (Madrid Time)',
  responseTime: '24 ساعة في أيام العمل'
};

// WhatsApp Messages
export const WHATSAPP_MESSAGES = {
  default: 'مرحباً، أود الاستفسار عن خدماتكم في إسبانيا',
  defaultEn: 'Hello, I would like to inquire about your Spanish residency and legal services.',
  digitalNomad: 'مرحباً، أعمل عن بُعد / فريلانسر بدخل يتجاوز 2850€ شهرياً، وأود فحص أهليتي لإقامة الرحل الرقميين في إسبانيا (UGE 3 سنوات).',
  digitalNomadEn: 'Hello, I am a remote worker/contractor earning over €2,850/mo and would like to check my eligibility for Spain’s 3-Year Digital Nomad Residency (UGE).',
  digitalNomadGulf: 'مرحباً كروس وورلد، أنا مقيم في الخليج (السعودية / الإمارات / قطر / الكويت) وأعمل عن بُعد / فريلانسر بدخل مؤهل. أود استشارة حول مسار إقامة الـ 3 سنوات للرحل الرقميين عبر UGE مدريد.',
  digitalNomadGulfEn: 'Hello CrossWorld, I am an expat/freelancer in the GCC (Saudi / UAE / Qatar / Kuwait) with qualifying remote income. I would like a consultation on the 3-Year Digital Nomad route via UGE Madrid.',
  digitalNomadEgypt: 'مرحباً كروس وورلد، أنا فريلانسر / مهندس برمجيات من مصر بعقود أجنبية ودخل يتجاوز 2850€ شهرياً. أود فحص متطلبات إقامة الرحل الرقميين وتجهيز ملف الـ 3 سنوات.',
  digitalNomadEgyptEn: 'Hello CrossWorld, I am a senior tech freelancer/contractor in Egypt with foreign clients earning qualifying income. I would like to assess my eligibility for the 3-Year Spain Digital Nomad permit.',
  nonLucrativa: 'مرحباً، أود الاستفسار عن تأشيرة الإقامة غير الربحية في إسبانيا (توفر مدخرات بنكية أو دخل سلبي)',
  nonLucrativaEn: 'Hello, I would like to inquire about Spain’s Non-Lucrative Visa (sufficient savings/passive income).',
  arraigo: 'مرحباً، أود الاستفسار عن إقامة Arraigo Sociolaboral والتسوية في إسبانيا',
  regularization: 'مرحباً، أود الاستفسار عن التسوية الاستثنائية 2026',
  schengenVisa: 'مرحباً، أود الاستفسار عن خدمة تجهيز ملف تأشيرة شنغن من مصر',
  schengenVisaEn: 'Hello, I would like to inquire about the Schengen visa application preparation service from Egypt.',
  formacionProfesional: 'مرحباً، أود الاستفسار عن شروط وتكاليف دراسة التكوين المهني (FP) في إسبانيا للمستوى الدراسي [تحديد مؤهلي]',
  formacionProfesionalEn: 'Hello, I would like to inquire about Vocational Training (FP) programs and admission requirements in Spain.'
};

// Social Links
export const SOCIAL_LINKS = {
  whatsapp: `https://wa.me/${CONTACT.whatsapp.replace(/\s/g, '')}`,
  email: `mailto:${CONTACT.email}`
};

// Services
export const SERVICES = [
  {
    id: 'digital-nomad',
    name: 'إقامة الرحل الرقميين',
    path: '/nomadas-digitales/',
    description: 'للعاملين عن بُعد والمستقلين'
  },
  {
    id: 'non-lucrativa',
    name: 'تأشيرة الإقامة غير الربحية',
    path: '/non-lucrativa/',
    description: 'للمتقاعدين وأصحاب الدخل السلبي'
  },
  {
    id: 'arraigo',
    name: 'إقامة Arraigo Sociolaboral',
    path: '/arraigo-sociolaboral/',
    description: 'للمقيمين في إسبانيا لمدة سنتين'
  },
  {
    id: 'regularization',
    name: 'التسوية الاستثنائية',
    path: '/regularizacion-excepcional/',
    description: 'برنامج التسوية الحكومي'
  },
  {
    id: 'schengen-visa',
    name: 'تجهيز ملف تأشيرة شنغن',
    path: '/schengen-visa-egypt/',
    description: 'تجهيز ملف شنغن احترافي من مصر'
  },
  {
    id: 'formacion-profesional',
    name: 'التكوين المهني في إسبانيا',
    path: '/formacion-profesional/',
    description: 'دراسة التكوين المهني الحكومي والخاص'
  }
];

// Stats
export const STATS = {
  clientsServed: '200+',
  yearsExperience: '3',
  successRate: '95%',
  location: 'Madrid'
};

// Form Validation
export const VALIDATION = {
  name: {
    minLength: 2,
    maxLength: 100,
    pattern: /^[\u0600-\u06FFa-zA-Z\s]+$/
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  phone: {
    pattern: /^\+?[0-9\s-]{8,}$/
  },
  message: {
    minLength: 10,
    maxLength: 2000
  }
};
