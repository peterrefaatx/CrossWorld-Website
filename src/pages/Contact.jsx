import { useState, useEffect, memo, useCallback, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { api } from "@/api/apiClient";
import ScrollReveal from "@/components/ui/ScrollReveal";
import {
  Mail,
  MapPin,
  Clock,
  Send,
  Loader2,
  CheckCircle,
  Check,
  ChevronDown,
  ArrowUpRight,
  ShieldCheck,
  Building2,
  MessageCircle,
  Phone,
  Home,
} from "lucide-react";
import { toast } from "sonner";
import { CONTACT, VALIDATION, getWhatsAppUrl } from "@/config/constants";
import { useTranslation } from "react-i18next";
import { getTrafficAttribution } from "@/utils/trafficTracker";
import { trackFormSubmit } from "@/lib/analytics";
import SEO from "../components/SEO";

const INITIAL_FORM = {
  service: "",
  currentJob: "",
  salary3000: "",
  hasSchengen: "",
  hasCommercialRegister: "",
  hasDegreeOrExperience: "",
  incomeSource: "",
  savings30000: "",
  familyMembers: "",
  fpEducation: "",
  fpEducationCountry: "",
  fpAge: "",
  fpSpanishLevel: "",
  fpField: "",
  fpFieldCustom: "",
  studyField: "",
  studyFieldCustom: "",
  fpLocation: "",
  fpFinancial: "",
  schengenPurpose: "",
  schengenCompanions: "",
  schengenEmployment: "",
  name: "",
  phone: "",
  email: "",
  message: "",
  marketingConsent: false,
};

const normalizeServiceKey = (s) => {
  if (!s) return "";
  if (s === "non-lucrative") return "non-lucrativa";
  if (s === "fp" || s === "vocational" || s === "vocational-training") return "formacion-profesional";
  if (
    s === "estudios" ||
    s === "student" ||
    s === "study-spain" ||
    s === "university-study" ||
    s === "university"
  ) {
    return "study";
  }
  if (s === "schengen" || s === "visa-schengen") return "schengen-visa";
  if (s === "translation" || s === "traduccion" || s === "sworn-translation" || s === "traduccion-jurada") {
    return "translation";
  }
  if (s === "regularizacion") return "general";
  return s;
};

const stripFlagEmoji = (value = "") => value.replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, "").replace(/\s{2,}/g, " ").trim();

const getOptions = (isRTL) => ({
  yesNo: [
    { value: "yes", label: isRTL ? "نعم" : "Yes" },
    { value: "no", label: isRTL ? "لا" : "No" },
  ],
  dnvSchengen: [
    { value: "yes", label: isRTL ? "نعم" : "Yes" },
    { value: "no", label: isRTL ? "لا" : "No" },
    {
      value: "no-had-before",
      label: isRTL ? "لا، ولكن حصلت عليها من قبل" : "No, but I held one before",
      submissionLabel: isRTL ? "لا، ولكن حصلت عليها من قبل" : "No, but I held one before",
      shortLabel: isRTL ? "حصلت عليها من قبل" : "Held one before",
    },
  ],
  dnvRegistry: [
    { value: "yes", label: isRTL ? "نعم" : "Yes" },
    { value: "no", label: isRTL ? "لا" : "No" },
    {
      value: "no-can-get",
      label: isRTL ? "لا، ولكن يمكنني استخراجه" : "No, but I can obtain it",
      shortLabel: isRTL ? "يمكن استخراجه" : "Can obtain",
    },
  ],
  dnvDegree: [
    { value: "yes", label: isRTL ? "نعم" : "Yes" },
    { value: "no", label: isRTL ? "لا" : "No" },
    {
      value: "no-can-get",
      label: isRTL ? "لا، ولكن يمكنني استخراجها" : "No, but I can obtain it",
      shortLabel: isRTL ? "يمكن استخراجها" : "Can obtain",
    },
  ],
  nlvIncomeSource: [
    {
      value: "savings",
      label: isRTL ? "مدخرات بنكية / أرصدة كافية" : "Bank savings / liquid assets",
      shortLabel: isRTL ? "مدخرات بنكية" : "Bank Savings",
    },
    {
      value: "passive",
      label: isRTL ? "دخل سلبي (عقارات، أسهم، استثمارات)" : "Passive income (rentals, dividends)",
      shortLabel: isRTL ? "دخل سلبي (عقارات/أسهم)" : "Passive Income",
    },
    {
      value: "pension",
      label: isRTL ? "معاش تقاعدي ثابت" : "Fixed retirement pension",
      shortLabel: isRTL ? "معاش تقاعدي" : "Pension",
    },
    {
      value: "business_remote",
      label: isRTL ? "دخل من شركة خاصة أو عمل عن بُعد" : "Business ownership / remote work",
      shortLabel: isRTL ? "شركة خاصة / عمل عن بُعد" : "Business / Remote Work",
    },
  ],
  nlvSavings: [
    {
      value: "yes",
      label: isRTL ? "نعم" : "Yes",
      submissionLabel: isRTL ? "نعم (30,000 يورو أو أكثر)" : "Yes (€30,000 or more)",
      shortLabel: isRTL ? "نعم (30,000€+)" : "Yes (≥ €30,000)",
    },
    {
      value: "no",
      label: isRTL ? "لا" : "No",
      submissionLabel: isRTL ? "لا (أقل من 30,000 يورو)" : "No (Less than €30,000)",
      shortLabel: isRTL ? "لا (< 30,000€)" : "No (< €30,000)",
    },
    {
      value: "monthly_passive",
      label: isRTL ? "متوفر كدخل شهري ثابت" : "Steady monthly income",
      submissionLabel: isRTL ? "متوفر كدخل شهري ثابت يغطي المبلغ" : "Available as steady monthly passive income",
      shortLabel: isRTL ? "دخل شهري ثابت" : "Steady Monthly Income",
    },
  ],
  nlvFamily: [
    {
      value: "alone",
      label: isRTL ? "بمفردي" : "Alone",
      submissionLabel: isRTL ? "بمفردي (المتقدم الرئيسي)" : "Alone (main applicant)",
    },
    {
      value: "with_spouse",
      label: isRTL ? "مع الزوج / الزوجة فقط" : "With spouse only",
    },
    {
      value: "with_family",
      label: isRTL ? "مع العائلة (الزوج والأبناء)" : "With family (spouse & children)",
    },
  ],
  education: [
    {
      value: "high_school",
      label: isRTL ? "ثانوية عامة / بكالوريا" : "High School Diploma / Baccalaureate",
    },
    {
      value: "middle_school",
      label: isRTL ? "شهادة إعدادية / تعليم أساسي" : "Middle School / Basic Education",
    },
    {
      value: "university",
      label: isRTL ? "خريج جامعة / معهد عالي" : "University Degree / Higher Institute",
    },
    {
      value: "current_student",
      label: isRTL ? "طالب حالياً (سأتخرج هذا العام)" : "Currently a student (graduating this year)",
    },
  ],
  spanishLevel: [
    {
      value: "beginner",
      label: isRTL ? "مبتدئ / لا أتحدث الإسبانية" : "Beginner / Do not speak Spanish",
    },
    {
      value: "intermediate",
      label: isRTL ? "متوسط (A2 - B1)" : "Intermediate (A2 - B1)",
    },
    {
      value: "advanced",
      label: isRTL ? "متقدم / أتقن اللغة (B2 فأعلى)" : "Advanced / Fluent (B2 or above)",
    },
  ],
  fpField: [
    {
      value: "tech",
      label: isRTL
        ? "البرمجة وتكنولوجيا المعلومات والشبكات (DAW / DAM / ASIR)"
        : "Software, IT & Networking (DAW / DAM / ASIR)",
    },
    {
      value: "health",
      label: isRTL ? "التمريض والرعاية الصحية والمختبرات (Sanidad)" : "Nursing, Healthcare & Labs (Sanidad)",
    },
    {
      value: "business",
      label: isRTL
        ? "إدارة الأعمال والمالية والتسويق (Administración y Finanzas)"
        : "Business Admin, Finance & Marketing",
    },
    {
      value: "mechanics_energy",
      label: isRTL ? "الكهرباء والميكانيكا والطاقة المتجددة" : "Electricity, Mechanics & Renewable Energy",
    },
    {
      value: "tourism_hospitality",
      label: isRTL ? "السياحة وفنون الطهي والضيافة" : "Tourism, Culinary Arts & Hospitality",
    },
    { value: "other", label: isRTL ? "تخصص آخر" : "Other" },
    {
      value: "undecided",
      label: isRTL ? "لست متأكداً بعد / أحتاج استشارة" : "Not sure yet / Need academic counseling",
    },
  ],
  studyField: [
    {
      value: "engineering_tech",
      label: isRTL ? "الهندسة وتكنولوجيا المعلومات والذكاء الاصطناعي" : "Engineering, Computer Science & AI",
    },
    {
      value: "business_economics",
      label: isRTL ? "إدارة الأعمال والاقتصاد والتسويق الدولي (ADE)" : "Business Administration, Economics & Marketing",
    },
    {
      value: "health_medicine",
      label: isRTL ? "الطب والعلوم الصحية والتمريض والصيدلة" : "Medicine, Health Sciences, Nursing & Pharmacy",
    },
    {
      value: "spanish_pathway",
      label: isRTL
        ? "دورة لغة إسبانية مكثفة / سنة تحضيرية (Pathway)"
        : "Intensive Spanish Course / University Pathway",
    },
    {
      value: "masters_postgrad",
      label: isRTL ? "الماجستير والدراسات العليا" : "Master's Degree & Postgraduate Studies",
    },
    {
      value: "law_humanities",
      label: isRTL ? "الحقوق والعلوم السياسية والعلاقات الدولية" : "Law, Political Science & International Relations",
    },
    {
      value: "arts_architecture",
      label: isRTL ? "الفنون والتصميم والهندسة المعمارية" : "Architecture, Arts & Design",
    },
    { value: "other", label: isRTL ? "تخصص آخر" : "Other" },
    {
      value: "undecided",
      label: isRTL ? "لست متأكداً بعد / أحتاج استشارة" : "Not sure yet / Need academic guidance",
    },
  ],
  locationFp: [
    { value: "outside_spain", label: isRTL ? "خارج إسبانيا" : "Outside Spain" },
    {
      value: "inside_spain_tourist",
      label: isRTL ? "داخل إسبانيا بتأشيرة شنغن سياحية" : "Inside Spain on Schengen tourist visa",
    },
    {
      value: "inside_spain_arraigo",
      label: isRTL
        ? "داخل إسبانيا (وضع غير نظامي / Arraigo Socioformativo)"
        : "Inside Spain (Irregular / Arraigo Socioformativo)",
    },
    {
      value: "inside_spain_student",
      label: isRTL ? "داخل إسبانيا بإقامة طالب سارية" : "Inside Spain with valid student residence",
    },
  ],
  locationStudy: [
    { value: "outside_spain", label: isRTL ? "خارج إسبانيا" : "Outside Spain" },
    {
      value: "inside_spain_tourist",
      label: isRTL ? "داخل إسبانيا بتأشيرة شنغن سياحية" : "Inside Spain on Schengen tourist visa",
    },
    {
      value: "inside_spain_arraigo",
      label: isRTL ? "داخل إسبانيا (وضع غير نظامي / تسوية)" : "Inside Spain (Irregular / Regularization)",
    },
    {
      value: "inside_spain_student",
      label: isRTL ? "داخل إسبانيا بإقامة طالب سارية" : "Inside Spain with valid student residence",
    },
  ],
  financial: [
    { value: "yes", label: isRTL ? "نعم، متوفر" : "Yes, available" },
    {
      value: "soon",
      label: isRTL ? "يمكنني توفيره قبل التقديم" : "Can provide it before filing",
      submissionLabel: isRTL ? "لا، ولكن يمكنني توفيره قبل موعد التقديم" : "No, but can provide it before filing",
    },
    {
      value: "inquire",
      label: isRTL ? "أستفسر عن التكاليف أولاً" : "Inquiring about costs first",
      submissionLabel: isRTL
        ? "غير متوفر / أستفسر عن التكاليف والشروط أولاً"
        : "Not available / Inquiring about costs first",
    },
  ],
  schengenPurpose: [
    { value: "tourism", label: isRTL ? "سياحة وقضاء عطلة" : "Tourism & Vacation" },
    {
      value: "family_visit",
      label: isRTL ? "زيارة عائلية أو زيارة أصدقاء" : "Visiting Family or Friends",
    },
    {
      value: "business",
      label: isRTL ? "رحلة عمل أو مؤتمر / معرض تجاري" : "Business, Conference or Trade Fair",
    },
    {
      value: "treatment_event",
      label: isRTL ? "علاج أو فعالية / تدريب قصير" : "Medical Treatment, Event or Short Training",
    },
    { value: "other", label: isRTL ? "غرض آخر" : "Other Purpose" },
  ],
  schengenCompanions: [
    { value: "alone", label: isRTL ? "سأسافر بمفردي" : "Traveling Alone" },
    { value: "with_spouse", label: isRTL ? "مع الزوج / الزوجة" : "With Spouse" },
    {
      value: "with_family",
      label: isRTL ? "مع العائلة (الزوج والأبناء)" : "With Family (Spouse & Children)",
    },
    { value: "with_friends", label: isRTL ? "مع أصدقاء أو وفد عمل" : "With Friends or Colleagues" },
  ],
  schengenEmployment: [
    {
      value: "employee",
      label: isRTL ? "موظف بشركة (HR Letter متوفر)" : "Employed (HR Letter available)",
    },
    {
      value: "business_owner",
      label: isRTL ? "صاحب عمل أو شريك (سجل تجاري وبطاقة ضريبية)" : "Business Owner / Partner",
    },
    { value: "freelancer", label: isRTL ? "عمل حر / فريلانسر" : "Self-employed / Freelancer" },
    { value: "student", label: isRTL ? "طالب (مدرسة أو جامعة)" : "Student (School or University)" },
    {
      value: "unemployed_sponsored",
      label: isRTL ? "بدون عمل حالياً / ربة منزل (بوجود ضامن)" : "Unemployed / Homemaker (with sponsor)",
    },
  ],
  quickCountries: [
    { value: isRTL ? "مصر" : "Egypt" },
    { value: isRTL ? "المغرب" : "Morocco" },
    { value: isRTL ? "الجزائر" : "Algeria" },
    { value: isRTL ? "السعودية" : "Saudi Arabia" },
    { value: isRTL ? "الإمارات" : "UAE" },
    { value: isRTL ? "إسبانيا" : "Spain" },
    { value: isRTL ? "تونس" : "Tunisia" },
    { value: isRTL ? "سوريا" : "Syria" },
  ],
  quickAges: [18, 20, 22, 24, 26, 28, 30, 35],
});

