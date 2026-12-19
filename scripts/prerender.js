import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { articles } from '../src/data/articles.js';
import { articleSeoMeta } from '../src/data/articleSeoData.js';
import { detectArticleCluster } from '../src/data/articleClusters.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://www.crossworldspain.com';
const DIST_DIR = path.resolve(__dirname, '../dist');
const TEMPLATE_PATH = path.resolve(DIST_DIR, 'index.html');

const arLocales = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/i18n/locales/ar.json'), 'utf8'));
const enLocales = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/i18n/locales/en.json'), 'utf8'));

/**
 * Sanitizes Arabic strings with embedded Latin letters/words (e.g. CrossWorld, UGE, SMI, FP)
 * by applying Unicode Bidirectional markers (RLM: \u200F) to prevent punctuation & sentence inversion
 * in social media and chat previews (WhatsApp, Messenger, Telegram, Twitter, etc.).
 */
export function sanitizeArabicBidi(text) {
  if (!text) return '';
  let str = String(text).trim();
  // 1. Isolate neutral punctuation following Latin letters: e.g. "CrossWorld: " -> "CrossWorld\u200F: "
  str = str.replace(/([A-Za-z0-9])\s*([:\-–—|؛،,])\s*/g, '$1\u200F $2 ');
  // 2. Isolate parentheses wrapping Latin words: e.g. "(UGE)" -> "\u200F(UGE)\u200F"
  str = str.replace(/\(([^()\u0600-\u06FF]*[A-Za-z][^()\u0600-\u06FF]*)\)/g, '\u200F($1)\u200F');
  // 3. Ensure string starts with Unicode Right-to-Left Mark (RLM)
  if (!str.startsWith('\u200F')) {
    str = '\u200F' + str;
  }
  // 4. Ensure string ends with Unicode Right-to-Left Mark (RLM)
  if (!str.endsWith('\u200F')) {
    str = str + '\u200F';
  }
  return str.replace(/\u200F+/g, '\u200F').replace(/\s+/g, ' ').trim();
}

/**
 * Optimizes meta description lengths between 120 and 155 characters for Ahrefs / Google SERPs.
 */
export function optimizeMetaDescription(desc, max = 155, min = 120, lang = 'ar') {
  if (!desc) return '';
  let clean = desc.replace(/\u200F/g, '').replace(/\s+/g, ' ').trim();
  let result = clean;
  if (clean.length > max) {
    const searchSlice = clean.slice(0, max);
    const lastSentenceEnd = Math.max(
      searchSlice.lastIndexOf('. '),
      searchSlice.lastIndexOf('.\n'),
      searchSlice.lastIndexOf('? '),
      searchSlice.lastIndexOf('! ')
    );
    if (lastSentenceEnd >= min) {
      result = searchSlice.slice(0, lastSentenceEnd + 1).trim();
    } else {
      const lastClauseEnd = Math.max(
        searchSlice.lastIndexOf('، '),
        searchSlice.lastIndexOf(', '),
        searchSlice.lastIndexOf('; '),
        searchSlice.lastIndexOf(' - ')
      );
      if (lastClauseEnd >= min) {
        const cut = searchSlice.slice(0, lastClauseEnd).trim();
        result = cut.endsWith('.') ? cut : cut + '.';
      } else {
        const lastSpace = searchSlice.lastIndexOf(' ');
        if (lastSpace >= min) {
          let cut = searchSlice.slice(0, lastSpace).trim();
          cut = cut.replace(/[\s,،;:\-–—\.]+$/, '');
          result = cut + '.';
        } else {
          result = searchSlice.slice(0, max - 1).trim() + '.';
        }
      }
    }
  }
  const isAr = lang === 'ar' || /[\u0600-\u06FF]/.test(result);
  return isAr ? sanitizeArabicBidi(result) : result;
}

/**
 * Formats browser titles strictly to "Page Title | CrossWorld" (Arabic) or "CrossWorld | Page Title" (English) <= 60 chars.
 */
export function optimizeMetaTitle(rawTitle, max = 60, lang = 'ar') {
  if (!rawTitle) return 'CrossWorld';
  let clean = rawTitle
    .replace(/^CrossWorld\s*[\|\-–—:]\s*/i, '')
    .replace(/\s*[\|\-–—:]\s*CrossWorld$/i, '')
    .replace(/\u200F/g, '')
    .trim();

  if (!clean || clean.toLowerCase() === 'crossworld') {
    return 'CrossWorld';
  }

  const isAr = lang === 'ar' || /[\u0600-\u06FF]/.test(clean);

  let shortened = clean
    .replace(/^(The\s+)?Comprehensive\s+Guide\s+to\s+/i, '')
    .replace(/^(The\s+)?Definitive\s+Guide\s+to\s+/i, '')
    .replace(/^Complete\s+Guide\s+to\s+/i, '')
    .replace(/^Guide\s+to\s+/i, '')
    .replace(/^الدليل الشامل لـ\s*/i, '')
    .replace(/^الدليل الشامل:\s*/i, '')
    .replace(/^دليل\s+/i, '')
    .trim();

  const maxCoreLen = max - 14;
  let core = clean;
  if (`${clean} | CrossWorld`.length > max) {
    if (`${shortened} | CrossWorld`.length <= max) {
      core = shortened;
    } else {
      const separators = [':', '?', '؟', ' - ', ' | '];
      let found = false;
      for (const sep of separators) {
        if (shortened.includes(sep)) {
          const firstPart = shortened.split(sep)[0].trim();
          if (firstPart && firstPart.length <= maxCoreLen && firstPart.length >= 20) {
            core = firstPart;
            found = true;
            break;
          }
        }
      }
      if (!found) {
        const slice = shortened.slice(0, maxCoreLen);
        const lastSpace = slice.lastIndexOf(' ');
        const trimmed = lastSpace > 20 ? slice.slice(0, lastSpace) : slice;
        core = trimmed.replace(/[\s,،;:\-–—\.]+$/, '').trim();
      }
    }
  }

  if (isAr) {
    return sanitizeArabicBidi(`${core} | CrossWorld`);
  }
  return `${core} | CrossWorld`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatIsoDate(val, fallback = '2026-04-20') {
  if (!val) return fallback;
  const d = val instanceof Date ? val : new Date(val);
  return Number.isNaN(d.getTime()) ? fallback : d.toISOString().split('T')[0];
}

const EN_HOME_OFFER_CATALOG_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: 'Immigration and Residency Services',
  provider: {
    '@type': 'Organization',
    name: 'CrossWorld',
    url: BASE_URL,
  },
  areaServed: {
    '@type': 'Country',
    name: 'Spain',
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Immigration & Relocation Services',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Digital Nomad Visa & Residency',
          description: '3-year remote work visa and residency in Spain for freelancers and international remote employees.',
          url: `${BASE_URL}/en/nomadas-digitales/`,
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Study in Spain & Student Residency',
          description: 'University admissions, degree homologation, and Spanish student residency permits with 30h/week work rights.',
          url: `${BASE_URL}/en/estudiar-en-espana/`,
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Non-Lucrative Residency',
          description: 'Passive income and retirement residency visa in Spain under 400% IPREM financial solvency rules.',
          url: `${BASE_URL}/en/non-lucrativa/`,
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Arraigo Sociolaboral',
          description: 'Legal residency regularization and work permit in Spain through employment.',
          url: `${BASE_URL}/en/arraigo-sociolaboral/`,
        },
      },
    ],
  },
};

