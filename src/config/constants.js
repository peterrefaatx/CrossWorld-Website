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

// WhatsApp Messages (Professional bilingual AR / EN per service context)
export const WHATSAPP_MESSAGES = {
  default: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن خدمات الإقامة والتأشيرات في إسبانيا.',
  defaultEn: 'Hello CrossWorld team, I would like to inquire about your Spanish residency and visa services.',
  digitalNomad: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إقامة العمل عن بُعد (الرحل الرقميون) في إسبانيا.',
  digitalNomadEn: 'Hello CrossWorld team, I would like to inquire about Spain’s Digital Nomad residency program.',
  digitalNomadGulf: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إقامة العمل عن بُعد (الرحل الرقميون) في إسبانيا.',
  digitalNomadGulfEn: 'Hello CrossWorld team, I would like to inquire about Spain’s Digital Nomad residency program.',
  digitalNomadEgypt: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إقامة العمل عن بُعد (الرحل الرقميون) في إسبانيا.',
  digitalNomadEgyptEn: 'Hello CrossWorld team, I would like to inquire about Spain’s Digital Nomad residency program.',
  nonLucrativa: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن شروط وإجراءات الإقامة غير الربحية في إسبانيا.',
  nonLucrativaEn: 'Hello CrossWorld team, I would like to inquire about Spain’s Non-Lucrative residency requirements.',
  studySpain: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن الدراسة الجامعية وتأشيرة الطالب في إسبانيا.',
  studySpainEn: 'Hello CrossWorld team, I would like to inquire about university admissions and student visas in Spain.',
  formacionProfesional: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن برامج التكوين المهني (FP) وإجراءات القبول في إسبانيا.',
  formacionProfesionalEn: 'Hello CrossWorld team, I would like to inquire about Vocational Training (FP) programs and admissions in Spain.',
  schengenVisa: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن خدمة تجهيز ملف تأشيرة شنغن من مصر.',
  schengenVisaEn: 'Hello CrossWorld team, I would like to inquire about Schengen visa file preparation from Egypt.',
  translationLegalization: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن خدمة الترجمة المحلفة وتصديق المستندات في إسبانيا.',
  translationLegalizationEn: 'Hello CrossWorld team, I would like to inquire about sworn translation and document legalization in Spain.',
  arraigoSociolaboral: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إقامة العمل وتسوية الوضع (Arraigo Sociolaboral) في إسبانيا.',
  arraigoSociolaboralEn: 'Hello CrossWorld team, I would like to inquire about Arraigo Sociolaboral residency in Spain.',
  arraigoSocioformativo: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إقامة التكوين المهني (Arraigo Socioformativo) في إسبانيا.',
  arraigoSocioformativoEn: 'Hello CrossWorld team, I would like to inquire about Arraigo Socioformativo residency in Spain.',
  arraigoSegunda: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إقامة استعادة الوضع (الفرصة الثانية) في إسبانيا.',
  arraigoSegundaEn: 'Hello CrossWorld team, I would like to inquire about Arraigo Segunda Oportunidad residency in Spain.',
  arraigo: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إجراءات الإقامة وتسوية الوضع القانوني في إسبانيا.',
  regularization: 'مرحباً فريق CrossWorld، أرغب في الاستفسار عن إجراءات الإقامة وتسوية الوضع القانوني في إسبانيا.'
};

/**
 * Build localized WhatsApp CTA URL for a given message key in WHATSAPP_MESSAGES.
 */
export function getWhatsAppUrl(key = 'default', isRTL = true) {
  const localizedKey = isRTL ? key : `${key}En`;
  const text = WHATSAPP_MESSAGES[localizedKey] || WHATSAPP_MESSAGES[key] || (isRTL ? WHATSAPP_MESSAGES.default : WHATSAPP_MESSAGES.defaultEn);
  return `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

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
