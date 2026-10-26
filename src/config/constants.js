// API Configuration
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Contact Information
export const CONTACT = {
  whatsapp: '+34624783598',
  email: 'info@crossworldspain.com',
  location: 'Madrid, España',
  address: 'Av. de los Pirineos, 9, 28703 San Sebastián de los Reyes, Madrid, Spain',
  googleMapsUrl: 'https://maps.google.com/?q=Av.+de+los+Pirineos,+9,+28703+San+Sebasti%C3%A1n+de+los+Reyes,+Madrid,+Spain',
  workingHours: 'من 9 صباحاً حتى 6 مساءً (توقيت مدريد)',
  workingHoursEn: 'Mon - Fri: 9:00 AM - 6:00 PM (Madrid Time)',
  responseTime: '24 ساعة في أيام العمل'
};

// WhatsApp Messages
export const WHATSAPP_MESSAGES = {
  default: 'مرحباً، أود الاستفسار عن خدماتكم',
  digitalNomad: 'مرحباً، أود الاستفسار عن إقامة الرحل الرقميين',
  nonLucrativa: 'مرحباً، أود الاستفسار عن تأشيرة الإقامة غير الربحية',
  arraigo: 'مرحباً، أود الاستفسار عن إقامة Arraigo Sociolaboral',
  regularization: 'مرحباً، أود الاستفسار عن التسوية الاستثنائية',
  schengenVisa: 'مرحباً، أود الاستفسار عن خدمة تجهيز ملف تأشيرة شنغن من مصر',
  formacionProfesional: 'مرحباً، أود الاستفسار عن دراسة التكوين المهني (Formación Profesional) في إسبانيا',
  translationLegalization: 'مرحباً، أود الاستفسار عن خدمة الترجمة المحلفة وتوثيق المستندات في إسبانيا'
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
    path: '/nomadas-digitales',
    description: 'للعاملين عن بُعد والمستقلين'
  },
  {
    id: 'non-lucrativa',
    name: 'تأشيرة الإقامة غير الربحية',
    path: '/non-lucrativa',
    description: 'للمتقاعدين وأصحاب الدخل السلبي'
  },
  {
    id: 'arraigo',
    name: 'إقامة Arraigo Sociolaboral',
    path: '/arraigo-sociolaboral',
    description: 'للمقيمين في إسبانيا لمدة سنتين'
  },
  {
    id: 'regularization',
    name: 'التسوية الاستثنائية',
    path: '/regularizacion-excepcional',
    description: 'برنامج التسوية الحكومي'
  },
  {
    id: 'schengen-visa',
    name: 'تجهيز ملف تأشيرة شنغن',
    path: '/schengen-visa-egypt',
    description: 'تجهيز ملف شنغن احترافي من مصر'
  },
  {
    id: 'formacion-profesional',
    name: 'التكوين المهني في إسبانيا',
    path: '/formacion-profesional',
    description: 'دراسة التكوين المهني الحكومي والخاص'
  },
  {
    id: 'traduccion-legalizacion',
    name: 'الترجمة المحلفة وتوثيق المستندات',
    path: '/traduccion-jurada-legalizacion',
    description: 'ترجمة معتمدة وتصديق الخارجية والسفارات من الباب للباب'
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