// Static pages configuration with rich SEO data and semantic body text
const STATIC_SERVICES = [
  {
    path: '',
    seoKey: 'home',
    image: '/images/logo-official-brand.png',
    h1Ar: 'خدمات قانونية متخصصة في الهجرة والإقامة في إسبانيا',
    h1En: 'Specialized Legal & Relocation Services in Spain',
    category: 'Home',
    leadAr: 'شركة CrossWorld متخصصة في تقديم الاستشارات والخدمات القانونية الشاملة للهجرة والاستقرار القانوني في إسبانيا. فريقنا القانوني المعتمد في مدريد يساعد الأفراد، المستقلين، الطلاب، والعائلات في استخراج وتجديد مختلف أنواع تصاريح الإقامة والتأشيرات الأوروبية.',
    leadEn: 'CrossWorld is a leading legal and relocation consultancy in Madrid, Spain. Our certified immigration experts provide end-to-end guidance for digital nomads, international students, investors, and families seeking legal residency in Spain.',
    sectionsAr: [
      {
        title: 'مسارات الإقامة القانونية المتاحة في إسبانيا 2026',
        content: `توفر إسبانيا العديد من المسارات القانونية الميسرة للحصول على الإقامة، ومن أبرزها:
• إقامة الرحل الرقميين (Digital Nomad Visa): للموظفين عن بعد والمستقلين، تمنح إقامة 3 سنوات مع الاستفادة من قانون بيكهام الضريبي بنسبة 24% فقط.
• تأشيرة وتصريح إقامة الدراسة (Estudios en España): للطلاب الدوليين مع إمكانية العمل القانوني حتى 30 ساعة أسبوعياً.
• دراسة التكوين المهني (Formación Profesional): مسار مهني معتمد يفتح أبواب الإقامة والعمل في سوق العمل الإسباني.
• الإقامة غير الربحية (Residencia No Lucrativa): للمتقاعدين وأصحاب الملاءة المالية المستقلة والدخل السلبي.
• تسوية الأوضاع (Arraigo Sociolaboral & Socioformativo): تسوية أوضاع المقيمين في إسبانيا بشكل قانوني ورسمي.
• تأشيرة شنغن السياحية من مصر (Schengen Visa): تجهيز احترافي للملف وحجوزات الطيران والفنادق والتأمين لتفادي الرفض.`
      },
      {
        title: 'لماذا تختار CrossWorld لمتابعة ملفك القانوني؟',
        content: `• إشراف قانوني مباشر: متابعة دقيقة من مستشارين وخبراء في قانون الهجرة الإسباني (Ley de Extranjería).
• نسب قبول قياسية: خبرة عملية في التعامل مع منصة مكاتب الهجرة (UGE & Mercurio).
• دعم شامل بلغتك: خدمة استشارات قانونية باللغات العربية والإنجليزية والإسبانية.
• سرعة الإنجاز والشفافية الكاملة: خطة عمل واضحة وتحديثات مستمرة حول تقدم ملفك.`
      }
    ],
    sectionsEn: [
      {
        title: 'Legal Residency Pathways in Spain 2026',
        content: `CrossWorld guides international clients through Spain's main legal residency and visa tracks:
• Digital Nomad Visa: 3-year remote work residence permit via UGE Madrid with access to the 24% Beckham Law flat tax rate.
• Study in Spain & Student Residency: University admissions and student visas granting automatic 30-hour weekly work rights.
• Vocational Training (Formación Profesional - FP): Accredited practical training programs leading directly to residency and employment.
• Non-Lucrative Residency: For retirees and financially independent applicants with passive income.
• Arraigo Regularization (Sociolaboral & Socioformativo): Legal regularization pathways inside Spain.
• Schengen Visas from Egypt: Professional file preparation, bookings, insurance, and refusal prevention.`
      },
      {
        title: 'Why Choose CrossWorld in Madrid?',
        content: `• Licensed Legal Supervision: Direct guidance from immigration attorneys specializing in Spanish Extranjería law.
• Electronic Filing Expertise: Hands-on representation before UGE-CE and Mercurio immigration portals.
• Multilingual Support: Legal advisory in English, Arabic, and Spanish.
• Full Transparency: Clear action plans and ongoing status updates from screening through TIE card issuance.`
      }
    ]
  },
  {
    path: 'nomadas-digitales',
    seoKey: 'digitalNomad',
    image: '/images/services/card-digital-nomad.webp',
    h1Ar: 'إقامة وتأشيرة الرحل الرقميين في إسبانيا 2026 (Digital Nomad Visa)',
    h1En: 'Spain Digital Nomad Visa & Residency 2026',
    category: 'Digital Nomad',
    leadAr: 'الدليل القانوني الشامل لفيزا وإقامة الرحل الرقميين في إسبانيا للمستقلين (Autónomos) والموظفين عن بعد. إقامة رسمية لمدة 3 سنوات قابلة للتجديد حتى 5 سنوات ثم الإقامة الدائمة والجنسية الإسبانية.',
    leadEn: 'Complete legal guide to Spain’s Digital Nomad Visa and Residency under the Startup Act. Live and work remotely from Spain for up to 3 years with the 24% flat Beckham Law tax rate.',
    sectionsAr: [
      {
        title: 'شروط الدخل المالي وعقود العمل المطلوبة لعام 2026',
        content: `وفقاً للتحديثات الرسمية المنظمة لقانون الشركات الناشئة (Ley de Startups):
• الحد الأدنى للدخل الشهري: يجب إثبات دخل شهري لا يقل عن 2,849 يورو (ما يعادل 200% من الحد الأدنى للأجور SMI في إسبانيا لعام 2026).
• للموظف عن بعد: عقد عمل سارٍ مع شركة خارج إسبانيا وموافقة رسمية صريحة على أداء العمل عن بعد من إسبانيا.
• للمستقل (Autónomo): عقود تعاقدية مع عملاء خارج إسبانيا تثبت استمرار التعامل التجاري لأكثر من 3 أشهر سابقة.
• المؤهل العلمي أو الخبرة: شهادة جامعية أو خبرة مهنية موثقة لا تقل عن 3 سنوات في مجال عملك.`
      },
      {
        title: 'مزايا قانون بيكهام الضريبي (Beckham Law)',
        content: `يحق للحاصلين على إقامة الرحل الرقميين التقدم بطلب للاستفادة من النظام الضريبي الخاص (قانون بيكهام):
• دفع ضريبة دخل ثابتة بنسبة 24% فقط على الدخل المحقق داخل إسبانيا بدلاً من الشرائح التصاعدية التي قد تصل إلى 47%.
• إعفاء الدخل المحقق من أصول وعقارات واستثمارات خارج إسبانيا من الضرائب الإسبانية.
• إمكانية شمل الزوج/الزوجة والأبناء في نفس ملف الإقامة.`
      }
    ],
    sectionsEn: [
      {
        title: '2026 Income Thresholds & Contract Criteria',
        content: `Under Spain's Startup Act (Law 28/2022 amending Law 14/2013):
• Minimum Monthly Income: Prove at least €2,849/month (200% of Spain's 2026 SMI minimum wage).
• Remote Employees: Active employment contract with a non-Spanish company plus explicit written authorization to work remotely from Spain.
• Freelancers (Autónomos): Active B2B service agreements with international clients showing at least 3 months of ongoing collaboration (company must be active for 1+ year).
• Qualifications: University degree or at least 3 years of documented professional experience in your field.`
      },
      {
        title: 'Beckham Law 24% Flat Tax Advantage',
        content: `Digital Nomad residents can apply via Modelo 149 for Spain's Special Expatriate Tax Regime:
• Flat 24% income tax rate on Spanish-sourced earned income up to €600,000 instead of progressive rates reaching 47%.
• Non-Spanish passive assets and investments remain shielded from Spanish wealth tax.
• Spouses and dependent children can join in the same application with immediate legal work authorization.`
      }
    ]
  },
  {
    path: 'estudiar-en-espana',
    seoKey: 'studySpain',
    image: '/images/services/card-study-spain.webp',
    h1Ar: 'الدراسة في إسبانيا والقبول الجامعي وتأشيرة الطالب',
    h1En: 'Study in Spain: University Admissions & Student Residency',
    category: 'Education',
    leadAr: 'خدمات التقديم والقبول الجامعي في الجامعات الإسبانية الحكومية والخاصة للبكالوريوس والماجستير، معادلة الشهادات الثانوية، وتصريح إقامة الدراسة مع حق العمل القانوني حتى 30 ساعة أسبوعياً.',
    leadEn: 'Comprehensive guidance for international students studying in Spain: university admissions, degree homologation, student visa application, and 30-hour weekly work authorization.',
    sectionsAr: [
      {
        title: 'متطلبات فيزا وتصريح إقامة الدراسة في إسبانيا',
        content: `• خطاب قبول رسمي غير مشروط من مؤسسة تعليمية أو جامعة إسبانية معتمدة.
• إثبات الملاءة المالية: كشف حساب بنكي يغطي نفقات المعيشة (100% من مؤشر IPREM شهرياً).
• تأمين صحي خاص شامل بدون دفع مشترك (Sin Copago) من شركة تأمين مرخصة في إسبانيا.
• شهادة خلو من السوابق الجنائية وشهادة طبية رسمية.`
      },
      {
        title: 'حق العمل وتعديل الإقامة بعد التخرج',
        content: `• يمنح القانون الإسباني الطلاب الأجانب تصريح عمل قانوني تلقائي حتى 30 ساعة أسبوعياً.
• بعد إتمام الدراسة بنجاح، يمكن للطلاب تعديل إقامة الطالب مباشرة إلى إقامة عمل لحساب الغير أو لحسابهم الخاص.`
      }
    ],
    sectionsEn: [
      {
        title: 'Spain Student Visa & Residency Requirements',
        content: `• Unconditional admission letter from a recognized Spanish university or accredited educational institution.
• Proof of Financial Solvency: Bank statements covering living expenses (100% of monthly IPREM).
• Comprehensive Spanish Private Health Insurance with zero copayments (Sin Copago).
• Clean criminal record certificate and official medical certificate (apostilled and sworn translated).`
      },
      {
        title: '30-Hour Work Rights & Post-Graduation Conversion',
        content: `• Spanish law grants university and higher-vocational students automatic authorization to work up to 30 hours per week alongside studies.
• After graduating, students can switch directly inside Spain from student residency to an employee work permit or self-employed permit.`
      }
    ]
  },
  {
    path: 'formacion-profesional',
    seoKey: 'formacionProfesional',
    image: '/images/services/card-formacion-profesional.webp',
    h1Ar: 'دراسة التكوين المهني في إسبانيا (Formación Profesional - FP)',
    h1En: 'Vocational Training in Spain (Formación Profesional - FP)',
    category: 'Vocational Training',
    leadAr: 'برامج التكوين المهني المعتمدة في إسبانيا (FP) بدرجتيها المتوسطة والعليا. تدريب تطبيقي يؤهلك لسوق العمل الإسباني والحصول على إقامة عمل قانونية.',
    leadEn: 'Certified Vocational Training (FP) programs in Spain: public and private institutes, degree validation, student visa, and pathways to residency and employment.',
    sectionsAr: [
      {
        title: 'مميزات دراسة التكوين المهني FP في إسبانيا',
        content: `• برامج دراسية تطبيقية مدتها سنتان تركز على التخصصات الأكثر طلباً في سوق العمل الإسباني.
• تدريب عملي إلزامي مدفوع أو مؤهل للتوظيف في كبرى الشركات الإسبانية (FCT / FP Dual).
• رسوم دراسية منخفضة مقارنة بالجامعات، مع إمكانية تحويل الإقامة إلى إقامة عمل فور التخرج.`
      }
    ],
    sectionsEn: [
      {
        title: 'Why Study Vocational Training (FP) in Spain?',
        content: `• Practical 2-year programs (Grado Medio and Grado Superior) aligned with high-demand sectors in Spain's job market.
• Mandatory hands-on company internships (FCT / FP Dual) that frequently convert into full-time job offers.
• Significantly lower tuition at public institutes compared to degree programs, plus 30h/week student work rights and direct conversion to work residency after graduation.`
      }
    ]
  },
  {
    path: 'traduccion-jurada-legalizacion',
    seoKey: 'traduccionLegalizacion',
    image: '/images/services/hero-traduccion-jurada.webp',
    h1Ar: 'الترجمة المحلفة وتوثيق المستندات في إسبانيا من الباب للباب',
    h1En: 'Certified Translation & Legalization in Spain (Door-to-Door)',
    category: 'Translation & Legalization',
    leadAr: 'ترجمة محلفة معتمدة رسمياً من وزارة الخارجية الإسبانية (MAEC) لجميع المستندات، وتوثيق الأوراق لدى وزارة العدل والخارجية والسفارة المصرية بمدريد مع التوصيل داخل إسبانيا وحول العالم. فحص وتقييم خلال 24 ساعة.',
    leadEn: 'MAEC-certified sworn translation and complete concierge authentication at the Ministry of Justice, Foreign Affairs, and Egyptian Embassy in Madrid. Insured doorstep delivery worldwide with a 24-hour dossier review.',
    sectionsAr: [
      {
        title: 'الجهات الحكومية المعتمدة للتوثيق والتصديق في مدريد',
        content: `• وزارة العدل الإسبانية (Ministerio de Justicia): إصدار أختام أبوستيل لاهاي (Apostille) للأحكام وسجلات السوابق والشهادات الإسبانية.
• وزارة الخارجية الإسبانية (MAEC): تصديق المستندات الدبلوماسية والتجارية الموجهة للاستخدام خارج إسبانيا.
• سفارة وقنصلية جمهورية مصر العربية بمدريد: تصديق التوكيلات، شهادات الميلاد، عقود الزواج، الشهادات الجامعية، والأوراق التجارية.
• سائر القنصليات العربية والأجنبية: إنهاء كافة المصادقات القنصلية حضورياً بمدريد.`
      },
      {
        title: 'خدمة الشحن والتوصيل من الباب للباب',
        content: `• شحن سريع ومؤمن إلى كافة المقاطعات والمدن الإسبانية (24 - 48 ساعة).
• شحن دولي مؤمّن عبر DHL أو FedEx إلى مصر، دول الخليج، وأوروبا مع كود تتبع فوري.
• إصدار نسخة رقمية معتمدة بالتوقيع الإلكتروني الرسمي (Firma Digital con CSV) للتقديم الفوري عبر منصات الهجرة.`
      }
    ],
    sectionsEn: [
      {
        title: 'Official Ministries & Consular Legalization in Madrid',
        content: `• Ministry of Justice (Spain): Hague Apostille authentication for Spanish criminal records, certificates, and public documents.
• Ministry of Foreign Affairs (MAEC): Diplomatic and commercial document legalization plus MAEC-certified sworn translations (Traductor Jurado).
• Embassy & Consulate of Egypt in Madrid: In-person authentication of powers of attorney, birth/marriage certificates, diplomas, and commercial records.
• Foreign Consulates in Madrid: Full in-person representation for diplomatic stamps.`
      },
      {
        title: 'Insured Door-to-Door Courier Delivery',
        content: `• Express 24–48h insured delivery across Spain (Madrid, Barcelona, Valencia, Málaga, and all provinces).
• International courier shipping via DHL and FedEx to Egypt, Gulf states, and Europe with live tracking.
• Certified digital PDF copies with official CSV digital signature (Firma Digital) ready for immediate online immigration upload.`
      }
    ]
  },
  {
    path: 'non-lucrativa',
    seoKey: 'nonLucrativa',
    image: '/images/services/card-non-lucrativa.webp',
    h1Ar: 'تأشيرة الإقامة غير الربحية في إسبانيا (Non-Lucrative Residence)',
    h1En: 'Spain Non-Lucrative Residency Visa (Residencia No Lucrativa)',
    category: 'Non-Lucrative',
    leadAr: 'دليل الإقامة غير الربحية في إسبانيا (Residencia No Lucrativa) لأصحاب الدخل السلبي، المستثمرين، والمتقاعدين الراغبين في العيش في إسبانيا دون ممارسة نشاط تجاري محلي.',
    leadEn: 'Complete legal guide to Spain’s Non-Lucrative Residency permit for financially independent individuals and retirees seeking to reside in Spain.',
    sectionsAr: [
      {
        title: 'الشروط المالية المطلوبة للإقامة غير الربحية',
        content: `• إثبات ملاءة مالية سنوية تعادل 400% من مؤشر IPREM للمتقدم الرئيسي (حوالي 28,800 يورو سنوياً).
• إضافة 100% من مؤشر IPREM لكل فرد من أفراد الأسرة المرافقين.
• إثبات مصادر دخل دورية سلبية (أرباح شركات، عوائد عقارات، معاشات تقاعدية، أو فوائد استثمارية).
• بوليصة تأمين صحي إسباني شامل بدون دفع مشترك وعقد إيجار أو ملكية سكن في إسبانيا.`
      }
    ],
    sectionsEn: [
      {
        title: 'Financial Solvency Requirements for Non-Lucrative Residency',
        content: `• Annual financial proof equal to 400% of Spain's IPREM for the main applicant (approximately €28,800 per year).
• Additional 100% of IPREM for each accompanying family member.
• Verifiable passive income sources (dividends, rental income, pensions, or investment yields).
• Comprehensive Spanish private health insurance without copayments and proof of accommodation in Spain.`
      }
    ]
  },
  {
    path: 'arraigo-sociolaboral',
    seoKey: 'arraigoSociolaboral',
    image: '/images/services/card-arraigo-sociolaboral.webp',
    h1Ar: 'تسوية الأوضاع عبر إقامة العمل في إسبانيا (Arraigo Sociolaboral)',
    h1En: 'Arraigo Sociolaboral: Legal Residency & Work Permit in Spain',
    category: 'Arraigo',
    leadAr: 'شروط وإجراءات تسوية الوضع القانوني في إسبانيا عبر الإقامة الاجتماعية العمالية (Arraigo Sociolaboral). تحويل إقامتك غير النظامية إلى إقامة رسمية وعقد عمل سليم.',
    leadEn: 'Requirements and legal procedure for regularizing your residency in Spain through Arraigo Sociolaboral. Obtain legal residency and work authorization.',
    sectionsAr: [
      {
        title: 'الشروط الأساسية لتقديم ملف Arraigo Sociolaboral',
        content: `• إثبات الإقامة المستمرة في إسبانيا لمدة لا تقل عن سنتين (عبر شهادة السكن Padrón والوثائق الرسمية).
• توفير عقد عمل قانوني لمدة لا تقل عن سنة واحدة ومطابق للحد الأدنى للأجور SMI.
• عدم وجود سوابق جنائية في إسبانيا أو في بلد المنشأ خلال السنوات الخمس الأخيرة.
• تقديم تقرير الاندماج الاجتماعي (Informe de Inserción Social) أو إثبات علاقات أسرية وثيقة.`
      }
    ],
    sectionsEn: [
      {
        title: 'Core Eligibility for Arraigo Sociolaboral',
        content: `• Continuous residence in Spain for at least 2 years (evidenced by municipal Padrón and official records).
• Valid job contract meeting minimum wage (SMI) and statutory working-hour requirements.
• Clean criminal record in Spain and in your countries of residence over the last 5 years.
• Social integration report (Informe de Inserción Social) or documented qualifying family ties.`
      }
    ]
  },
  {
    path: 'arraigo-socioformativo',
    seoKey: 'arraigoSocioformativo',
    image: '/images/services/card-arraigo-socioformativo.webp',
    h1Ar: 'الإقامة عبر التدريب والتأهيل المهني في إسبانيا (Arraigo Socioformativo)',
    h1En: 'Arraigo Socioformativo: Residency through Training in Spain',
    category: 'Arraigo',
    leadAr: 'الحصول على تصريح إقامة قانونية في إسبانيا عبر التسجيل في دورات تدريب مهني معتمدة، مع إمكانية تحويلها إلى تصريح إقامة وعمل رسمي بعد إتمام التدريب.',
    leadEn: 'Legal guide to obtaining residency in Spain through certified vocational training programs under Arraigo Socioformativo.',
    sectionsAr: [
      {
        title: 'خطوات ومسار إقامة Arraigo Socioformativo',
        content: `• إثبات الإقامة الفعلية في إسبانيا لمدة سنتين على الأقل.
• الالتزام بالتسجيل في دورة تدريب مهني معتمدة من وزارة العمل أو مكاتب التشغيل (SEPE).
• الحصول على إقامة لمدة سنة قابلة للتمديد أثناء فترة الدراسة، والتحويل إلى إقامة عمل فور تلقي عرض عمل بعد التخرج.`
      }
    ],
    sectionsEn: [
      {
        title: 'How Arraigo Socioformativo Works',
        content: `• Prove continuous presence in Spain for at least 2 years prior to filing.
• Enroll in an accredited vocational training course recognized by SEPE or the Ministry of Education.
• Obtain a residency authorization valid for study/training with pathway to work residency upon completing training and securing a qualifying job offer.`
      }
    ]
  },
  {
    path: 'arraigo-segunda-oportunidad',
    seoKey: 'arraigoSegunda',
    image: '/images/services/card-arraigo-segunda.webp',
    h1Ar: 'استعادة تصريح الإقامة في إسبانيا (Arraigo Segunda Oportunidad)',
    h1En: 'Arraigo Segunda Oportunidad: Recover Your Spanish Residence Permit',
    category: 'Arraigo',
    leadAr: 'المسار القانوني لاستعادة وتجديد تصريح الإقامة لمن فقدوا إقامتهم السابقة في إسبانيا بسبب انقطاع العمل أو عدم استيفاء شروط التجديد في الموعد المحدد.',
    leadEn: 'Legal guide to recovering your lost Spanish residence permit through Arraigo Segunda Oportunidad for former legal residents.',
    sectionsAr: [
      {
        title: 'شروط استعادة الإقامة السابقة',
        content: `• أن يكون المتقدم قد حصل سابقاً على تصريح إقامة قانوني في إسبانيا ولم يتمكن من تجديده.
• إثبات الإقامة المستمرة في إسبانيا لمدة سنتين سابقتين على الأقل.
• خلو السجل الجنائي من أي إدانات في إسبانيا.`
      }
    ],
    sectionsEn: [
      {
        title: 'Requirements to Recover a Lost Residence Permit',
        content: `• Applicant previously held a legal residence permit in Spain that was not renewed due to administrative or employment gaps.
• Documented continuous stay in Spain over at least the preceding 2 years.
• Clean criminal record in Spain and home country.`
      }
    ]
  },
  {
    path: 'schengen-visa-egypt',
    seoKey: 'schengenVisa',
    image: '/images/services/card-schengen-egypt.webp',
    h1Ar: 'تجهيز ملف تأشيرة شنغن من مصر باحترافية وتفادي أسباب الرفض',
    h1En: 'Schengen Visa File Preparation from Egypt & Rejection Prevention',
    category: 'Schengen',
    leadAr: 'خدمة شاملة لتجهيز ومراجعة ملفات تأشيرة شنغن من مصر لكافة دول الاتحاد الأوروبي. حجز طيران وفنادق مؤكدة، تأمين سفر دولي معتمد، وصياغة خطابات التغطية الاحترافية.',
    leadEn: 'Complete Schengen visa application preparation from Egypt. Flight reservations, hotel bookings, international travel insurance, and expert review to prevent visa refusals.',
    sectionsAr: [
      {
        title: 'عناصر النجاح وتفادي البندين 10 و 13 لرفض تأشيرة شنغن',
        content: `• تدقيق حركة كشف الحساب البنكي للأشهر الستة الأخيرة لتجنب الإيداعات المفاجئة غير المبررة.
• صياغة خطاب تغطية (Cover Letter) مخصص يشرح خطة الرحلة والروابط الوثيقة بمصر لإثبات نية العودة.
• تأمين حجوزات طيران وإقامة فندقية مؤكدة وقابلة للتحقق من قنصليات الاتحاد الأوروبي في القاهرة والإسكندرية.`
      }
    ],
    sectionsEn: [
      {
        title: 'Preventing Schengen Refusals (Grounds 10 & 13)',
        content: `• Thorough audit of your last 6 months of bank statements to prevent unexplained lump-sum deposits.
• Tailored cover letter detailing your itinerary, purpose of travel, and verifiable economic/family ties in Egypt.
• Verifiable flight itineraries, confirmed hotel reservations, and compliant Schengen travel insurance for EU consulates in Cairo and Alexandria.`
      }
    ]
  },
  {
    path: 'articles',
    seoKey: 'articles',
    image: '/images/logo-official-brand.png',
    h1Ar: 'دليل ومقالات الهجرة والإقامة في إسبانيا',
    h1En: 'Spain Immigration & Legal Residency Articles & Guides',
    category: 'Articles',
    leadAr: 'مكتبة قانونية ومعرفية شاملة تضم أحدث مقالات وتوجيهات خبراء CrossWorld حول قوانين الإقامة في إسبانيا، إجراءات التقديم، الضرائب، والدراسة الجامعية.',
    leadEn: 'Complete legal guides, practical tutorials, and regulatory updates for moving, studying, and establishing residency in Spain.',
    sectionsAr: [
      {
        title: 'أقسام ودلائل المقالات المتاحة',
        content: `• إقامة الرحل الرقميين والعمل عن بعد وقانون بيكهام الضريبي.
• الدراسة في الجامعات الإسبانية ومعادلة الشهادات وبرامج التكوين المهني FP.
• الإقامة غير الربحية وحساب مؤشر IPREM للملاءة المالية.
• قوانين تسوية الأوضاع (Arraigo) وتحديثات مكاتب الهجرة في مدريد وبرشلونة.`
      }
    ],
    sectionsEn: [
      {
        title: 'Available Legal Guide Categories',
        content: `• Spain Digital Nomad Visa, remote work rules, Autónomo setup, and the 24% Beckham Law tax regime.
• University admissions in Spain, degree homologation (Homologación), and Formación Profesional (FP).
• Non-Lucrative Residency, IPREM solvency calculation, and renewal criteria.
• Arraigo pathways, 2026 regularization updates, and UGE/Extranjería practice in Madrid and Barcelona.`
      }
    ]
  },
  {
    path: 'contact',
    seoKey: 'contact',
    image: '/images/logo-official-brand.png',
    h1Ar: 'تواصل مع مستشاري CrossWorld في مدريد',
    h1En: 'Contact CrossWorld Legal Consultants in Madrid',
    category: 'Contact',
    leadAr: 'يسعدنا استقبال استفساراتكم وحجز استشارتكم القانونية المباشرة مع مستشارينا في مدريد لمناقشة ملف هجرتكم وإقامتكم في إسبانيا.',
    leadEn: 'Get in touch with CrossWorld’s legal and relocation advisors in Madrid to discuss your residency application or consultation needs.',
    sectionsAr: [
      {
        title: 'بيانات التواصل الرسمية',
        content: `• العنوان: Av. de los Pirineos, 9, 28703 San Sebastián de los Reyes, Madrid, Spain
• الهاتف والواتساب: +34 624 78 35 98
• البريد الإلكتروني: info@crossworldspain.com
• ساعات العمل: من الإثنين إلى الجمعة من الساعة 9:00 صباحاً حتى 6:00 مساءً (توقيت مدريد).`
      }
    ],
    sectionsEn: [
      {
        title: 'Official Office & Consultation Details',
        content: `• Office Address: Av. de los Pirineos, 9, 28703 San Sebastián de los Reyes, Madrid, Spain
• Phone & WhatsApp: +34 624 78 35 98
• Email: info@crossworldspain.com
• Hours: Monday to Friday, 9:00 AM – 6:00 PM (Madrid time).`
      }
    ]
  },
  {
    path: 'share-experience',
    seoKey: 'shareExperience',
    image: '/images/logo-official-brand.png',
    h1Ar: 'شارك تجربتك مع خدمات CrossWorld',
    h1En: 'Share Your Experience with CrossWorld',
    category: 'Testimonials',
    leadAr: 'نعتز بثقة عملائنا ويسعدنا دائماً الاستماع إلى تجاربكم وملاحظاتكم لمواصلة تقديم أفضل مستوى من الخدمات القانونية للهجرة في إسبانيا.',
    leadEn: 'We value your trust. Share your experience with CrossWorld relocation and legal residency services in Spain.',
    sectionsAr: [
      {
        title: 'قصص نجاح عملائنا',
        content: `ساعدنا مئات المهنيين والعائلات والطلاب على الانتقال القانوني والاستقرار السلس في مختلف المدن الإسبانية.`
      }
    ],
    sectionsEn: [
      {
        title: 'Client Relocation Stories & Testimonials',
        content: `We have assisted remote professionals, entrepreneurs, students, and families with legal approvals and seamless relocation across Madrid, Barcelona, Valencia, Málaga, and throughout Spain.`
      }
    ]
  },
  {
    path: 'privacy-policy',
    seoKey: 'privacyPolicy',
    image: '/images/logo-official-brand.png',
    h1Ar: 'سياسة الخصوصية وحماية البيانات الشخصية',
    h1En: 'Privacy Policy & Personal Data Protection',
    category: 'Legal',
    leadAr: 'تلتزم CrossWorld بأعلى معايير حماية البيانات الشخصية والسرية وفق اللائحة العامة لحماية البيانات في الاتحاد الأوروبي (GDPR).',
    leadEn: 'CrossWorld is committed to protecting your personal data in full compliance with European GDPR regulations.',
    sectionsAr: [
      {
        title: 'معالجة البيانات والسرية',
        content: `يتم استخدام البيانات المدخلة حصرياً لغايات دراسة ومعالجة طلبات الاستشارة وخدمات الهجرة، ولا يتم مشاركتها إطلاقاً مع أي أطراف ثالثة خارج الإطار القانوني لطلبك.`
      }
    ],
    sectionsEn: [
      {
        title: 'Data Processing & Client Confidentiality',
        content: `Submitted consultation details are processed exclusively to evaluate and manage your immigration and legal residency requests in compliance with EU GDPR standards and are never sold or shared outside the scope of your representation.`
      }
    ]
  },
  {
    path: 'refund-policy',
    seoKey: 'refundPolicy',
    image: '/images/logo-official-brand.png',
    h1Ar: 'سياسة وشروط استرداد الرسوم',
    h1En: 'Refund Policy & Terms',
    category: 'Legal',
    leadAr: 'شروط وضوابط استرداد الرسوم لخدمات واستشارات شركة CrossWorld لضمان حقوق عملائنا والشفافية التامة.',
    leadEn: 'Terms and conditions governing fee refunds and service commitments at CrossWorld.',
    sectionsAr: [
      {
        title: 'سياسة الاسترداد والضمان',
        content: `توضح هذه السياسة حقوق والتزامات الطرفين في حال طلب إلغاء الاستشارة أو مراجعة شروط الخدمة وفق العقود المبرمة مع العميل.`
      }
    ],
    sectionsEn: [
      {
        title: 'Refund & Service Terms',
        content: `This policy sets out cancellation rights, milestone refund eligibility, and legal representation terms under signed CrossWorld engagement agreements.`
      }
    ]
  }
];

function renderInlineMarkdownHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-amber-400 underline hover:text-amber-300">$1</a>')
    .replace(/`([^`\n]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-800 text-slate-100 text-sm">$1</code>')
    .replace(/\*\*\*((?:(?!\*\*\*).)+)\*\*\*/g, '<strong class="font-semibold text-slate-100">$1</strong>')
    .replace(/\*\*((?:(?!\*\*).)+)\*\*/g, '<strong class="font-semibold text-slate-100">$1</strong>')
    .replace(/\*([^\s*](?:[^*\n]*[^\s*])?)\*/g, '<span>$1</span>');
}

function markdownToSemanticHtml(md) {
  if (!md) return '';
  return md
    .split(/\n\s*\n/)
    .map((block) => {
      block = block.trim();
      if (!block) return '';
      if (block === '---' || block === '***') return '<hr class="my-6 border-slate-700" />';
      if (block.startsWith('### ')) {
        return `<h3 class="text-xl font-bold text-slate-100 mt-6 mb-3">${renderInlineMarkdownHtml(block.replace('### ', '').trim())}</h3>`;
      }
      if (block.startsWith('## ')) {
        return `<h2 class="text-2xl font-bold text-slate-100 mt-8 mb-4 border-b border-slate-700 pb-2">${renderInlineMarkdownHtml(block.replace('## ', '').trim())}</h2>`;
      }
      if (block.startsWith('# ')) {
        return `<h2 class="text-2xl font-bold text-slate-100 mt-8 mb-4">${renderInlineMarkdownHtml(block.replace('# ', '').trim())}</h2>`;
      }

      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);

      // Markdown blockquotes / [!NOTE] / [!IMPORTANT] / [!WARNING] callouts
      if (lines.every((l) => l.startsWith('>'))) {
        const quoteLines = lines
          .map((l) => l.replace(/^>\s?/, '').trim())
          .filter(Boolean)
          .filter((l) => !/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i.test(l));
        const body = quoteLines
          .map((l) => {
            const cleaned = l.replace(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i, '');
            if (/^[•\-\*]\s+/.test(cleaned)) {
              return `<p class="mb-1 text-slate-200">&bull; ${renderInlineMarkdownHtml(cleaned.replace(/^[•\-\*]\s+/, ''))}</p>`;
            }
            return `<p class="mb-1 text-slate-200">${renderInlineMarkdownHtml(cleaned)}</p>`;
          })
          .join('');
        return `<blockquote class="my-4 p-4 border-l-4 border-amber-400 bg-slate-900/60 rounded">${body}</blockquote>`;
      }

      // Markdown tables
      if (lines.length >= 2 && lines[0].includes('|') && /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(lines[1])) {
        const splitCells = (row) => {
          const cells = row.split('|').map((c) => c.trim());
          if (cells[0] === '') cells.shift();
          if (cells.length && cells[cells.length - 1] === '') cells.pop();
          return cells;
        };
        const headers = splitCells(lines[0])
          .map((h) => `<th class="px-3 py-2 border border-slate-700 text-slate-100">${renderInlineMarkdownHtml(h)}</th>`)
          .join('');
        const bodyRows = lines
          .slice(2)
          .map((row) => {
            const cols = splitCells(row)
              .map((c) => `<td class="px-3 py-2 border border-slate-800 text-slate-300">${renderInlineMarkdownHtml(c)}</td>`)
              .join('');
            return `<tr>${cols}</tr>`;
          })
          .join('');
        return `<div class="overflow-x-auto my-4"><table class="w-full border-collapse text-sm"><thead><tr>${headers}</tr></thead><tbody>${bodyRows}</tbody></table></div>`;
      }

      // Bullet list
      if (lines.every((l) => l.startsWith('•') || l.startsWith('- ') || l.startsWith('* '))) {
        const items = lines
          .map((l) => `<li class="mb-2 leading-relaxed text-slate-300">${renderInlineMarkdownHtml(l.replace(/^[•\-\*]\s*/, '').trim())}</li>`)
          .join('');
        return `<ul class="list-disc list-inside my-4 space-y-1">${items}</ul>`;
      }

      // Numbered list
      if (lines.every((l) => /^\d+\.\s+/.test(l))) {
        const items = lines
          .map((l) => `<li class="mb-2 leading-relaxed text-slate-300">${renderInlineMarkdownHtml(l.replace(/^\d+\.\s+/, '').trim())}</li>`)
          .join('');
        return `<ol class="list-decimal list-inside my-4 space-y-1">${items}</ol>`;
      }

      // Formatted paragraph
      const html = lines.map((l) => renderInlineMarkdownHtml(l)).join('<br />');
      return `<p class="my-4 text-base leading-relaxed text-slate-300">${html}</p>`;
    })
    .join('\n');
}