const getOptionText = (list, value, prefer = "label") => {
  const match = list.find((item) => item.value === value);
  if (!match) return value || "";
  if (prefer === "shortLabel") return match.shortLabel || match.submissionLabel || match.label;
  if (prefer === "submissionLabel") return match.submissionLabel || match.label;
  return match.label;
};

const INPUT_BASE =
  "w-full h-11 px-4 text-[13px] rounded-lg bg-white text-[#032C48] border transition-colors outline-none focus:border-[#F15F22] focus-visible:ring-2 focus-visible:ring-[#F15F22]/30 placeholder:text-xs placeholder:font-normal placeholder:text-[#64748B]";

function RadioOptionGroup({
  name,
  legend,
  required = true,
  options,
  value,
  onChange,
  error,
  hint,
  columns = 2,
}) {
  const isInlineRow = columns === 3 || options.length === 2;
  const layoutClass = isInlineRow
    ? "flex flex-wrap items-center gap-x-7 gap-y-2 pt-1"
    : "grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-1";
  const errorId = `${name}-error`;

  return (
    <fieldset className="space-y-2.5 min-w-0" aria-describedby={error ? errorId : undefined}>
      <legend className="block text-xs sm:text-sm font-bold text-[#032C48] leading-snug mb-0.5">
        {legend} {required && <span className="text-[#F15F22]">*</span>}
      </legend>
      {hint && <p className="text-xs text-[#475569] leading-relaxed">{hint}</p>}
      <div className={layoutClass}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <label
              key={opt.value}
              className="relative inline-flex items-center gap-2.5 py-1 cursor-pointer select-none group text-start has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#F15F22]/40 has-[:focus-visible]:rounded-[5px]"
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={isSelected}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center shrink-0 transition-colors ${
                  isSelected
                    ? "bg-[#F15F22] border-[#F15F22] text-white"
                    : "bg-white border-[#94A3B8] group-hover:border-[#F15F22]"
                }`}
              >
                {isSelected && <Check className="w-3 h-3 stroke-[3] text-white" />}
              </span>
              <span
                className={`text-xs sm:text-[13px] leading-snug transition-colors ${
                  isSelected
                    ? "font-bold text-[#032C48]"
                    : "font-medium text-[#032C48]/85 group-hover:text-[#032C48]"
                }`}
              >
                {opt.label}
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-600 font-medium pt-0.5">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Contact() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const prefersReducedMotion = useReducedMotion();

  const [searchParams] = useSearchParams();
  const rawService = searchParams.get("service") || "";

  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    service: normalizeServiceKey(rawService),
  }));
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState({});
  const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const dropdownRef = useRef(null);
  const serviceBtnRef = useRef(null);
  const options = useMemo(() => getOptions(isRTL), [isRTL]);

  useEffect(() => {
    const s = searchParams.get("service");
    if (s) {
      setForm((prev) => ({ ...prev, service: normalizeServiceKey(s) }));
    }
  }, [searchParams]);

  // Keep Contact strictly in light mode without forcing dark mode on unmount
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    root.classList.add("contact-active");
    root.classList.remove("dark");
    root.classList.add("light");
    root.style.colorScheme = "light";
    body.style.colorScheme = "light";
    body.style.backgroundColor = "#F8FAFB";

    return () => {
      root.classList.remove("contact-active");
    };
  }, []);

  const serviceOptions = useMemo(
    () => [
      {
        value: "digital-nomad",
        label: t("services.digitalNomad.title", "إقامة الرحل الرقميين"),
        desc: isRTL
          ? "للعمل عن بُعد لصالح شركات أو عملاء خارج إسبانيا."
          : "For remote employees and freelancers working for companies outside Spain.",
      },
      {
        value: "non-lucrativa",
        label: t("services.nonLucrativa.title", "الإقامة غير الربحية"),
        desc: isRTL
          ? "للإقامة في إسبانيا بالاعتماد على المدخرات أو الدخل السلبي."
          : "Live in Spain on savings or passive income without local employment.",
      },
      {
        value: "study",
        label: t("services.studySpain.title", "الدراسة الجامعية"),
        desc: isRTL
          ? "قبول جامعي وتأشيرة دراسة مع حق العمل حتى 30 ساعة أسبوعياً."
          : "University admission and student visa with up to 30h/week work rights.",
      },
      {
        value: "formacion-profesional",
        label: t("services.formacionProfesional.title", "التكوين المهني (FP)"),
        desc: isRTL
          ? "دراسة التكوين المهني ومعادلة الشهادات والقبول والتأشيرة."
          : "Vocational training admission, degree homologation, and student visa.",
      },
      {
        value: "schengen-visa",
        label: stripFlagEmoji(t("services.schengenVisa.title", isRTL ? "تأشيرة شنغن (مصر)" : "Schengen Visa (Egypt)")),
        desc: isRTL
          ? "تجهيز ملف تأشيرة شنغن متكامل من مصر لجميع دول المنطقة."
          : "Complete Schengen visa file preparation from Egypt.",
      },
      {
        value: "translation",
        label: t("services.translation.title", "الترجمة المحلفة المعتمدة (Traducción Jurada)"),
        desc: isRTL
          ? "ترجمة رسمية معتمدة لدى الوزارات والهيئات الإسبانية والسفارات."
          : "Official MAEC-certified sworn translations accepted across Spain.",
      },
      {
        value: "arraigo-sociolaboral",
        label: t("services.arraigoSociolaboral.title", "تسوية الوضع بالعمل"),
        desc: isRTL
          ? "تسوية الوضع القانوني بعقد عمل وسنتين إقامة داخل إسبانيا."
          : "Regularize legal status with a qualifying job contract.",
      },
      {
        value: "arraigo-socioformativo",
        label: t("services.arraigoSocioformativo.title", "تسوية الوضع بالتكوين المهني"),
        desc: isRTL
          ? "تصريح إقامة عبر التدريب والتأهيل المهني المعتمد."
          : "Residency pathway through accredited vocational training.",
      },
      {
        value: "arraigo-segunda",
        label: t("services.arraigoSegunda.title", "استعادة الإقامة"),
        desc: isRTL
          ? "استعادة تصريح الإقامة والعمل لمن فقدوا وضعهم النظامي."
          : "Second-chance residency for those who lost a prior permit.",
      },
      {
        value: "general",
        label: isRTL ? "استشارة قانونية عامة" : "General Legal Consultation",
        desc: isRTL
          ? "مراجعة أوراقك وتحديد أنسب مسار قانوني لحالتك."
          : "Full legal review to identify the best permit pathway for you.",
      },
    ],
    [t, isRTL]
  );

  const validateSingleField = useCallback(
    (field, value) => {
      if (field === "name") {
        if (!value || value.trim().length < VALIDATION.name.minLength) {
          return t("contact.form.errors.nameShort", "يرجى إدخال حرفين على الأقل");
        }
      }
      if (field === "email") {
        if (!value || !VALIDATION.email.pattern.test(value)) {
          return t("contact.form.errors.emailInvalid", "صيغة البريد الإلكتروني غير صحيحة");
        }
      }
      if (field === "phone") {
        if (value && !VALIDATION.phone.pattern.test(value)) {
          return t("contact.form.errors.phoneInvalid", "رقم الهاتف غير صحيح");
        }
      }
      return "";
    },
    [t]
  );

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!form.service) {
      newErrors.service = isRTL
        ? "يرجى اختيار نوع الخدمة المطلوبة أولاً"
        : "Please select the service you are requesting";
    }

    const nameErr = validateSingleField("name", form.name);
    if (nameErr) newErrors.name = nameErr;

    const emailErr = validateSingleField("email", form.email);
    if (emailErr) newErrors.email = emailErr;

    const phoneErr = validateSingleField("phone", form.phone);
    if (phoneErr) newErrors.phone = phoneErr;

    if (form.service === "digital-nomad") {
      if (!form.currentJob.trim()) {
        newErrors.currentJob = isRTL ? "يرجى تحديد عملك الحالي" : "Please specify your current occupation";
      }
      if (!form.salary3000) newErrors.salary3000 = isRTL ? "يرجى اختيار إجابة" : "Please select an answer";
      if (!form.hasSchengen) newErrors.hasSchengen = isRTL ? "يرجى اختيار إجابة" : "Please select an answer";
      if (!form.hasCommercialRegister) {
        newErrors.hasCommercialRegister = isRTL ? "يرجى اختيار إجابة" : "Please select an answer";
      }
      if (!form.hasDegreeOrExperience) {
        newErrors.hasDegreeOrExperience = isRTL ? "يرجى اختيار إجابة" : "Please select an answer";
      }
    } else if (form.service === "non-lucrativa") {
      if (!form.incomeSource) {
        newErrors.incomeSource = isRTL ? "يرجى تحديد مصدر دخلك الرئيسي" : "Please select your primary source of funds";
      }
      if (!form.savings30000) newErrors.savings30000 = isRTL ? "يرجى اختيار إجابة" : "Please select an answer";
      if (!form.familyMembers) newErrors.familyMembers = isRTL ? "يرجى اختيار إجابة" : "Please select an answer";
    } else if (form.service === "formacion-profesional" || form.service === "study") {
      if (!form.fpEducation) {
        newErrors.fpEducation = isRTL ? "يرجى تحديد آخر مؤهل دراسي" : "Please select your highest qualification";
      }
      if (!String(form.fpEducationCountry).trim()) {
        newErrors.fpEducationCountry = isRTL
          ? "يرجى تحديد الدولة التي حصلت منها على المؤهل"
          : "Please enter or select the country of your qualification";
      }
      if (!form.fpAge || String(form.fpAge).trim() === "") {
        newErrors.fpAge = isRTL ? "يرجى إدخال عمرك" : "Please enter your age";
      } else {
        const ageNum = parseInt(form.fpAge, 10);
        if (Number.isNaN(ageNum) || ageNum < 15 || ageNum > 80) {
          newErrors.fpAge = isRTL
            ? "يرجى إدخال عمر صحيح (بين 15 و 80 عاماً)"
            : "Please enter a valid age (between 15 and 80)";
        }
      }
      if (!form.fpSpanishLevel) {
        newErrors.fpSpanishLevel = isRTL ? "يرجى تحديد مستواك في الإسبانية" : "Please select your Spanish level";
      }
      if (form.service === "formacion-profesional" && !form.fpField) {
        newErrors.fpField = isRTL ? "يرجى اختيار التخصص المطلوب" : "Please select your desired field";
      }
      if (form.service === "study" && !form.studyField) {
        newErrors.studyField = isRTL ? "يرجى اختيار التخصص الجامعي المطلوب" : "Please select your desired degree field";
      }
      if (!form.fpLocation) {
        newErrors.fpLocation = isRTL ? "يرجى تحديد مكان تواجدك الحالي" : "Please select your current location";
      }
      if (!form.fpFinancial) {
        newErrors.fpFinancial = isRTL ? "يرجى تحديد موقف الملاءة المالية" : "Please select your financial status";
      }
    } else if (form.service === "schengen-visa") {
      if (!form.schengenPurpose) {
        newErrors.schengenPurpose = isRTL ? "يرجى تحديد الغرض من السفر" : "Please select your purpose of travel";
      }
      if (!form.schengenCompanions) {
        newErrors.schengenCompanions = isRTL ? "يرجى تحديد المرافقين في السفر" : "Please select travel companions";
      }
      if (!form.schengenEmployment) {
        newErrors.schengenEmployment = isRTL ? "يرجى تحديد وضعك الوظيفي" : "Please select your employment status";
      }
    } else if (!form.message || form.message.trim().length < VALIDATION.message.minLength) {
      newErrors.message = t("contact.form.errors.messageShort", "التفاصيل قصيرة جداً، نرجو التوضيح أكثر");
    }

    setErrors(newErrors);
    return newErrors;
  }, [form, isRTL, t, validateSingleField]);

  const buildSubmissionPayload = useCallback(() => {
    const serviceLabel = form.service
      ? serviceOptions.find((opt) => opt.value === form.service)?.label || ""
      : "";
    const notes = form.message?.trim() || "";
    let compiledMessage = form.message || "";
    let digitalNomadDetails = null;
    let nonLucrativaDetails = null;
    let vocationalTrainingDetails = null;
    let studyDetails = null;
    let schengenVisaDetails = null;

    if (form.service === "digital-nomad") {
      const salaryText =
        form.salary3000 === "yes"
          ? isRTL
            ? "نعم (3,001 يورو أو أكثر شهرياً)"
            : "Yes (€3,001 or more/month)"
          : isRTL
          ? "لا (أقل من 3,001 يورو شهرياً)"
          : "No (Less than €3,001/month)";
      const schengenText = getOptionText(options.dnvSchengen, form.hasSchengen, "submissionLabel");
      const regText = getOptionText(options.dnvRegistry, form.hasCommercialRegister, "submissionLabel");
      const degText = getOptionText(options.dnvDegree, form.hasDegreeOrExperience, "submissionLabel");

      const parts = [
        `• العمل الحالي: ${form.currentJob}`,
        `• الراتب الحالي 3,001 يورو أو أكثر: ${salaryText}`,
        `• تأشيرة شنغن سارية: ${schengenText}`,
        `• سجل تجاري فردي أو تسجيل نقابة: ${regText}`,
        `• شهادة جامعية أو خبرة 5 سنوات من العمل الحالي: ${degText}`,
      ];
      if (notes) parts.push(`• ملاحظات إضافية: ${notes}`);
      compiledMessage = parts.join("\n");

      digitalNomadDetails = {
        currentJob: form.currentJob,
        salary3000: form.salary3000 === "yes" ? (isRTL ? "نعم (3,001€+)" : "Yes (€3,001+)") : isRTL ? "لا" : "No",
        hasSchengen: getOptionText(options.dnvSchengen, form.hasSchengen, "shortLabel"),
        hasCommercialRegister: getOptionText(options.dnvRegistry, form.hasCommercialRegister, "shortLabel"),
        hasDegreeOrExperience: getOptionText(options.dnvDegree, form.hasDegreeOrExperience, "shortLabel"),
        notes,
      };
    } else if (form.service === "non-lucrativa") {
      const sourceText = getOptionText(options.nlvIncomeSource, form.incomeSource);
      const savingsText = getOptionText(options.nlvSavings, form.savings30000, "submissionLabel");
      const familyText = getOptionText(options.nlvFamily, form.familyMembers, "submissionLabel");

      const parts = [
        `• مصدر الدخل أو الأموال: ${sourceText}`,
        `• رصيد بنكي / دخل 30,000€ أو أكثر: ${savingsText}`,
        `• أفراد الأسرة المرافقون: ${familyText}`,
      ];
      if (notes) parts.push(`• ملاحظات إضافية: ${notes}`);
      compiledMessage = parts.join("\n");

      nonLucrativaDetails = {
        incomeSource: form.incomeSource,
        incomeSourceLabel: getOptionText(options.nlvIncomeSource, form.incomeSource, "shortLabel"),
        savings30000: getOptionText(options.nlvSavings, form.savings30000, "shortLabel"),
        familyMembers: getOptionText(options.nlvFamily, form.familyMembers),
        notes,
      };
    } else if (form.service === "formacion-profesional" || form.service === "study") {
      const isStudy = form.service === "study";
      const eduText = getOptionText(options.education, form.fpEducation);
      const ageText = form.fpAge ? (isRTL ? `${form.fpAge} سنة` : `${form.fpAge} years old`) : "";
      const spanishText = getOptionText(options.spanishLevel, form.fpSpanishLevel);
      const fieldVal = isStudy ? form.studyField : form.fpField;
      const fieldCustom = isStudy ? form.studyFieldCustom : form.fpFieldCustom;
      const fieldList = isStudy ? options.studyField : options.fpField;
      const fieldBase = getOptionText(fieldList, fieldVal);
      const fieldText = fieldVal === "other" && fieldCustom ? `${fieldBase} (${fieldCustom})` : fieldBase;
      const locList = isStudy ? options.locationStudy : options.locationFp;
      const locText = getOptionText(locList, form.fpLocation);
      const finText = getOptionText(options.financial, form.fpFinancial, "submissionLabel");

      const parts = [
        `• المؤهل الدراسي الحالي: ${eduText}`,
        `• دولة صدور المؤهل: ${form.fpEducationCountry}`,
        `• العمر: ${ageText}`,
        `• مستوى اللغة الإسبانية: ${spanishText}`,
        isStudy ? `• التخصص الجامعي المرغوب: ${fieldText}` : `• المجال أو التخصص المرغوب (FP): ${fieldText}`,
        `• مكان التواجد الحالي: ${locText}`,
        `• كشف الحساب البنكي والملاءة المالية: ${finText}`,
      ];
      if (notes) parts.push(`• ملاحظات إضافية: ${notes}`);
      compiledMessage = parts.join("\n");

      const detailObj = {
        education: form.fpEducation,
        educationLabel: eduText,
        educationCountry: form.fpEducationCountry || "",
        age: form.fpAge,
        ageLabel: ageText,
        spanishLevel: form.fpSpanishLevel,
        spanishLevelLabel: spanishText,
        field: fieldVal,
        fieldLabel: fieldText,
        fieldCustom: fieldCustom || "",
        location: form.fpLocation,
        locationLabel: locText,
        financial: form.fpFinancial,
        financialLabel: finText,
        notes,
      };
      if (isStudy) studyDetails = detailObj;
      else vocationalTrainingDetails = detailObj;
    } else if (form.service === "schengen-visa") {
      const purposeText = getOptionText(options.schengenPurpose, form.schengenPurpose);
      const companionsText = getOptionText(options.schengenCompanions, form.schengenCompanions);
      const empText = getOptionText(options.schengenEmployment, form.schengenEmployment);

      const parts = [
        `• الغرض الرئيسي من السفر: ${purposeText}`,
        `• المرافقون في السفر: ${companionsText}`,
        `• الوضع المهني والوظيفي: ${empText}`,
      ];
      if (notes) parts.push(`• تفاصيل أو ملاحظات إضافية: ${notes}`);
      compiledMessage = parts.join("\n");

      schengenVisaDetails = {
        purpose: form.schengenPurpose,
        purposeLabel: purposeText,
        companions: form.schengenCompanions,
        companionsLabel: companionsText,
        employment: form.schengenEmployment,
        employmentLabel: empText,
        notes,
      };
    }

    return {
      ...form,
      service: serviceLabel,
      serviceKey: form.service,
      message: compiledMessage,
      digitalNomadDetails,
      nonLucrativaDetails,
      vocationalTrainingDetails,
      studyDetails,
      schengenVisaDetails,
      created_at: new Date().toISOString(),
      created_date: new Date().toISOString(),
      marketingConsent: Boolean(form.marketingConsent),
      trafficSource: getTrafficAttribution(),
    };
  }, [form, isRTL, options, serviceOptions]);

  const focusFirstError = useCallback((errorMap) => {
    const firstKey = Object.keys(errorMap)[0];
    if (!firstKey) return;
    requestAnimationFrame(() => {
      const el =
        document.getElementById(firstKey) ||
        document.querySelector(`[name="${firstKey}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus?.({ preventScroll: true });
      }
    });
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const validationErrors = validateForm();
      if (Object.keys(validationErrors).length > 0) {
        toast.error(t("contact.form.toast.validation", "يرجى مراجعة الحقول المطلوبة"));
        focusFirstError(validationErrors);
        return;
      }

      setLoading(true);
      try {
        await api.submissions.create(buildSubmissionPayload());
        trackFormSubmit("contact_form");
        setSent(true);
        toast.success(t("contact.form.toast.success", "تم إرسال رسالتك بنجاح"));
        setForm({ ...INITIAL_FORM });
        setErrors({});
        setTimeout(() => setSent(false), 5000);
      } catch {
        toast.error(t("contact.form.toast.error", "عذراً، حدث خطأ. يرجى المحاولة لاحقاً"));
      }
      setLoading(false);
    },
    [buildSubmissionPayload, focusFirstError, t, validateForm]
  );

  const handleFieldChange = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  }, []);

  const handleBlur = useCallback(
    (field) => {
      const msg = validateSingleField(field, form[field]);
      if (msg) setErrors((prev) => ({ ...prev, [field]: msg }));
    },
    [form, validateSingleField]
  );

  // Close service dropdown on click outside or Escape
  useEffect(() => {
    if (!serviceDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setServiceDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setServiceDropdownOpen(false);
        serviceBtnRef.current?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % serviceOptions.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev <= 0 ? serviceOptions.length - 1 : prev - 1));
      } else if (e.key === "Enter" && highlightedIndex >= 0) {
        e.preventDefault();
        handleFieldChange("service", serviceOptions[highlightedIndex].value);
        setServiceDropdownOpen(false);
        serviceBtnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [serviceDropdownOpen, highlightedIndex, serviceOptions, handleFieldChange]);

  const toggleDropdown = () => {
    setServiceDropdownOpen((prev) => {
      const next = !prev;
      if (next) {
        const idx = serviceOptions.findIndex((opt) => opt.value === form.service);
        setHighlightedIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  const whatsappUrl = getWhatsAppUrl("default", isRTL);
  const selectedServiceOption = serviceOptions.find((opt) => opt.value === form.service);

  const contactSchema = useMemo(
    () => [
      {
        "@type": "LocalBusiness",
        name: "CrossWorld",
        image: "https://www.crossworldspain.com/images/logo-official-brand.png",
        telephone: "+34624783598",
        email: "info@crossworldspain.com",
        url: "https://www.crossworldspain.com",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Av. de los Pirineos, 9",
          postalCode: "28703",
          addressLocality: "San Sebastián de los Reyes",
          addressRegion: "Madrid",
          addressCountry: "ES",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 40.5475,
          longitude: -3.6092,
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "10:00",
          closes: "19:00",
        },
        priceRange: "€€",
        sameAs: [
          "https://www.facebook.com/crossworldspain/",
          "https://www.instagram.com/crossworld.spain",
        ],
      },
      {
        "@type": "ContactPage",
        name: isRTL ? "تواصل مع CrossWorld" : "Contact CrossWorld",
        description: isRTL
          ? "تواصل مع فريق CrossWorld المتخصص في الهجرة والإقامة القانونية في إسبانيا"
          : "Get in touch with CrossWorld specialists for legal residency and immigration in Spain",
        mainEntity: {
          "@type": "Organization",
          name: "CrossWorld",
          url: "https://www.crossworldspain.com",
        },
      },
    ],
    [isRTL]
  );

  const isTailoredService = [
    "digital-nomad",
    "non-lucrativa",
    "formacion-profesional",
    "study",
    "schengen-visa",
  ].includes(form.service);

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      style={{ colorScheme: "light" }}
      className={`bg-[#F8FAFB] text-[#032C48] min-h-screen contact-page overflow-x-clip ${
        isRTL ? "font-cairo" : "font-heading"
      }`}
    >
      <SEO
        titleKey="seo.contact.title"
        descriptionKey="seo.contact.description"
        image="/images/logo-official-brand.png"
        schema={contactSchema}
      />

      {/* 1. Hero Section */}
      <section className="relative bg-[#032C48] border-b border-[#E2E8F0] pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-10 lg:pb-12 h-[260px] sm:h-[290px] lg:h-[320px] flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <picture>
            <source
              media="(max-width: 640px)"
              srcSet="/images/contact-hero-asymmetric-mobile.webp"
              type="image/webp"
            />
            <source srcSet="/images/contact-hero-asymmetric.webp" type="image/webp" />
            <img
              src="/images/contact-hero-asymmetric.jpg"
              alt=""
              width="1200"
              height="670"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-[center_26%] rtl:scale-x-100 ltr:-scale-x-100"
            />
          </picture>
          <div className="absolute inset-0 bg-[#021A2B]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#021A2B]/90 via-[#032C48]/55 to-[#032C48]/25" />
          <div className="absolute inset-0 rtl:bg-gradient-to-l rtl:from-[#021A2B]/90 rtl:via-[#032C48]/65 rtl:to-transparent ltr:bg-gradient-to-r ltr:from-[#021A2B]/90 ltr:via-[#032C48]/65 ltr:to-transparent" />
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <nav aria-label="Breadcrumb">
              <ol className="inline-flex flex-wrap items-center gap-2 text-xs text-white/95 bg-[#021A2B]/80 px-3 py-1.5 rounded-lg border border-white/15">
                <li className="flex items-center gap-1.5">
                  <Link
                    to={`/${currentLang}/`}
                    className="hover:text-[#F15F22] transition-colors inline-flex items-center gap-1.5 font-medium focus-visible:outline-none focus-visible:text-[#F15F22]"
                  >
                    <Home className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isRTL ? "الرئيسية" : "Home"}</span>
                  </Link>
                  <span aria-hidden="true" className="opacity-45">
                    /
                  </span>
                </li>
                <li>
                  <span aria-current="page" className="font-bold text-white">
                    {isRTL ? "تواصل معنا" : "Contact Us"}
                  </span>
                </li>
              </ol>
            </nav>
          </div>

          <div className="max-w-xl space-y-2 text-start">
            <h1
              className={`text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight text-white leading-[1.2] ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {isRTL ? "تواصل معنا" : "Contact Us"}
            </h1>
            <p className="text-[13px] sm:text-[15px] text-white/85 leading-[1.5] font-normal max-w-md sm:max-w-xl">
              {isRTL
                ? "استشارات قانونية مباشرة وفحص ملفات الإقامة والتأشيرات من مكتبنا في مدريد."
                : "Direct legal consultation and residency file evaluation from our Madrid office."}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Main Content */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Form Column */}
            <div className="lg:col-span-7">
              <div
                style={{ colorScheme: "light", backgroundColor: "#ffffff" }}
                className="bg-white p-6 sm:p-8 lg:p-10 rounded-lg border border-[#E2E8F0]"
              >
                <div className="mb-7 pb-6 border-b border-[#E2E8F0]">
                  <h2
                    className={`text-2xl sm:text-[28px] font-black text-[#032C48] leading-tight mb-2 ${
                      isRTL ? "font-cairo" : "font-heading"
                    }`}
                  >
                    {t("contact.form.title", "احجز استشارتك المجانية")}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed font-normal">
                    {t(
                      "contact.form.subtitle",
                      "املأ النموذج وسيقوم فريقنا بدراسة ملفك والتواصل معك خلال 24 ساعة عمل."
                    )}
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  style={{ colorScheme: "light" }}
                  className="space-y-6 contact-form-light"
                  noValidate
                  data-mcp-action="contact"
                  data-mcp-description="احجز استشارتك المجانية للهجرة والإقامة في إسبانيا"
                  name="contact_consultation_form"
                  aria-label={isRTL ? "نموذج حجز الاستشارة المجانية" : "Free Consultation Booking Form"}
                >
                  <input type="hidden" name="service" value={form.service} />

                  {/* Step 1: Service Selection */}
                  <div className="relative" ref={dropdownRef}>
                    <label
                      htmlFor="service"
                      className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                    >
                      {t("contact.form.service", "نوع الخدمة أو الإقامة المطلوبة")}{" "}
                      <span className="text-[#F15F22]">*</span>
                    </label>
                    <button
                      ref={serviceBtnRef}
                      type="button"
                      id="service"
                      onClick={toggleDropdown}
                      aria-expanded={serviceDropdownOpen}
                      aria-haspopup="listbox"
                      aria-controls="service-listbox"
                      aria-invalid={Boolean(errors.service)}
                      aria-describedby={errors.service ? "service-error" : undefined}
                      style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                      className={`w-full h-11 px-4 text-[13px] rounded-lg bg-white text-[#032C48] border transition-colors flex items-center justify-between outline-none focus:border-[#F15F22] focus-visible:ring-2 focus-visible:ring-[#F15F22]/30 text-start cursor-pointer ${
                        errors.service ? "border-red-500 bg-red-50/20" : "border-[#CBD5E1] hover:border-[#032C48]/50"
                      }`}
                    >
                      <span
                        className={
                          selectedServiceOption ? "font-bold text-[#032C48] truncate" : "text-xs text-[#64748B] font-normal truncate"
                        }
                      >
                        {selectedServiceOption
                          ? selectedServiceOption.label
                          : isRTL
                          ? "اختر نوع الخدمة التي تطلبها..."
                          : "Select the service you need..."}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#475569] shrink-0 ms-2 transition-transform duration-200 ${
                          serviceDropdownOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {errors.service && (
                      <p id="service-error" role="alert" className="text-xs text-red-600 mt-1.5 font-medium">
                        {errors.service}
                      </p>
                    )}

                    <AnimatePresence>
                      {serviceDropdownOpen && (
                        <motion.ul
                          id="service-listbox"
                          role="listbox"
                          aria-labelledby="service"
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                          transition={{ duration: 0.14 }}
                          style={{ backgroundColor: "#ffffff" }}
                          className="absolute top-full inset-x-0 mt-1.5 bg-white rounded-lg border border-[#E2E8F0] shadow-lg z-50 overflow-hidden max-h-[380px] sm:max-h-[420px] overflow-y-auto divide-y divide-[#EEF4F8]"
                        >
                          {serviceOptions.map((opt, idx) => {
                            const isSelected = form.service === opt.value;
                            const isHighlighted = highlightedIndex === idx;
                            return (
                              <li key={opt.value} role="option" aria-selected={isSelected}>
                                <button
                                  type="button"
                                  onMouseEnter={() => setHighlightedIndex(idx)}
                                  onClick={() => {
                                    handleFieldChange("service", opt.value);
                                    setServiceDropdownOpen(false);
                                    serviceBtnRef.current?.focus();
                                  }}
                                  className={`w-full px-4 py-3 text-start transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                                    isSelected
                                      ? "bg-[#EEF4F8] text-[#032C48]"
                                      : isHighlighted
                                      ? "bg-[#F8FAFC] text-[#032C48]"
                                      : "text-[#032C48] hover:bg-[#F8FAFC]"
                                  }`}
                                >
                                  <span className="flex flex-col min-w-0">
                                    <span className="text-xs sm:text-sm font-bold leading-snug">{opt.label}</span>
                                    {opt.desc && (
                                      <span className="text-[11px] sm:text-xs text-[#475569] mt-0.5 leading-relaxed">
                                        {opt.desc}
                                      </span>
                                    )}
                                  </span>
                                  {isSelected && (
                                    <Check className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Step 2: Core Contact Details (always visible near the top) */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                        >
                          {t("contact.form.name", "الاسم الكامل")} <span className="text-[#F15F22]">*</span>
                        </label>
                        <input
                          id="name"
                          name="name"
                          autoComplete="name"
                          type="text"
                          value={form.name}
                          onChange={(e) => handleFieldChange("name", e.target.value)}
                          onBlur={() => handleBlur("name")}
                          placeholder={isRTL ? "مثال: محمد أحمد" : "e.g. John Doe"}
                          dir={isRTL ? "rtl" : "ltr"}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "name-error" : undefined}
                          className={`${INPUT_BASE} ${
                            errors.name ? "border-red-500 bg-red-50/20" : "border-[#CBD5E1] hover:border-[#032C48]/50"
                          }`}
                        />
                        {errors.name && (
                          <p id="name-error" role="alert" className="text-xs text-red-600 mt-1.5 font-medium">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                        >
                          {t("contact.form.phone", "رقم الهاتف / واتساب")}{" "}
                          <span className="text-xs font-normal text-[#64748B]">
                            ({isRTL ? "اختياري" : "Optional"})
                          </span>
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          autoComplete="tel"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => handleFieldChange("phone", e.target.value)}
                          onBlur={() => handleBlur("phone")}
                          placeholder="+34 600 000 000"
                          dir="ltr"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? "phone-error" : undefined}
                          className={`${INPUT_BASE} tabular-nums ${
                            errors.phone ? "border-red-500 bg-red-50/20" : "border-[#CBD5E1] hover:border-[#032C48]/50"
                          }`}
                        />
                        {errors.phone && (
                          <p id="phone-error" role="alert" className="text-xs text-red-600 mt-1.5 font-medium">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                      >
                        {t("contact.form.email", "البريد الإلكتروني")} <span className="text-[#F15F22]">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        autoComplete="email"
                        spellCheck={false}
                        type="email"
                        value={form.email}
                        onChange={(e) => handleFieldChange("email", e.target.value)}
                        onBlur={() => handleBlur("email")}
                        placeholder="name@example.com"
                        dir="ltr"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className={`${INPUT_BASE} ${
                          errors.email ? "border-red-500 bg-red-50/20" : "border-[#CBD5E1] hover:border-[#032C48]/50"
                        }`}
                      />
                      {errors.email && (
                        <p id="email-error" role="alert" className="text-xs text-red-600 mt-1.5 font-medium">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Step 3: Tailored Assessment Questions or General Message */}
                  <AnimatePresence mode="wait">
                    {form.service === "digital-nomad" ? (
                      <motion.div
                        key="digital-nomad-fields"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="p-5 sm:p-6 rounded-lg bg-[#EEF4F8] space-y-6"
                      >
                        <div className="pb-3 border-b border-[#032C48]/10">
                          <h3 className="text-sm font-bold text-[#032C48]">
                            {isRTL
                              ? "تقييم أهلية إقامة الرحل الرقميين"
                              : "Digital Nomad Eligibility Assessment"}
                          </h3>
                          <p className="text-xs text-[#475569] mt-1">
                            {isRTL
                              ? "تساعدنا هذه الإجابات على تجهيز تقييم دقيق لحالتك قبل التواصل."
                              : "Helps us prepare an accurate assessment before we reach out."}
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="currentJob"
                            className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                          >
                            {isRTL ? "ما هو عملك الحالي؟" : "What is your current occupation?"}{" "}
                            <span className="text-[#F15F22]">*</span>
                          </label>
                          <input
                            id="currentJob"
                            name="currentJob"
                            autoComplete="organization-title"
                            type="text"
                            value={form.currentJob}
                            onChange={(e) => handleFieldChange("currentJob", e.target.value)}
                            placeholder={
                              isRTL
                                ? "مثال: مبرمج حر، مصمم جرافيك، مدير تسويق..."
                                : "e.g. Software Engineer, Designer, Marketing Manager..."
                            }
                            dir={isRTL ? "rtl" : "ltr"}
                            aria-invalid={Boolean(errors.currentJob)}
                            aria-describedby={errors.currentJob ? "currentJob-error" : undefined}
                            className={`${INPUT_BASE} ${
                              errors.currentJob
                                ? "border-red-500 bg-red-50/20"
                                : "border-[#CBD5E1] hover:border-[#032C48]/50"
                            }`}
                          />
                          {errors.currentJob && (
                            <p id="currentJob-error" role="alert" className="text-xs text-red-600 mt-1.5 font-medium">
                              {errors.currentJob}
                            </p>
                          )}
                        </div>

                        <RadioOptionGroup
                          name="salary3000"
                          legend={
                            isRTL ? (
                              <>
                                هل راتبك الحالي <bdi dir="ltr">3,001 €</bdi> شهرياً أو أكثر؟
                              </>
                            ) : (
                              "Is your current monthly income €3,001 or more?"
                            )
                          }
                          hint={
                            isRTL
                              ? "نصيحة: نوصي بإظهار ما لا يقل عن 3,200 € شهرياً لضمان موافقة سلسة."
                              : "Tip: We recommend showing at least €3,200/month for a smooth approval."
                          }
                          options={options.yesNo}
                          value={form.salary3000}
                          onChange={(val) => handleFieldChange("salary3000", val)}
                          error={errors.salary3000}
                          columns={2}
                        />

                        <RadioOptionGroup
                          name="hasSchengen"
                          legend={isRTL ? "هل لديك تأشيرة شنغن سارية؟" : "Do you have a valid Schengen visa?"}
                          options={options.dnvSchengen}
                          value={form.hasSchengen}
                          onChange={(val) => handleFieldChange("hasSchengen", val)}
                          error={errors.hasSchengen}
                          columns={3}
                        />

                        <RadioOptionGroup
                          name="hasCommercialRegister"
                          legend={
                            isRTL
                              ? "هل لديك سجل تجاري فردي أو تسجيل نقابة؟"
                              : "Do you have a commercial registry or syndicate registration?"
                          }
                          options={options.dnvRegistry}
                          value={form.hasCommercialRegister}
                          onChange={(val) => handleFieldChange("hasCommercialRegister", val)}
                          error={errors.hasCommercialRegister}
                          columns={3}
                        />

                        <RadioOptionGroup
                          name="hasDegreeOrExperience"
                          legend={
                            isRTL
                              ? "هل لديك شهادة جامعية أو خبرة 5 سنوات من عملك الحالي؟"
                              : "Do you have a university degree or 5 years of experience?"
                          }
                          options={options.dnvDegree}
                          value={form.hasDegreeOrExperience}
                          onChange={(val) => handleFieldChange("hasDegreeOrExperience", val)}
                          error={errors.hasDegreeOrExperience}
                          columns={3}
                        />

                        <div>
                          <label htmlFor="message" className="block text-xs font-bold text-[#032C48] mb-1.5">
                            {isRTL ? "ملاحظات أو استفسارات إضافية (اختياري)" : "Additional Notes (Optional)"}
                          </label>
                          <textarea
                            id="message"
                            name="message"
                            rows={2}
                            value={form.message}
                            onChange={(e) => handleFieldChange("message", e.target.value)}
                            placeholder={
                              isRTL ? "أي تفاصيل إضافية تود تزويدنا بها..." : "Any other details you wish to add..."
                            }
                            dir={isRTL ? "rtl" : "ltr"}
                            className="w-full p-3.5 text-[13px] rounded-lg bg-white text-[#032C48] border border-[#CBD5E1] hover:border-[#032C48]/50 transition-colors outline-none focus:border-[#F15F22] focus-visible:ring-2 focus-visible:ring-[#F15F22]/30 placeholder:text-xs placeholder:font-normal placeholder:text-[#64748B] resize-none"
                          />
                        </div>
                      </motion.div>
                    ) : form.service === "non-lucrativa" ? (
                      <motion.div
                        key="non-lucrativa-fields"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="p-5 sm:p-6 rounded-lg bg-[#EEF4F8] space-y-6"
                      >
                        <div className="pb-3 border-b border-[#032C48]/10">
                          <h3 className="text-sm font-bold text-[#032C48]">
                            {isRTL
                              ? "تقييم أهلية الإقامة غير الربحية"
                              : "Non-Lucrative Residency Eligibility"}
                          </h3>
                          <p className="text-xs text-[#475569] mt-1">
                            {isRTL
                              ? "تساعدنا هذه الإجابات على مطابقة ملاءتك المالية مع اشتراطات القنصلية."
                              : "Helps us check your financial solvency against consular thresholds."}
                          </p>
                        </div>

                        <RadioOptionGroup
                          name="incomeSource"
                          legend={
                            isRTL ? "ما هو مصدر دخلك أو أموالك الرئيسي؟" : "What is your primary source of funds?"
                          }
                          options={options.nlvIncomeSource}
                          value={form.incomeSource}
                          onChange={(val) => handleFieldChange("incomeSource", val)}
                          error={errors.incomeSource}
                          columns={2}
                        />

                        <RadioOptionGroup
                          name="savings30000"
                          legend={
                            isRTL ? (
                              <>
                                هل يتوفر لديك رصيد بنكي أو دخل سنوي يعادل <bdi dir="ltr">30,000 €</bdi> أو أكثر؟
                              </>
                            ) : (
                              "Do you have bank savings or annual income of €30,000 or more?"
                            )
                          }
                          options={options.nlvSavings}
                          value={form.savings30000}
                          onChange={(val) => handleFieldChange("savings30000", val)}
                          error={errors.savings30000}
                          columns={3}
                        />

                        <RadioOptionGroup
                          name="familyMembers"
                          legend={
                            isRTL
                              ? "هل تنوي التقديم بمفردك أم برفقة أفراد من أسرتك؟"
                              : "Are you applying alone or with family members?"
                          }
                          options={options.nlvFamily}
                          value={form.familyMembers}
                          onChange={(val) => handleFieldChange("familyMembers", val)}
                          error={errors.familyMembers}
                          columns={3}
                        />

                        <div>
                          <label htmlFor="message" className="block text-xs font-bold text-[#032C48] mb-1.5">
                            {isRTL ? "ملاحظات أو استفسارات إضافية (اختياري)" : "Additional Notes (Optional)"}
                          </label>
                          <textarea
                            id="message"
                            name="message"
                            rows={2}
                            value={form.message}
                            onChange={(e) => handleFieldChange("message", e.target.value)}
                            placeholder={
                              isRTL
                                ? "أي تفاصيل إضافية عن وضعك المالي أو بلد إقامتك..."
                                : "Any extra details about your finances or current country..."
                            }
                            dir={isRTL ? "rtl" : "ltr"}
                            className="w-full p-3.5 text-[13px] rounded-lg bg-white text-[#032C48] border border-[#CBD5E1] hover:border-[#032C48]/50 transition-colors outline-none focus:border-[#F15F22] focus-visible:ring-2 focus-visible:ring-[#F15F22]/30 placeholder:text-xs placeholder:font-normal placeholder:text-[#64748B] resize-none"
                          />
                        </div>
                      </motion.div>
                    ) : form.service === "formacion-profesional" || form.service === "study" ? (
                      <motion.div
                        key={form.service}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="p-5 sm:p-6 rounded-lg bg-[#EEF4F8] space-y-6"
                      >
                        <div className="pb-3 border-b border-[#032C48]/10">
                          <h3 className="text-sm font-bold text-[#032C48]">
                            {form.service === "study"
                              ? isRTL
                                ? "تقييم القبول الجامعي وتأشيرة الطالب"
                                : "University Admission & Student Visa Assessment"
                              : isRTL
                              ? "تقييم دراسة التكوين المهني (FP)"
                              : "Vocational Training (FP) Assessment"}
                          </h3>
                          <p className="text-xs text-[#475569] mt-1">
                            {isRTL
                              ? "تساعدنا هذه التفاصيل على تحديد المعاهد أو الجامعات المناسبة لمؤهلك."
                              : "Helps us match accredited institutions to your academic profile."}
                          </p>
                        </div>

                        <RadioOptionGroup
                          name="fpEducation"
                          legend={
                            isRTL ? "ما هو آخر مؤهل دراسي حصلت عليه؟" : "What is your highest academic qualification?"
                          }
                          options={options.education}
                          value={form.fpEducation}
                          onChange={(val) => handleFieldChange("fpEducation", val)}
                          error={errors.fpEducation}
                          columns={2}
                        />

                        {/* Country */}
                        <div className="space-y-2.5">
                          <label
                            htmlFor="fpEducationCountry"
                            className="block text-xs sm:text-sm font-bold text-[#032C48]"
                          >
                            {isRTL
                              ? "في أي دولة حصلت على هذا المؤهل؟"
                              : "In which country did you obtain this qualification?"}{" "}
                            <span className="text-[#F15F22]">*</span>
                          </label>
                          <input
                            id="fpEducationCountry"
                            name="fpEducationCountry"
                            autoComplete="country-name"
                            type="text"
                            value={form.fpEducationCountry}
                            onChange={(e) => handleFieldChange("fpEducationCountry", e.target.value)}
                            placeholder={
                              isRTL
                                ? "اكتب اسم الدولة (مثال: مصر، المغرب، السعودية...)"
                                : "Enter country (e.g. Egypt, Morocco, Saudi Arabia...)"
                            }
                            dir={isRTL ? "rtl" : "ltr"}
                            aria-invalid={Boolean(errors.fpEducationCountry)}
                            aria-describedby={errors.fpEducationCountry ? "fpEducationCountry-error" : undefined}
                            className={`${INPUT_BASE} h-11 ${
                              errors.fpEducationCountry
                                ? "border-red-500 bg-red-50/20"
                                : "border-[#CBD5E1] hover:border-[#032C48]/50"
                            }`}
                          />
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] text-[#475569] font-medium me-1">
                              {isRTL ? "اختيار سريع:" : "Quick select:"}
                            </span>
                            {options.quickCountries.map((chip) => {
                              const isSelected = form.fpEducationCountry === chip.value;
                              return (
                                <button
                                  key={chip.value}
                                  type="button"
                                  onClick={() => handleFieldChange("fpEducationCountry", chip.value)}
                                  className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                                    isSelected
                                      ? "bg-[#032C48] text-white border-[#032C48] font-bold"
                                      : "bg-white text-[#032C48]/85 border-[#CBD5E1] hover:border-[#032C48]/50"
                                  }`}
                                >
                                  {chip.value}
                                </button>
                              );
                            })}
                          </div>
                          {errors.fpEducationCountry && (
                            <p id="fpEducationCountry-error" role="alert" className="text-xs text-red-600 font-medium">
                              {errors.fpEducationCountry}
                            </p>
                          )}
                        </div>

                        {/* Age */}
                        <div className="space-y-2.5">
                          <label htmlFor="fpAge" className="block text-xs sm:text-sm font-bold text-[#032C48]">
                            {isRTL ? "كم يبلغ عمرك حالياً؟" : "How old are you?"}{" "}
                            <span className="text-[#F15F22]">*</span>
                          </label>
                          <div className="relative max-w-xs">
                            <input
                              id="fpAge"
                              name="fpAge"
                              type="number"
                              min="15"
                              max="80"
                              inputMode="numeric"
                              value={form.fpAge}
                              onChange={(e) => handleFieldChange("fpAge", e.target.value)}
                              placeholder={isRTL ? "أدخل عمرك (مثال: 22)" : "e.g. 22"}
                              dir={isRTL ? "rtl" : "ltr"}
                              aria-invalid={Boolean(errors.fpAge)}
                              aria-describedby={errors.fpAge ? "fpAge-error" : undefined}
                              className={`${INPUT_BASE} h-11 tabular-nums ${isRTL ? "pl-16 text-right" : "pr-16 text-left"} ${
                                errors.fpAge
                                  ? "border-red-500 bg-red-50/20"
                                  : "border-[#CBD5E1] hover:border-[#032C48]/50"
                              }`}
                            />
                            <span
                              aria-hidden="true"
                              className={`absolute inset-y-0 ${
                                isRTL ? "left-3.5" : "right-3.5"
                              } flex items-center text-xs font-semibold text-[#64748B] pointer-events-none`}
                            >
                              {isRTL ? "سنة" : "years"}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] text-[#475569] font-medium me-1">
                              {isRTL ? "اختيار سريع:" : "Quick select:"}
                            </span>
                            {options.quickAges.map((quickAge) => {
                              const isSelected = String(form.fpAge) === String(quickAge);
                              return (
                                <button
                                  key={quickAge}
                                  type="button"
                                  onClick={() => handleFieldChange("fpAge", String(quickAge))}
                                  className={`px-3 py-1.5 text-xs rounded-lg border tabular-nums transition-colors cursor-pointer ${
                                    isSelected
                                      ? "bg-[#032C48] text-white border-[#032C48] font-bold"
                                      : "bg-white text-[#032C48]/85 border-[#CBD5E1] hover:border-[#032C48]/50"
                                  }`}
                                >
                                  {quickAge}
                                </button>
                              );
                            })}
                          </div>
                          {errors.fpAge && (
                            <p id="fpAge-error" role="alert" className="text-xs text-red-600 font-medium">
                              {errors.fpAge}
                            </p>
                          )}
                        </div>

                        <RadioOptionGroup
                          name="fpSpanishLevel"
                          legend={
                            isRTL ? "ما هو مستواك في اللغة الإسبانية حالياً؟" : "What is your current level of Spanish?"
                          }
                          options={options.spanishLevel}
                          value={form.fpSpanishLevel}
                          onChange={(val) => handleFieldChange("fpSpanishLevel", val)}
                          error={errors.fpSpanishLevel}
                          columns={3}
                        />

                        {form.service === "formacion-profesional" ? (
                          <div className="space-y-2.5">
                            <RadioOptionGroup
                              name="fpField"
                              legend={
                                isRTL
                                  ? "ما هو المجال أو التخصص الذي ترغب في دراسته؟"
                                  : "What vocational training field would you like to study?"
                              }
                              options={options.fpField}
                              value={form.fpField}
                              onChange={(val) => handleFieldChange("fpField", val)}
                              error={errors.fpField}
                              columns={2}
                            />
                            {form.fpField === "other" && (
                              <input
                                type="text"
                                value={form.fpFieldCustom}
                                onChange={(e) => handleFieldChange("fpFieldCustom", e.target.value)}
                                placeholder={
                                  isRTL
                                    ? "اكتب التخصص الذي ترغب بدراسته (اختياري)..."
                                    : "Specify your desired field (optional)..."
                                }
                                dir={isRTL ? "rtl" : "ltr"}
                                className={`${INPUT_BASE} h-11 border-[#CBD5E1] hover:border-[#032C48]/50`}
                              />
                            )}
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            <RadioOptionGroup
                              name="studyField"
                              legend={
                                isRTL
                                  ? "ما هو التخصص الأكاديمي الذي ترغب في دراسته؟"
                                  : "What academic field would you like to study?"
                              }
                              options={options.studyField}
                              value={form.studyField}
                              onChange={(val) => handleFieldChange("studyField", val)}
                              error={errors.studyField}
                              columns={2}
                            />
                            {form.studyField === "other" && (
                              <input
                                type="text"
                                value={form.studyFieldCustom}
                                onChange={(e) => handleFieldChange("studyFieldCustom", e.target.value)}
                                placeholder={
                                  isRTL
                                    ? "اكتب التخصص أو البرنامج الأكاديمي المرغوب..."
                                    : "Specify your desired academic program..."
                                }
                                dir={isRTL ? "rtl" : "ltr"}
                                className={`${INPUT_BASE} h-11 border-[#CBD5E1] hover:border-[#032C48]/50`}
                              />
                            )}
                          </div>
                        )}

                        <RadioOptionGroup
                          name="fpLocation"
                          legend={isRTL ? "أين تتواجد حالياً؟" : "Where are you currently located?"}
                          options={form.service === "study" ? options.locationStudy : options.locationFp}
                          value={form.fpLocation}
                          onChange={(val) => handleFieldChange("fpLocation", val)}
                          error={errors.fpLocation}
                          columns={2}
                        />

                        <RadioOptionGroup
                          name="fpFinancial"
                          legend={
                            isRTL ? (
                              <>
                                هل يتوفر لديك كشف حساب بنكي يغطي المعيشة والدراسة (نحو{" "}
                                <bdi dir="ltr">7,000 - 8,000 €</bdi>)؟
                              </>
                            ) : (
                              "Do you or a parent guarantor have a bank statement covering living/study costs (~€7,000–€8,000)?"
                            )
                          }
                          options={options.financial}
                          value={form.fpFinancial}
                          onChange={(val) => handleFieldChange("fpFinancial", val)}
                          error={errors.fpFinancial}
                          columns={3}
                        />

                        <div>
                          <label htmlFor="message" className="block text-xs font-bold text-[#032C48] mb-1.5">
                            {isRTL ? "ملاحظات أو استفسارات إضافية (اختياري)" : "Additional Notes (Optional)"}
                          </label>
                          <textarea
                            id="message"
                            name="message"
                            rows={2}
                            value={form.message}
                            onChange={(e) => handleFieldChange("message", e.target.value)}
                            placeholder={
                              form.service === "study"
                                ? isRTL
                                  ? "الجامعة المفضلة أو تفاصيل خطتك الأكاديمية..."
                                  : "Preferred university or academic details..."
                                : isRTL
                                ? "المدينة المفضلة أو أي تفاصيل أخرى..."
                                : "Preferred city or any other details..."
                            }
                            dir={isRTL ? "rtl" : "ltr"}
                            className="w-full p-3.5 text-[13px] rounded-lg bg-white text-[#032C48] border border-[#CBD5E1] hover:border-[#032C48]/50 transition-colors outline-none focus:border-[#F15F22] focus-visible:ring-2 focus-visible:ring-[#F15F22]/30 placeholder:text-xs placeholder:font-normal placeholder:text-[#64748B] resize-none"
                          />
                        </div>
                      </motion.div>
                    ) : form.service === "schengen-visa" ? (
                      <motion.div
                        key="schengen-visa-fields"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="p-5 sm:p-6 rounded-lg bg-[#EEF4F8] space-y-6"
                      >
                        <div className="pb-3 border-b border-[#032C48]/10">
                          <h3 className="text-sm font-bold text-[#032C48]">
                            {isRTL ? "تقييم ملف تأشيرة شنغن (مصر)" : "Schengen Visa Assessment (Egypt)"}
                          </h3>
                          <p className="text-xs text-[#475569] mt-1">
                            {isRTL
                              ? "تساعدنا هذه التفاصيل على مراجعة الأوراق المطلوبة للسفارة بدقة."
                              : "Helps us prepare the exact consular checklist for your trip."}
                          </p>
                        </div>

                        <RadioOptionGroup
                          name="schengenPurpose"
                          legend={isRTL ? "ما هو الغرض الرئيسي من السفر؟" : "What is your main purpose of travel?"}
                          options={options.schengenPurpose}
                          value={form.schengenPurpose}
                          onChange={(val) => handleFieldChange("schengenPurpose", val)}
                          error={errors.schengenPurpose}
                          columns={2}
                        />

                        <RadioOptionGroup
                          name="schengenCompanions"
                          legend={
                            isRTL
                              ? "هل تسافر بمفردك أم بصحبة مرافقين؟"
                              : "Are you traveling alone or with companions?"
                          }
                          options={options.schengenCompanions}
                          value={form.schengenCompanions}
                          onChange={(val) => handleFieldChange("schengenCompanions", val)}
                          error={errors.schengenCompanions}
                          columns={2}
                        />

                        <RadioOptionGroup
                          name="schengenEmployment"
                          legend={
                            isRTL ? "ما هو وضعك الوظيفي أو المهني الحالي؟" : "What is your current employment status?"
                          }
                          options={options.schengenEmployment}
                          value={form.schengenEmployment}
                          onChange={(val) => handleFieldChange("schengenEmployment", val)}
                          error={errors.schengenEmployment}
                          columns={2}
                        />

                        <div>
                          <label htmlFor="message" className="block text-xs font-bold text-[#032C48] mb-1.5">
                            {isRTL ? "ملاحظات أو تفاصيل إضافية (اختياري)" : "Additional Notes (Optional)"}
                          </label>
                          <textarea
                            id="message"
                            name="message"
                            rows={2}
                            value={form.message}
                            onChange={(e) => handleFieldChange("message", e.target.value)}
                            placeholder={
                              isRTL
                                ? "الدولة المستهدفة أو تاريخ السفر التقريبي..."
                                : "Target country or approximate travel dates..."
                            }
                            dir={isRTL ? "rtl" : "ltr"}
                            className="w-full p-3.5 text-[13px] rounded-lg bg-white text-[#032C48] border border-[#CBD5E1] hover:border-[#032C48]/50 transition-colors outline-none focus:border-[#F15F22] focus-visible:ring-2 focus-visible:ring-[#F15F22]/30 placeholder:text-xs placeholder:font-normal placeholder:text-[#64748B] resize-none"
                          />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="general-message"
                        initial={prefersReducedMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14 }}
                      >
                        <label
                          htmlFor="message"
                          className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                        >
                          {t("contact.form.message", "تفاصيل الاستفسار أو الوضع الحالي")}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={4}
                          value={form.message}
                          onChange={(e) => handleFieldChange("message", e.target.value)}
                          placeholder={
                            isRTL
                              ? "اذكر باختصار طبيعة عملك أو دخلك أو مدة إقامتك الحالية في إسبانيا..."
                              : "Briefly describe your situation, income, or residency goals..."
                          }
                          dir={isRTL ? "rtl" : "ltr"}
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby={errors.message ? "message-error" : undefined}
                          className={`w-full p-3.5 text-[13px] rounded-lg bg-white text-[#032C48] border transition-colors outline-none focus:border-[#F15F22] focus-visible:ring-2 focus-visible:ring-[#F15F22]/30 placeholder:text-xs placeholder:font-normal placeholder:text-[#64748B] resize-none ${
                            errors.message
                              ? "border-red-500 bg-red-50/20"
                              : "border-[#CBD5E1] hover:border-[#032C48]/50"
                          }`}
                        />
                        {errors.message && (
                          <p id="message-error" role="alert" className="text-xs text-red-600 mt-1.5 font-medium">
                            {errors.message}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* GDPR Unchecked Opt-In Consent */}
                  <div className="pt-1">
                    <label
                      htmlFor="marketingConsent"
                      className="flex items-start gap-2.5 cursor-pointer select-none group"
                    >
                      <span className="relative flex items-center justify-center mt-0.5 shrink-0">
                        <input
                          id="marketingConsent"
                          name="marketingConsent"
                          type="checkbox"
                          checked={Boolean(form.marketingConsent)}
                          onChange={(e) => handleFieldChange("marketingConsent", e.target.checked)}
                          className="sr-only peer"
                        />
                        <span
                          aria-hidden="true"
                          className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#F15F22]/40 ${
                            form.marketingConsent
                              ? "bg-[#F15F22] border-[#F15F22] text-white"
                              : "bg-white border-[#94A3B8] group-hover:border-[#F15F22]"
                          }`}
                        >
                          {form.marketingConsent && <Check className="w-3 h-3 stroke-[3] text-white" />}
                        </span>
                      </span>
                      <span className="text-xs sm:text-[13px] text-[#475569] group-hover:text-[#032C48] leading-relaxed transition-colors">
                        {isRTL
                          ? "أوافق على استلام التحديثات القانونية وعروض خدمات الهجرة عبر البريد الإلكتروني (اختياري)."
                          : "I agree to receive legal updates, immigration news, and service offers by email (optional)."}
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading || sent}
                    className={`w-full min-h-[48px] py-3.5 px-6 rounded-lg font-bold text-sm sm:text-base transition-[background-color,transform] duration-200 flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]/40 ${
                      sent
                        ? "bg-emerald-600 text-white cursor-default"
                        : "bg-[#F15F22] hover:bg-[#d94f18] text-white cursor-pointer active:scale-[0.99]"
                    } disabled:opacity-75`}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        <span>{t("contact.form.sending", "جاري إرسال الطلب...")}</span>
                      </>
                    ) : sent ? (
                      <>
                        <CheckCircle className="w-5 h-5" aria-hidden="true" />
                        <span>{t("contact.form.sent", "تم الإرسال بنجاح! سنتواصل معك قريباً")}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {isTailoredService
                            ? isRTL
                              ? "أرسل بيانات التقييم المجاني"
                              : "Request Free Assessment"
                            : t("contact.form.submit", "احجز استشارتك المجانية")}
                        </span>
                        <Send className="w-4 h-4 rtl:-scale-x-100" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-xs text-[#475569] pt-1 text-center">
                    <ShieldCheck className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
                    <span>
                      {isRTL
                        ? "معلوماتك محمية وسرية وفقاً للائحة حماية البيانات العامة في الاتحاد الأوروبي (GDPR)."
                        : "Your data is strictly confidential and protected under EU GDPR."}
                    </span>
                  </div>
                </form>
              </div>
            </div>

            {/* Sidebar Column */}
            <aside className="lg:col-span-5 space-y-6">
              {/* Card 1: Madrid Headquarters */}
              <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E2E8F0] space-y-4">
                <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#E2E8F0]">
                  <div className="w-9 h-9 rounded-lg bg-[#EEF4F8] flex items-center justify-center text-[#F15F22] shrink-0">
                    <Building2 className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-[#032C48]">
                    {isRTL ? "مكتب مدريد الرئيسي" : "Madrid Official Office"}
                  </h3>
                </div>

                <div className="space-y-3.5 text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1 min-w-0">
                      <p className="font-semibold text-[#032C48]" dir="ltr">
                        {CONTACT.address}
                      </p>
                      {CONTACT.googleMapsUrl && (
                        <a
                          href={CONTACT.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#F15F22] hover:text-[#d94f18] hover:underline font-bold text-xs"
                        >
                          <span>{isRTL ? "عرض الموقع على خرائط Google" : "View on Google Maps"}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-3 border-t border-[#E2E8F0]">
                    <Clock className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
                    <div>
                      <span className="font-semibold text-[#032C48]">
                        {isRTL ? "ساعات العمل: " : "Office Hours: "}
                      </span>
                      <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-3 border-t border-[#E2E8F0]">
                    <Phone className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-[#032C48]">{isRTL ? "رقم الهاتف:" : "Phone:"}</span>
                      <a
                        href={`tel:${CONTACT.whatsapp.replace(/\s/g, "")}`}
                        dir="ltr"
                        className="text-[#032C48] hover:text-[#F15F22] transition-colors font-medium tabular-nums"
                      >
                        {CONTACT.whatsapp.replace(/^(\+\d{2})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4")}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-3 border-t border-[#E2E8F0]">
                    <Mail className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      <span className="font-semibold text-[#032C48]">
                        {isRTL ? "البريد الرسمي:" : "Official Email:"}
                      </span>
                      <a
                        href={`mailto:${CONTACT.email}`}
                        dir="ltr"
                        className="text-[#032C48] hover:text-[#F15F22] transition-colors font-medium break-all"
                      >
                        {CONTACT.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: WhatsApp Direct Contact */}
              <ScrollReveal
                y={14}
                rootMargin="100px 0px"
                className="bg-[#032C48] text-white p-6 sm:p-8 rounded-lg relative overflow-hidden"
              >
                <div
                  className="absolute -bottom-10 ltr:-right-6 rtl:-left-6 w-36 h-36 opacity-[0.08] pointer-events-none select-none"
                  aria-hidden="true"
                >
                  <img
                    src="/images/logostencil.svg"
                    alt=""
                    width="144"
                    height="144"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="relative z-10 space-y-4">
                  <h3 className="text-lg font-bold text-white leading-snug">
                    {isRTL ? "هل تفضل التواصل عبر واتساب؟" : "Prefer Instant WhatsApp Chat?"}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-normal">
                    {isRTL
                      ? "تواصل مباشرة مع فريقنا في مدريد لطرح أسئلتك والحصول على رد سريع خلال ساعات العمل."
                      : "Message our Madrid advisors directly for quick answers during office hours."}
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2.5 py-3 px-5 bg-white hover:bg-[#F8FAFC] text-[#032C48] font-bold text-sm transition-colors duration-200 rounded-lg mt-2"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
                    <span>{isRTL ? "تحدث معنا عبر واتساب" : "Chat on WhatsApp"}</span>
                  </a>
                </div>
              </ScrollReveal>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(Contact);