function buildHeaderHtml(lang, currentPath, altUrl) {
  const isAr = lang === 'ar';
  const navLinks = [
    { href: `/${lang}/`, label: isAr ? 'الرئيسية' : 'Home' },
    { href: `/${lang}/nomadas-digitales/`, label: isAr ? 'إقامة الرحل الرقميين' : 'Digital Nomad' },
    { href: `/${lang}/estudiar-en-espana/`, label: isAr ? 'الدراسة في إسبانيا' : 'Study in Spain' },
    { href: `/${lang}/formacion-profesional/`, label: isAr ? 'التكوين المهني FP' : 'Vocational FP' },
    { href: `/${lang}/non-lucrativa/`, label: isAr ? 'الإقامة غير الربحية' : 'Non-Lucrative' },
    { href: `/${lang}/arraigo-sociolaboral/`, label: isAr ? 'إقامة العمل Arraigo' : 'Arraigo Work' },
    { href: `/${lang}/schengen-visa-egypt/`, label: isAr ? 'تأشيرة شنغن' : 'Schengen Visa' },
    { href: `/${lang}/articles/`, label: isAr ? 'المقالات والدلائل' : 'Articles & Guides' },
    { href: `/${lang}/contact/`, label: isAr ? 'تواصل معنا' : 'Contact Us' },
  ];

  const linksHtml = navLinks
    .map(
      (l) =>
        `<a href="${l.href}" class="text-sm font-medium text-slate-300 hover:text-amber-400 transition-colors">${l.label}</a>`
    )
    .join('\n');

  const switchLangLabel = isAr ? 'English' : 'العربية';

  return `
    <header role="banner" class="w-full bg-[#151518] border-b border-slate-800 text-slate-100 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <a href="/${lang}/" class="flex items-center gap-2 font-bold text-xl text-amber-400">
          <img src="/images/logo-official-brand.png" alt="CrossWorld Logo" width="36" height="36" class="h-9 w-auto" />
          <span>CrossWorld</span>
        </a>
        <nav aria-label="Main Navigation" class="hidden md:flex items-center gap-5 flex-wrap">
          ${linksHtml}
        </nav>
        <div class="flex items-center gap-3">
          <a href="${altUrl}" class="text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-700 bg-slate-800 text-slate-200 hover:border-amber-400 hover:text-amber-400 transition-colors">
            ${switchLangLabel}
          </a>
          <a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" class="hidden sm:inline-flex items-center text-xs font-bold px-4 py-2 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors">
            ${isAr ? 'واتساب مباشر' : 'WhatsApp'}
          </a>
        </div>
      </div>
    </header>
  `;
}

function buildFooterHtml(lang) {
  const isAr = lang === 'ar';
  return `
    <footer role="contentinfo" class="w-full bg-[#0d0d10] border-t border-slate-800 text-slate-400 py-12 px-4 mt-16">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div class="flex items-center gap-2 text-slate-100 font-bold text-lg mb-3">
            <img src="/images/logo-official-brand.png" alt="CrossWorld Logo" width="28" height="28" class="h-7 w-auto" />
            <span>CrossWorld</span>
          </div>
          <p class="text-sm leading-relaxed text-slate-400 mb-4">
            ${
              isAr
                ? 'خدمات قانونية معتمدة للهجرة والإقامة في إسبانيا. نساعدك في تحقيق انتقال سلس وقانوني للعيش والعمل والدراسة.'
                : 'Certified legal and relocation advisory for living, working, and studying in Spain.'
            }
          </p>
          <p class="text-xs text-slate-500">Av. de los Pirineos, 9, 28703 Madrid, Spain</p>
          <p class="text-xs text-slate-500 mt-1">Tel: +34 624 78 35 98 | info@crossworldspain.com</p>
        </div>

        <div>
          <h3 class="text-slate-100 font-semibold mb-3 text-sm">${isAr ? 'خدمات الإقامة في إسبانيا' : 'Residency Services'}</h3>
          <ul class="space-y-2 text-xs">
            <li><a href="/${lang}/nomadas-digitales/" class="hover:text-amber-400">${isAr ? 'إقامة الرحل الرقميين 2026' : 'Digital Nomad Visa'}</a></li>
            <li><a href="/${lang}/estudiar-en-espana/" class="hover:text-amber-400">${isAr ? 'الدراسة والقبول الجامعي' : 'Study in Spain'}</a></li>
            <li><a href="/${lang}/formacion-profesional/" class="hover:text-amber-400">${isAr ? 'التكوين المهني في إسبانيا (FP)' : 'Vocational Training (FP)'}</a></li>
            <li><a href="/${lang}/non-lucrativa/" class="hover:text-amber-400">${isAr ? 'الإقامة غير الربحية' : 'Non-Lucrative Visa'}</a></li>
            <li><a href="/${lang}/arraigo-sociolaboral/" class="hover:text-amber-400">${isAr ? 'إقامة العمل (Arraigo Sociolaboral)' : 'Arraigo Sociolaboral'}</a></li>
            <li><a href="/${lang}/schengen-visa-egypt/" class="hover:text-amber-400">${isAr ? 'تأشيرة شنغن من مصر' : 'Schengen Visa Egypt'}</a></li>
          </ul>
        </div>

        <div>
          <h3 class="text-slate-100 font-semibold mb-3 text-sm">${isAr ? 'المقالات القانونية' : 'Legal Guides'}</h3>
          <ul class="space-y-2 text-xs">
            <li><a href="/${lang}/articles/" class="hover:text-amber-400">${isAr ? 'جميع مقالات ودلائل الهجرة' : 'All Legal Guides'}</a></li>
            <li><a href="/${lang}/article/digital-nomad-visa-spain-requirements-2026/" class="hover:text-amber-400">${isAr ? 'شروط فيزا الرحل الرقميين 2026' : 'Nomad Visa Requirements'}</a></li>
            <li><a href="/${lang}/article/beckham-law-digital-nomad-spain-taxes-2026/" class="hover:text-amber-400">${isAr ? 'قانون بيكهام الضريبي 24%' : 'Beckham Law 24% Taxes'}</a></li>
            <li><a href="/${lang}/article/study-visa-spain-complete-guide-requirements-2026/" class="hover:text-amber-400">${isAr ? 'دليل تأشيرة الدراسة 2026' : 'Study Visa Complete Guide'}</a></li>
            <li><a href="/${lang}/article/non-lucrative-visa-spain-requirements-iprem-2026/" class="hover:text-amber-400">${isAr ? 'شروط الإقامة غير الربحية IPREM' : 'Non-Lucrative Requirements'}</a></li>
          </ul>
        </div>

        <div>
          <h3 class="text-slate-100 font-semibold mb-3 text-sm">${isAr ? 'روابط قانونية وتواصل' : 'Legal & Contact'}</h3>
          <ul class="space-y-2 text-xs">
            <li><a href="/${lang}/contact/" class="hover:text-amber-400">${isAr ? 'حجز استشارة قانونية' : 'Book a Consultation'}</a></li>
            <li><a href="/${lang}/share-experience/" class="hover:text-amber-400">${isAr ? 'تقييمات وآراء العملاء' : 'Customer Reviews'}</a></li>
            <li><a href="/${lang}/privacy-policy/" class="hover:text-amber-400">${isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}</a></li>
            <li><a href="/${lang}/refund-policy/" class="hover:text-amber-400">${isAr ? 'سياسة الاسترداد' : 'Refund Policy'}</a></li>
          </ul>
        </div>
      </div>
      <div class="max-w-7xl mx-auto border-t border-slate-800 mt-8 pt-6 text-center text-xs text-slate-500">
        © ${new Date().getFullYear()} CrossWorld. All rights reserved.
      </div>
    </footer>
  `;
}

function renderHtmlFile({
  template,
  lang,
  title,
  description,
  canonicalUrl,
  arUrl,
  enUrl,
  ogType = 'website',
  image,
  bodyContentHtml,
  schemaJson,
  isHome = false,
  noindex = false,
}) {
  const isAr = lang === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';

  const cleanTitle = isAr ? sanitizeArabicBidi(title) : title;
  const cleanDesc = isAr ? sanitizeArabicBidi(description) : description;

  let html = template;

  // Strip homepage hero video/poster preloads on non-home subpages to avoid unused-preload warnings
  if (!isHome) {
    html = html
      .replace(/<!--\s*Preload Critical Hero Video[\s\S]*?-->\s*/gi, '')
      .replace(/<link\s+rel="preload"[^>]*\/Herosecvideos\/hero_1[^>]*>\s*/gi, '')
      .replace(/<!--\s*Preload Critical LCP Hero Poster[\s\S]*?-->\s*/gi, '')
      .replace(/<link\s+rel="preload"[^>]*\/Herosecvideos\/hero-poster[^>]*>\s*/gi, '');
  }

  // 1. html lang & dir & dark mode class + language & robots meta tags
  const isContact = Boolean(canonicalUrl && canonicalUrl.includes('/contact'));
  const htmlClass = isContact ? 'contact-active' : 'dark';
  html = html.replace(/<html[^>]*>/i, `<html lang="${lang}" dir="${dir}" class="${htmlClass}">`);
  html = html.replace(
    /<meta\s+name="language"\s+content=".*?"\s*\/?>/i,
    `<meta name="language" content="${isAr ? 'Arabic' : 'English'}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content=".*?"\s*\/?>/i,
    `<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}" />`
  );

  // Strip or localize inherited Arabic homepage OfferCatalog schema from index.html
  html = html.replace(
    /<script\s+type="application\/ld\+json">\s*\{[\s\S]*?"@type"\s*:\s*"Service"[\s\S]*?"serviceType"\s*:\s*"Immigration and Residency Services"[\s\S]*?<\/script>\s*/i,
    (match) => {
      if (noindex || !isHome) return '';
      return isAr
        ? match
        : `<script type="application/ld+json">\n${JSON.stringify(EN_HOME_OFFER_CATALOG_SCHEMA, null, 2)}\n  </script>\n  `;
    }
  );

  // 2. title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${cleanTitle}</title>`);
  html = html.replace(/<meta\s+name="title"\s+content=".*?"\s*\/?>/i, `<meta name="title" content="${cleanTitle}" />`);

  // 3. description
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?content=".*?"\s*\/?>/i,
    `<meta name="description" content="${cleanDesc}" />`
  );

  // 4. OpenGraph & Twitter
  html = html.replace(/<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i, `<meta property="og:title" content="${cleanTitle}" />`);
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?content=".*?"\s*\/?>/i,
    `<meta property="og:description" content="${cleanDesc}" />`
  );
  html = html.replace(/<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i, `<meta property="og:url" content="${canonicalUrl}" />`);
  html = html.replace(/<meta\s+property="og:type"\s+content=".*?"\s*\/?>/i, `<meta property="og:type" content="${ogType}" />`);
  html = html.replace(
    /<meta\s+property="og:locale"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:locale" content="${isAr ? 'ar_AR' : 'en_US'}" />`
  );

  if (image) {
    const fullImageUrl = image.startsWith('http') ? image : `${BASE_URL}${image}`;
    html = html.replace(/<meta\s+property="og:image"\s+content=".*?"\s*\/?>/i, `<meta property="og:image" content="${fullImageUrl}" />`);
    html = html.replace(/<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/i, `<meta name="twitter:image" content="${fullImageUrl}" />`);
    if (!image.includes('logo-official-brand.png')) {
      html = html
        .replace(/\s*<meta\s+property="og:image:width"\s+content=".*?"\s*\/?>/gi, '')
        .replace(/\s*<meta\s+property="og:image:height"\s+content=".*?"\s*\/?>/gi, '');
    }
  }

  html = html.replace(/<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i, `<meta name="twitter:title" content="${cleanTitle}" />`);
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?content=".*?"\s*\/?>/i,
    `<meta name="twitter:description" content="${cleanDesc}" />`
  );
  html = html.replace(/<meta\s+name="twitter:url"\s+content=".*?"\s*\/?>/i, `<meta name="twitter:url" content="${canonicalUrl}" />`);

  // 5. Canonical and Hreflangs (omitted on noindex legal routes)
  if (noindex) {
    html = html.replace(
      /<!-- Canonical & Alternate Languages \(hreflang cluster\) -->[\s\S]*?<link rel="alternate" hreflang="x-default" href=".*?" \/>/i,
      ''
    );
    html = html.replace(
      /(<link\s+rel="canonical"[\s\S]*?\/>|<link\s+rel="alternate"\s+hreflang=".*?"[\s\S]*?\/>)+/gi,
      ''
    );
  } else {
    const seoTagsBlock = `  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="alternate" hreflang="ar" href="${arUrl}" />
  <link rel="alternate" hreflang="en" href="${enUrl}" />
  <link rel="alternate" hreflang="x-default" href="${arUrl}" />`;

    // Replace existing canonical and alternates block in head
    html = html.replace(
      /<!-- Canonical & Alternate Languages \(hreflang cluster\) -->[\s\S]*?<link rel="alternate" hreflang="x-default" href=".*?" \/>/i,
      `<!-- Canonical & Alternate Languages (hreflang cluster) -->\n${seoTagsBlock}`
    );

    // If not matched, try general replacement or insert
    if (!html.includes(canonicalUrl)) {
      html = html.replace(
        /(<link\s+rel="canonical"[\s\S]*?\/>|<link\s+rel="alternate"\s+hreflang=".*?"[\s\S]*?\/>)+/gi,
        ''
      );
      html = html.replace('</head>', `${seoTagsBlock}\n</head>`);
    }
  }

  // 6. Schema JSON-LD injection before </head>
  if (schemaJson) {
    const schemaScript = `\n  <script type="application/ld+json">\n${JSON.stringify(schemaJson, null, 2)}\n  </script>\n`;
    html = html.replace('</head>', `${schemaScript}</head>`);
  }

  // 6b. Contact Page Hero Preload for Instant LCP
  if (isContact) {
    const contactPreload = `\n  <link rel="preload" as="image" href="/images/contact-hero-asymmetric-mobile.webp" type="image/webp" media="(max-width: 640px)" fetchpriority="high" />\n  <link rel="preload" as="image" href="/images/contact-hero-asymmetric.webp" type="image/webp" media="(min-width: 641px)" fetchpriority="high" />\n`;
    html = html.replace('</head>', `${contactPreload}</head>`);
  }

  // 7. Inject Body inside <div id="root"> wrapped in #prerender-seo-content
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">\n<div id="prerender-seo-content" class="prerender-seo-fallback">\n${bodyContentHtml}\n</div>\n</div>`
  );

  return html;
}

export function prerender() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error(`[Prerender Error] ${TEMPLATE_PATH} does not exist. Run "vite build" first.`);
    process.exit(1);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  let renderedCount = 0;

  console.log('[Prerender] Starting static pre-rendering for all routes...');

  // Helper to write file safely (both /path/index.html and /path.html for Render static site engine)
  const writeHtml = (subDir, content) => {
    const targetDir = path.resolve(DIST_DIR, subDir);
    fs.mkdirSync(targetDir, { recursive: true });
    const targetFile = path.resolve(targetDir, 'index.html');
    fs.writeFileSync(targetFile, content, 'utf8');

    // Also write direct .html file for hosts like Render that match /path to /path.html
    const directFile = path.resolve(DIST_DIR, `${subDir}.html`);
    fs.mkdirSync(path.dirname(directFile), { recursive: true });
    fs.writeFileSync(directFile, content, 'utf8');

    renderedCount++;
  };

  // 1. Pre-render Static Pages (ar & en)
  for (const page of STATIC_SERVICES) {
    for (const lang of ['ar', 'en']) {
      const isAr = lang === 'ar';
      const subPath = page.path ? `/${page.path}` : '';
      const canonicalUrl = `${BASE_URL}/${lang}${subPath}/`;
      const arUrl = `${BASE_URL}/ar${subPath}/`;
      const enUrl = `${BASE_URL}/en${subPath}/`;
      const altUrl = isAr ? enUrl : arUrl;

      const locales = isAr ? arLocales : enLocales;
      const seoInfo = locales?.seo?.[page.seoKey] || {};

      const rawTitle = seoInfo.title || (isAr ? page.h1Ar : page.h1En);
      const rawDescription = seoInfo.description || (isAr ? page.leadAr : page.leadEn);
      const title = optimizeMetaTitle(rawTitle, 60, lang);
      const description = optimizeMetaDescription(rawDescription, 155, 120, lang);
      const h1Text = isAr ? page.h1Ar : page.h1En;
      const leadText = isAr ? page.leadAr : page.leadEn;
      const isLegalNoindex = page.path === 'privacy-policy' || page.path === 'refund-policy';

      const localizedSections = isAr
        ? (page.sectionsAr || [])
        : (page.sectionsEn || page.sectionsAr || []);

      const sectionsHtml = localizedSections
        .map(
          (sec) => `
            <div class="my-8">
              <h2 class="text-2xl font-bold text-slate-100 mb-4 border-b border-slate-700 pb-2">${sec.title}</h2>
              <div class="text-base leading-relaxed text-slate-300 whitespace-pre-line">${sec.content}</div>
            </div>
          `
        )
        .join('\n');

      const bodyContentHtml = `
        ${buildHeaderHtml(lang, subPath, altUrl)}
        <main id="main-content" class="min-h-screen bg-[#151518] text-slate-100 py-12 px-4">
          <div class="max-w-4xl mx-auto">
            <nav aria-label="Breadcrumb" class="text-xs text-slate-400 mb-6 flex items-center gap-2">
              <a href="/${lang}/" class="hover:text-amber-400">${isAr ? 'الرئيسية' : 'Home'}</a>
              <span>/</span>
              <span class="text-amber-400">${page.category}</span>
            </nav>
            <h1 class="text-3xl md:text-5xl font-extrabold text-slate-100 mb-6 leading-tight">${h1Text}</h1>
            <p class="text-lg md:text-xl text-slate-300 leading-relaxed mb-8 bg-slate-900/60 p-6 rounded-xl border border-slate-800">${leadText}</p>
            ${sectionsHtml}
            <div class="my-10 p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 class="text-xl font-bold text-amber-400">${isAr ? 'هل تحتاج إلى استشارة قانونية مخصصة؟' : 'Need Specialized Legal Assistance?'}</h3>
                <p class="text-sm text-slate-300 mt-1">${isAr ? 'تواصل مباشرة مع فريق المستشارين في مدريد عبر الواتساب' : 'Speak directly with our immigration advisors in Madrid'}</p>
              </div>
              <a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" class="px-6 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors">
                ${isAr ? 'تواصل عبر واتساب (+34624783598)' : 'Contact on WhatsApp'}
              </a>
            </div>
          </div>
        </main>
        ${buildFooterHtml(lang)}
      `;

      const schemaJson = isLegalNoindex
        ? null
        : {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: h1Text,
            description: description,
            provider: {
              '@type': 'Organization',
              name: 'CrossWorld',
              url: BASE_URL,
            },
            areaServed: {
              '@type': 'Country',
              name: 'Spain',
            },
          };

      const finalHtml = renderHtmlFile({
        template,
        lang,
        title,
        description,
        canonicalUrl,
        arUrl,
        enUrl,
        ogType: 'website',
        image: page.image,
        bodyContentHtml,
        schemaJson,
        isHome: page.path === '',
        noindex: isLegalNoindex,
      });

      const writeDir = page.path ? `${lang}/${page.path}` : `${lang}`;
      writeHtml(writeDir, finalHtml);
    }
  }

  // 2. Pre-render All 35 Articles (ar & en)
  for (const art of articles) {
    const slugAr = art.slug_ar || art.slug;
    const slugEn = art.slug_en || art.slug;
    const arUrl = `${BASE_URL}/ar/article/${slugAr}/`;
    const enUrl = `${BASE_URL}/en/article/${slugEn}/`;

    for (const lang of ['ar', 'en']) {
      const isAr = lang === 'ar';
      const canonicalUrl = isAr ? arUrl : enUrl;
      const altUrl = isAr ? enUrl : arUrl;
      const slug = isAr ? slugAr : slugEn;

      const seoData = articleSeoMeta[art.id] || {};
      const fullArtTitle = isAr ? art.title_ar || art.title : art.title_en || art.title;
      const rawTitle = isAr
        ? (seoData.titleAr || `CrossWorld | ${fullArtTitle}`)
        : (seoData.titleEn || `CrossWorld | ${fullArtTitle}`);
      const rawDesc = isAr
        ? (seoData.descAr || art.description_ar || art.description)
        : (seoData.descEn || art.description_en || art.description);

      const title = optimizeMetaTitle(rawTitle, 60, lang);
      const description = optimizeMetaDescription(rawDesc || fullArtTitle, 155, 120, lang);
      const contentRaw = isAr ? art.content_ar || art.content : art.content_en || art.content;
      const contentHtml = markdownToSemanticHtml(contentRaw);

      const clusterInfo = detectArticleCluster(art);
      const rawCategory = isAr ? art.category_ar || art.category : art.category_en || art.category;
      const category = !isAr && /[\u0600-\u06FF]/.test(rawCategory || '')
        ? clusterInfo.categoryEn
        : rawCategory;
      const datePublished = formatIsoDate(art.created_at || art.date);
      const dateModified = formatIsoDate(art.updated_at || art.created_at || art.date, datePublished);

      const faqsList = Array.isArray(art.faqs) ? art.faqs : [];
      const faqsHtml = faqsList.length
        ? `
          <section aria-label="${isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}" class="mt-10 pt-8 border-t border-slate-800 space-y-5">
            <h2 class="text-2xl font-bold text-slate-100 mb-4">${isAr ? 'الأسئلة الشائعة والأجوبة القانونية' : 'Frequently Asked Questions'}</h2>
            ${faqsList
              .map((f) => {
                const q = isAr ? (f.question_ar || f.question || f.q) : (f.question_en || f.question || f.q);
                const a = isAr ? (f.answer_ar || f.answer || f.a) : (f.answer_en || f.answer || f.a);
                if (!q || !a) return '';
                return `
                  <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                    <h3 class="text-lg font-bold text-slate-100 mb-2">${escapeHtml(q)}</h3>
                    <p class="text-sm md:text-base leading-relaxed text-slate-300">${renderInlineMarkdownHtml(a)}</p>
                  </div>
                `;
              })
              .join('\n')}
          </section>
        `
        : '';

      const sortByNewest = (a, b) =>
        new Date(b.created_at || b.date || 0) - new Date(a.created_at || a.date || 0);
      const sameClusterSiblings = articles
        .filter((a) => a.id !== art.id && detectArticleCluster(a).key === clusterInfo.key)
        .sort(sortByNewest);
      const otherSiblings = articles
        .filter((a) => a.id !== art.id && detectArticleCluster(a).key !== clusterInfo.key)
        .sort(sortByNewest);
      const relatedCandidates =
        sameClusterSiblings.length >= 3
          ? sameClusterSiblings
          : [...sameClusterSiblings, ...otherSiblings];

      const relatedArticlesHtml = relatedCandidates
        .slice(0, 3)
        .map((rel) => {
          const relSlug = isAr ? rel.slug_ar || rel.slug : rel.slug_en || rel.slug;
          const relTitle = isAr ? rel.title_ar || rel.title : rel.title_en || rel.title;
          return `
            <li class="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-400 transition-colors">
              <a href="/${lang}/article/${relSlug}/" class="text-sm font-semibold text-slate-200 hover:text-amber-400 block">
                ${escapeHtml(relTitle)}
              </a>
            </li>
          `;
        })
        .join('\n');

      const bodyContentHtml = `
        ${buildHeaderHtml(lang, `/article/${slug}/`, altUrl)}
        <main id="main-content" class="min-h-screen bg-[#151518] text-slate-100 py-12 px-4">
          <div class="max-w-4xl mx-auto">
            <nav aria-label="Breadcrumb" class="text-xs text-slate-400 mb-6 flex items-center gap-2">
              <a href="/${lang}/" class="hover:text-amber-400">${isAr ? 'الرئيسية' : 'Home'}</a>
              <span>/</span>
              <a href="/${lang}/articles/" class="hover:text-amber-400">${isAr ? 'المقالات' : 'Articles'}</a>
              <span>/</span>
              <span class="text-amber-400">${category}</span>
            </nav>

            <article class="bg-[#18181c] p-6 md:p-10 rounded-2xl border border-slate-800 shadow-2xl">
              <header class="mb-8 border-b border-slate-800 pb-6">
                <div class="flex items-center gap-3 text-xs text-amber-400 font-semibold mb-3">
                  <span class="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">${category}</span>
                  <time datetime="${datePublished}">${datePublished}</time>
                  <span>•</span>
                  <span>${isAr ? 'فريق CrossWorld القانوني' : 'CrossWorld Legal Team'}</span>
                </div>
                <h1 class="text-2xl md:text-4xl font-extrabold text-slate-100 leading-tight mb-4">${fullArtTitle}</h1>
                <p class="text-base md:text-lg text-slate-300 leading-relaxed">${description}</p>
              </header>

              <div class="article-body prose prose-invert max-w-none text-slate-300">
                ${contentHtml}
              </div>

              ${faqsHtml}

              <div class="my-8 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <a href="/${lang}/${clusterInfo.hubPath}/" class="text-sm font-bold text-amber-400 hover:underline">
                  ${isAr ? clusterInfo.hubLabelAr : clusterInfo.hubLabelEn}
                </a>
              </div>

              <div class="my-10 p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 class="text-xl font-bold text-amber-400">${isAr ? 'استشارة قانونية في مدريد' : 'Immigration Consultation in Madrid'}</h3>
                  <p class="text-sm text-slate-300 mt-1">${isAr ? 'تواصل معنا مباشرة عبر واتساب لبدء دراسة ملفك' : 'Contact our team on WhatsApp for expert evaluation'}</p>
                </div>
                <a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" class="px-6 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors">
                  ${isAr ? 'واتساب مباشر (+34624783598)' : 'WhatsApp Chat'}
                </a>
              </div>

              <section class="mt-12 pt-8 border-t border-slate-800">
                <h3 class="text-xl font-bold text-slate-100 mb-4">${isAr ? 'مقالات ذات صلة' : 'Related Articles'}</h3>
                <ul class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  ${relatedArticlesHtml}
                </ul>
              </section>
            </article>
          </div>
        </main>
        ${buildFooterHtml(lang)}
      `;

      const schemaJson = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: fullArtTitle,
        description: description,
        datePublished: datePublished,
        dateModified: dateModified,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        author: {
          '@type': 'Organization',
          name: 'CrossWorld',
          url: BASE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: 'CrossWorld',
          logo: {
            '@type': 'ImageObject',
            url: `${BASE_URL}/images/logo-official-brand.png`,
            width: 1024,
            height: 1024,
          },
        },
      };

      const finalHtml = renderHtmlFile({
        template,
        lang,
        title,
        description,
        canonicalUrl,
        arUrl,
        enUrl,
        ogType: 'article',
        image: art.image,
        bodyContentHtml,
        schemaJson,
        isHome: false,
      });

      writeHtml(`${lang}/article/${slug}`, finalHtml);
    }
  }

  // 3. Pre-render Dedicated /team PWA Shell with specialized full brand Apple Touch Icon & Strict Noindex
  console.log('[Prerender] Generating dedicated static shell for /team PWA...');
  const teamHtml = template
    .replace(/<html[^>]*>/i, '<html lang="en" dir="ltr" class="dark" data-app="team">')
    .replace(/<head>/i, '<head>\n  <script>window["ga-disable-G-4J9QP61N4W"] = true;</script>')
    .replace(
      /<meta name="robots"[^>]*>/i,
      '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />\n  <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet" />'
    )
    .replace(/<link rel="canonical"[^>]*>/i, '')
    .replace(
      /<link rel="apple-touch-icon"[^>]*>/i,
      '<link rel="apple-touch-icon" sizes="180x180" href="/team-apple-touch-icon.png?v=21" />'
    )
    .replace(
      /<link rel="manifest"[^>]*>/i,
      '<link rel="manifest" href="/team.webmanifest?v=21" />'
    )
    .replace(
      /<meta name="apple-mobile-web-app-title"[^>]*>/i,
      '<meta name="apple-mobile-web-app-title" content="CrossWorld Tasks" />'
    )
    .replace(
      /<title>.*?<\/title>/i,
      '<title>CrossWorld Tasks - Team Management</title>'
    );

  writeHtml('team', teamHtml);
  writeHtml('team/tasks', teamHtml);
  writeHtml('team/reminders', teamHtml);
  writeHtml('team/files', teamHtml);
  writeHtml('team/settings', teamHtml);
  writeHtml('team/login', teamHtml);

  // 4. Pre-render Dedicated /islamworld Admin PWA Shell with specialized brand Apple Touch Icon & Strict Noindex
  console.log('[Prerender] Generating dedicated static shell for /islamworld Admin PWA...');
  const adminHtml = template
    .replace(/<html[^>]*>/i, '<html lang="en" dir="ltr" class="dark" data-app="admin">')
    .replace(/<head>/i, '<head>\n  <script>window["ga-disable-G-4J9QP61N4W"] = true;</script>')
    .replace(
      /<meta name="robots"[^>]*>/i,
      '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />\n  <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet" />'
    )
    .replace(/<link rel="canonical"[^>]*>/i, '')
    .replace(
      /<link rel="apple-touch-icon"[^>]*>/i,
      '<link rel="apple-touch-icon" sizes="180x180" href="/admin-apple-touch-icon.png?v=21" />'
    )
    .replace(
      /<link rel="manifest"[^>]*>/i,
      '<link rel="manifest" href="/admin.webmanifest?v=21" />'
    )
    .replace(
      /<meta name="apple-mobile-web-app-title"[^>]*>/i,
      '<meta name="apple-mobile-web-app-title" content="CrossWorld Admin" />'
    )
    .replace(
      /<title>.*?<\/title>/i,
      '<title>CrossWorld Admin Console</title>'
    );

  writeHtml('islamworld', adminHtml);
  writeHtml('islamworld/login', adminHtml);
  writeHtml('islamworld/articles', adminHtml);
  writeHtml('islamworld/testimonials', adminHtml);
  writeHtml('islamworld/submissions', adminHtml);
  writeHtml('islamworld/campaigns', adminHtml);
  writeHtml('islamworld/invoices', adminHtml);
  writeHtml('islamworld/settings', adminHtml);

  console.log(`[Prerender Success] Successfully generated ${renderedCount} fully static, SEO-complete HTML pages!`);

  // Synchronize Render static routing blueprint with clean URL rewrites
  updateRenderYaml(STATIC_SERVICES, articles);
}

export function updateRenderYaml(staticServices, articlesList) {
  const renderYamlPath = path.resolve(__dirname, '../render.yaml');
  if (!fs.existsSync(renderYamlPath)) return;

  const content = fs.readFileSync(renderYamlPath, 'utf8');

  // Build the list of canonical 301 redirects for non-trailing-slash URLs and legacy aliases
  const routes = [];

  // 1. Root & bare language prefix redirects to canonical trailing-slash URLs
  routes.push('      - type: redirect\n        source: /\n        destination: /ar/');
  routes.push('      - type: redirect\n        source: /ar\n        destination: /ar/');
  routes.push('      - type: redirect\n        source: /en\n        destination: /en/');

  // 2. Standard 301 aliases (both without and with trailing slash)
  const aliases = [
    ['/ar/estudios', '/ar/estudiar-en-espana/'],
    ['/en/estudios', '/en/estudiar-en-espana/'],
    ['/ar/study-spain', '/ar/estudiar-en-espana/'],
    ['/en/study-spain', '/en/estudiar-en-espana/'],
    ['/ar/fp-spain', '/ar/formacion-profesional/'],
    ['/en/fp-spain', '/en/formacion-profesional/'],
    ['/ar/traduccion-jurada', '/ar/traduccion-jurada-legalizacion/'],
    ['/en/traduccion-jurada', '/en/traduccion-jurada-legalizacion/'],
    ['/ar/certified-translation-legalization', '/ar/traduccion-jurada-legalizacion/'],
    ['/en/certified-translation-legalization', '/en/traduccion-jurada-legalizacion/'],
    ['/ar/privacy', '/ar/privacy-policy/'],
    ['/en/privacy', '/en/privacy-policy/'],
    ['/ar/refund', '/ar/refund-policy/'],
    ['/en/refund', '/en/refund-policy/'],
    ['/ar/about', '/ar/'],
    ['/en/about', '/en/'],
    ['/about', '/ar/'],
    ['/services', '/ar/'],
    ['/ar/article/tramites-tie-nie-huellas-nomadas-digitales-espana', '/ar/articles/'],
    ['/en/article/tramites-tie-nie-huellas-nomadas-digitales-espana', '/en/articles/'],
  ];
  for (const [src, dest] of aliases) {
    routes.push(`      - type: redirect\n        source: ${src}\n        destination: ${dest}`);
    routes.push(`      - type: redirect\n        source: ${src}/\n        destination: ${dest}`);
  }

  // 3. Static service non-trailing-slash 301 redirects (trailing-slash URLs serve /.../index.html directly)
  for (const page of staticServices) {
    if (!page.path) continue;
    routes.push(`      - type: redirect\n        source: /ar/${page.path}\n        destination: /ar/${page.path}/`);
    routes.push(`      - type: redirect\n        source: /en/${page.path}\n        destination: /en/${page.path}/`);
  }

  // 4. Articles non-trailing-slash 301 redirects (trailing-slash URLs serve /.../index.html directly)
  for (const art of articlesList) {
    const slugAr = art.slug_ar || art.slug;
    const slugEn = art.slug_en || art.slug;
    routes.push(`      - type: redirect\n        source: /ar/article/${slugAr}\n        destination: /ar/article/${slugAr}/`);
    if (slugEn && slugEn !== slugAr) {
      routes.push(`      - type: redirect\n        source: /en/article/${slugEn}\n        destination: /en/article/${slugEn}/`);
    } else {
      routes.push(`      - type: redirect\n        source: /en/article/${slugAr}\n        destination: /en/article/${slugAr}/`);
    }
  }

  // 5. Dedicated /team routing to /team.html shell
  routes.push('      - type: rewrite\n        source: /team\n        destination: /team.html');
  routes.push('      - type: rewrite\n        source: /team/*\n        destination: /team.html');

  // 6. Dedicated /islamworld routing to /islamworld.html shell
  routes.push('      - type: rewrite\n        source: /islamworld\n        destination: /islamworld.html');
  routes.push('      - type: rewrite\n        source: /islamworld/*\n        destination: /islamworld.html');

  // 7. Global catch-all SPA rewrite for any client-side routes
  routes.push('      - type: rewrite\n        source: /*\n        destination: /index.html');

  const newRoutesBlock = `    routes:\n${routes.join('\n')}`;

  const updatedContent = content.replace(/ {4}routes:[\s\S]*?(?=\n {2}#|\n\n|\n[a-z]|$)/i, newRoutesBlock);
  fs.writeFileSync(renderYamlPath, updatedContent, 'utf8');
  console.log(`[Render Config] Synchronized render.yaml with ${routes.length} routing and rewrite rules.`);
}

// Run if called directly
prerender();

