import { useState, useEffect, memo, useCallback, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
  HelpCircle,
  Phone,
  Home,
} from "lucide-react";
import { toast } from "sonner";
import { CONTACT, VALIDATION } from "@/config/constants";
import { useTranslation } from "react-i18next";
import { getTrafficAttribution } from "@/utils/trafficTracker";
import { trackFormSubmit } from "@/lib/analytics";
import SEO from "../components/SEO";

function Contact() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [searchParams] = useSearchParams();
  const rawService = searchParams.get("service") || "";
  const normalizeServiceKey = (s) => {
    if (!s) return "";
    if (s === "non-lucrative") return "non-lucrativa";
    if (s === "fp" || s === "vocational" || s === "vocational-training") return "formacion-profesional";
    if (s === "estudios" || s === "student" || s === "study-spain" || s === "university-study" || s === "university") return "study";
    if (s === "schengen" || s === "visa-schengen") return "schengen-visa";
    if (s === "translation" || s === "traduccion" || s === "sworn-translation" || s === "traduccion-jurada") return "translation";
    if (s === "regularizacion") return "general";
    return s;
  };
  const initialService = normalizeServiceKey(rawService);

  const [form, setForm] = useState({
    service: initialService,
    currentJob: "",
    salary3000: "",
    hasSchengen: "",
    hasCommercialRegister: "",
    hasDegreeOrExperience: "",
    incomeSource: "",
    savings30000: "",
    familyMembers: "",
    // Vocational Training (FP) & Study in Spain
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
    // Schengen Visa
    schengenPurpose: "",
    schengenCompanions: "",
    schengenEmployment: "",
    name: "",
    phone: "",
    email: "",
    message: "",
    marketingConsent: true,
  });

  // Pre-select service from URL query params if changed
  useEffect(() => {
    const s = searchParams.get("service");
    if (s) {
      setForm((prev) => ({ ...prev, service: normalizeServiceKey(s) }));
    }
  }, [searchParams]);

  // Ensure the entire Contact page and all its form fields are strictly light mode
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
      if (!window.location.pathname.startsWith("/islamworld")) {
        root.classList.remove("light");
        root.classList.add("dark");
        root.style.colorScheme = "dark";
      }
    };
  }, []);

  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState({});
  const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const serviceOptions = useMemo(
    () => [
      {
        value: "digital-nomad",
        label: t("services.digitalNomad.title", "إقامة الرحل الرقميين"),
        desc: t(
          "services.digitalNomad.description",
          "للعمل عن بُعد لصالح شركات أو عملاء خارج إسبانيا."
        ),
      },
      {
        value: "non-lucrativa",
        label: t("services.nonLucrativa.title", "الإقامة غير الربحية"),
        desc: t(
          "services.nonLucrativa.description",
          "للعيش في إسبانيا بالاعتماد على الملاءة المالية."
        ),
      },
      {
        value: "study",
        label: t("services.studySpain.title", "الدراسة الجامعية"),
        desc: t(
          "services.studySpain.description",
          "للدراسة في الجامعات والمعاهد الإسبانية مع تصريح عمل حتى ٣٠ ساعة."
        ),
      },
      {
        value: "formacion-profesional",
        label: t("services.formacionProfesional.title", "التكوين المهني (FP)"),
        desc: t(
          "services.formacionProfesional.description",
          "دراسة التكوين المهني، معادلة الشهادة، القبول وتأشيرة الطالب."
        ),
      },
      {
        value: "schengen-visa",
        label: t("services.schengenVisa.title", "تجهيز ملف شنغن (مصر 🇪🇬)"),
        desc: t(
          "services.schengenVisa.description",
          "تجهيز ملف تأشيرة شنغن احترافي ومتكامل من مصر لجميع دول الشنغن."
        ),
      },
      {
        value: "translation",
        label: t("services.translation.title", "الترجمة المحلفة المعتمدة (Traducción Jurada)"),
        desc: t(
          "services.translation.description",
          "ترجمة رسمية معتمدة من مترجمين محلفين ومعترف بها أمام كافة الهيئات والوزارات الإسبانية والسفارات."
        ),
      },
      {
        value: "arraigo-sociolaboral",
        label: t("services.arraigoSociolaboral.title", "Arraigo Sociolaboral"),
        desc: t(
          "services.arraigoSociolaboral.description",
          "تسوية الوضع القانوني بعقد عمل وسنتين إقامة."
        ),
      },
      {
        value: "arraigo-socioformativo",
        label: t("services.arraigoSocioformativo.title", "Arraigo Socioformativo"),
        desc: t(
          "services.arraigoSocioformativo.description",
          "تصريح إقامة عبر التدريب والتأهيل المهني المعتمد."
        ),
      },
      {
        value: "arraigo-segunda",
        label: t("services.arraigoSegunda.title", "Arraigo Segunda Oportunidad"),
        desc: t(
          "services.arraigoSegunda.description",
          "استعادة تصريح الإقامة والعمل لمن فقدوا وضعهم النظامي."
        ),
      },
      {
        value: "general",
        label: isRTL ? "إستشارة قانونية عامة" : "General Legal Consultation",
        desc: isRTL
          ? "مراجعة كاملة لأوراقك وتحديد أنسب مسار قانوني يناسبك."
          : "Full legal file review to determine your best permit path.",
      },
    ],
    [t, isRTL]
  );

  const validateEmail = useCallback((email) => {
    return VALIDATION.email.pattern.test(email);
  }, []);

  const validatePhone = useCallback((phone) => {
    if (!phone) return true;
    return VALIDATION.phone.pattern.test(phone);
  }, []);

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!form.service) {
      newErrors.service = isRTL
        ? "يرجى اختيار نوع الخدمة المطلوبة أولاً"
        : "Please select the service you are requesting";
    }

    if (form.service === "digital-nomad") {
      if (!form.currentJob || !form.currentJob.trim()) {
        newErrors.currentJob = isRTL
          ? "يرجى تحديد عملك الحالي"
          : "Please specify your current occupation";
      }
      if (!form.salary3000) {
        newErrors.salary3000 = isRTL
          ? "يرجى تحديد إجابة"
          : "Please select an answer";
      }
      if (!form.hasSchengen) {
        newErrors.hasSchengen = isRTL
          ? "يرجى تحديد إجابة"
          : "Please select an answer";
      }
      if (!form.hasCommercialRegister) {
        newErrors.hasCommercialRegister = isRTL
          ? "يرجى تحديد إجابة"
          : "Please select an answer";
      }
      if (!form.hasDegreeOrExperience) {
        newErrors.hasDegreeOrExperience = isRTL
          ? "يرجى تحديد إجابة"
          : "Please select an answer";
      }
    } else if (form.service === "non-lucrativa") {
      if (!form.incomeSource) {
        newErrors.incomeSource = isRTL
          ? "يرجى تحديد مصدر دخلك أو أموالك الرئيسي"
          : "Please select your primary source of funds";
      }
      if (!form.savings30000) {
        newErrors.savings30000 = isRTL
          ? "يرجى تحديد إجابة"
          : "Please select an answer";
      }
      if (!form.familyMembers) {
        newErrors.familyMembers = isRTL
          ? "يرجى تحديد أفراد الأسرة المرافقين"
          : "Please select an answer";
      }
    } else if (form.service === "formacion-profesional" || form.service === "study") {
      if (!form.fpEducation) {
        newErrors.fpEducation = isRTL
          ? "يرجى تحديد آخر مؤهل دراسي حصلت عليه"
          : "Please select your highest academic qualification";
      }
      if (!form.fpEducationCountry || !String(form.fpEducationCountry).trim()) {
        newErrors.fpEducationCountry = isRTL
          ? "يرجى تحديد أو كتابة الدولة التي حصلت منها على المؤهل"
          : "Please specify or select the country where you obtained the qualification";
      }
      if (!form.fpAge || String(form.fpAge).trim() === "") {
        newErrors.fpAge = isRTL
          ? "يرجى إدخال عمرك"
          : "Please enter your age";
      } else {
        const ageNum = parseInt(form.fpAge, 10);
        if (isNaN(ageNum) || ageNum < 15 || ageNum > 80) {
          newErrors.fpAge = isRTL
            ? "يرجى إدخال عمر صحيح (بين 15 و 80 عاماً)"
            : "Please enter a valid age (between 15 and 80)";
        }
      }
      if (!form.fpSpanishLevel) {
        newErrors.fpSpanishLevel = isRTL
          ? "يرجى تحديد مستواك في اللغة الإسبانية حالياً"
          : "Please select your current Spanish language level";
      }
      if (form.service === "formacion-profesional") {
        if (!form.fpField) {
          newErrors.fpField = isRTL
            ? "يرجى تحديد المجال أو التخصص الذي ترغب في دراسته"
            : "Please select your desired field of study";
        }
      } else if (form.service === "study") {
        if (!form.studyField) {
          newErrors.studyField = isRTL
            ? "يرجى تحديد المجال أو التخصص الجامعي المرغوب"
            : "Please select your desired field of study";
        }
      }
      if (!form.fpLocation) {
        newErrors.fpLocation = isRTL
          ? "يرجى تحديد مكان تواجدك الحالي"
          : "Please select your current location";
      }
      if (!form.fpFinancial) {
        newErrors.fpFinancial = isRTL
          ? "يرجى تحديد موقف كشف الحساب البنكي والملاءة المالية"
          : "Please select your financial solvency status";
      }
    } else if (form.service === "schengen-visa") {
      if (!form.schengenPurpose) {
        newErrors.schengenPurpose = isRTL
          ? "يرجى تحديد الغرض الرئيسي من السفر"
          : "Please select your primary purpose of travel";
      }
      if (!form.schengenCompanions) {
        newErrors.schengenCompanions = isRTL
          ? "يرجى تحديد المرافقين في السفر"
          : "Please specify who is traveling with you";
      }
      if (!form.schengenEmployment) {
        newErrors.schengenEmployment = isRTL
          ? "يرجى تحديد وضعك المهني أو الوظيفي الحالي"
          : "Please select your current employment status";
      }
    } else {
      if (!form.message || form.message.trim().length < VALIDATION.message.minLength) {
        newErrors.message = t("contact.form.errors.messageShort", "التفاصيل قصيرة جداً، نرجو التوضيح أكثر");
      }
    }

    if (!form.name || form.name.trim().length < VALIDATION.name.minLength) {
      newErrors.name = t("contact.form.errors.nameShort", "يرجى إدخال حرفين على الأقل");
    }

    if (!form.email || !validateEmail(form.email)) {
      newErrors.email = t("contact.form.errors.emailInvalid", "صيغة البريد الإلكتروني غير صحيحة");
    }

    if (form.phone && !validatePhone(form.phone)) {
      newErrors.phone = t("contact.form.errors.phoneInvalid", "رقم الهاتف غير صحيح");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form, validateEmail, validatePhone, isRTL, t]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!validateForm()) {
        toast.error(t("contact.form.toast.validation", "يرجى مراجعة الحقول المطلوبة"));
        return;
      }

      setLoading(true);
      try {
        const serviceLabel = form.service
          ? serviceOptions.find((opt) => opt.value === form.service)?.label
          : "";

        let compiledMessage = form.message || "";
        if (form.service === "digital-nomad") {
          const salaryText =
            form.salary3000 === "yes"
              ? (isRTL ? "نعم (3,000 يورو أو أكثر شهرياً)" : "Yes (€3,000 or more/month)")
              : (isRTL ? "لا (أقل من 3,000 يورو شهرياً)" : "No (Less than €3,000/month)");

          const schengenText =
            form.hasSchengen === "yes"
              ? (isRTL ? "نعم" : "Yes")
              : form.hasSchengen === "no"
              ? (isRTL ? "لا" : "No")
              : (isRTL ? "لا، ولكن يمكنني استخراجها بسهولة" : "No, but I can easily get it");

          const regText =
            form.hasCommercialRegister === "yes"
              ? (isRTL ? "نعم" : "Yes")
              : form.hasCommercialRegister === "no"
              ? (isRTL ? "لا" : "No")
              : (isRTL ? "لا، ولكن يمكنني استخراجه" : "No, but I can get it");

          const degText =
            form.hasDegreeOrExperience === "yes"
              ? (isRTL ? "نعم" : "Yes")
              : form.hasDegreeOrExperience === "no"
              ? (isRTL ? "لا" : "No")
              : (isRTL ? "لا، ولكن يمكنني استخراجها" : "No, but I can get it");

          const parts = [
            `• العمل الحالي: ${form.currentJob}`,
            `• الراتب الحالي 3000 يورو أو أكثر: ${salaryText}`,
            `• تأشيرة شنجن سارية: ${schengenText}`,
            `• سجل تجاري فردي أو تسجيل نقابة: ${regText}`,
            `• شهادة جامعية أو خبرة 5 سنوات من العمل الحالي: ${degText}`,
          ];
          if (form.message && form.message.trim()) {
            parts.push(`• ملاحظات إضافية: ${form.message.trim()}`);
          }
          compiledMessage = parts.join("\n");
        } else if (form.service === "non-lucrativa") {
          const sourceMap = {
            savings: isRTL ? "مدخرات بنكية / أرصدة كافية" : "Bank savings / liquid assets",
            passive: isRTL ? "دخل سلبي (عقارات، أسهم، استثمارات)" : "Passive income (rentals, dividends, investments)",
            pension: isRTL ? "معاش تقاعدي ثابت" : "Fixed retirement pension",
            business_remote: isRTL ? "دخل من شركة خاصة أو عمل عن بُعد" : "Business ownership or remote work",
          };
          const savingsMap = {
            yes: isRTL ? "نعم (30,000 يورو أو أكثر)" : "Yes (€30,000 or more)",
            no: isRTL ? "لا (أقل من 30,000 يورو)" : "No (Less than €30,000)",
            monthly_passive: isRTL ? "متوفر كدخل شهري ثابت يغطي المبلغ" : "Available as steady monthly passive income",
          };
          const familyMap = {
            alone: isRTL ? "بمفردي (المتقدم الرئيسي)" : "Alone (main applicant)",
            with_spouse: isRTL ? "مع الزوج / الزوجة فقط" : "With spouse only",
            with_family: isRTL ? "مع العائلة (الزوج/الزوجة والأبناء)" : "With family (spouse & children)",
          };

          const sourceText = sourceMap[form.incomeSource] || form.incomeSource;
          const savingsText = savingsMap[form.savings30000] || form.savings30000;
          const familyText = familyMap[form.familyMembers] || form.familyMembers;

          const parts = [
            `• مصدر الدخل أو الأموال: ${sourceText}`,
            `• رصيد بنكي / دخل 30,000€ أو أكثر: ${savingsText}`,
            `• أفراد الأسرة المرافقون: ${familyText}`,
          ];
          if (form.message && form.message.trim()) {
            parts.push(`• ملاحظات إضافية: ${form.message.trim()}`);
          }
          compiledMessage = parts.join("\n");
        } else if (form.service === "formacion-profesional") {
          const educationMap = {
            high_school: isRTL ? "ثانوية عامة / بكالوريا" : "High School Diploma / Baccalaureate",
            middle_school: isRTL ? "شهادة إعدادية / تعليم أساسي" : "Middle School / Basic Education",
            university: isRTL ? "خريج جامعة / معهد عالي" : "University Degree / Higher Institute",
            current_student: isRTL ? "طالب حالياً (سأتخرج هذا العام)" : "Currently a student (graduating this year)",
          };
          const spanishMap = {
            beginner: isRTL ? "مبتدئ / لا أتحدث الإسبانية" : "Beginner / Do not speak Spanish",
            intermediate: isRTL ? "متوسط (A2 - B1)" : "Intermediate (A2 - B1)",
            advanced: isRTL ? "متقدم / أتقن اللغة (B2 فأعلى)" : "Advanced / Fluent (B2 or above)",
          };
          const fieldMap = {
            tech: isRTL ? "البرمجة وتكنولوجيا المعلومات والشبكات (DAW / DAM / ASIR)" : "Software, IT & Networking (DAW / DAM / ASIR)",
            health: isRTL ? "التمريض والرعاية الصحية والمختبرات (Sanidad)" : "Nursing, Healthcare & Labs (Sanidad)",
            business: isRTL ? "إدارة الأعمال والمالية والتسويق (Administración y Finanzas)" : "Business Admin, Finance & Marketing",
            mechanics_energy: isRTL ? "الكهرباء والميكانيكا والطاقة المتجددة" : "Electricity, Mechanics & Renewable Energy",
            tourism_hospitality: isRTL ? "السياحة وفنون الطهي والضيافة" : "Tourism, Culinary Arts & Hospitality",
            other: isRTL ? (form.fpFieldCustom ? `تخصص آخر (${form.fpFieldCustom})` : "تخصص آخر (Other)") : (form.fpFieldCustom ? `Other (${form.fpFieldCustom})` : "Other"),
            undecided: isRTL ? "لست متأكداً بعد / أحتاج استشارة لاختيار التخصص" : "Not sure yet / Need academic counseling",
          };
          const locationMap = {
            outside_spain: isRTL ? "خارج إسبانيا" : "Outside Spain",
            inside_spain_tourist: isRTL ? "داخل إسبانيا بتأشيرة شنغن سياحية" : "Inside Spain on Schengen tourist visa",
            inside_spain_arraigo: isRTL ? "داخل إسبانيا (وضع غير نظامي / تسوية Arraigo Socioformativo)" : "Inside Spain (Irregular / Arraigo Socioformativo)",
            inside_spain_student: isRTL ? "داخل إسبانيا بإقامة طالب سارية (أرغب بالتجديد أو التحويل)" : "Inside Spain with valid student residence",
          };
          const financialMap = {
            yes: isRTL ? "نعم، متوفر" : "Yes, available",
            soon: isRTL ? "لا، ولكن يمكنني توفيره قبل موعد التقديم" : "No, but can provide it before filing",
            inquire: isRTL ? "غير متوفر / أستفسر عن التكاليف والشروط أولاً" : "Not available / Inquiring about costs first",
          };

          const eduText = educationMap[form.fpEducation] || form.fpEducation;
          const countryText = form.fpEducationCountry || "";
          const ageText = form.fpAge
            ? (isRTL ? `${form.fpAge} سنة` : `${form.fpAge} years old`)
            : "";
          const spanishText = spanishMap[form.fpSpanishLevel] || form.fpSpanishLevel;
          const fieldText = fieldMap[form.fpField] || form.fpField;
          const locText = locationMap[form.fpLocation] || form.fpLocation;
          const finText = financialMap[form.fpFinancial] || form.fpFinancial;

          const parts = [
            `• المؤهل الدراسي الحالي: ${eduText}`,
            `• دولة صدور المؤهل: ${countryText}`,
            `• العمر: ${ageText}`,
            `• مستوى اللغة الإسبانية: ${spanishText}`,
            `• المجال أو التخصص المرغوب (FP): ${fieldText}`,
            `• مكان التواجد الحالي: ${locText}`,
            `• كشف الحساب البنكي والملاءة المالية: ${finText}`,
          ];
          if (form.message && form.message.trim()) {
            parts.push(`• ملاحظات إضافية: ${form.message.trim()}`);
          }
          compiledMessage = parts.join("\n");
        } else if (form.service === "study") {
          const educationMap = {
            high_school: isRTL ? "ثانوية عامة / بكالوريا" : "High School Diploma / Baccalaureate",
            middle_school: isRTL ? "شهادة إعدادية / تعليم أساسي" : "Middle School / Basic Education",
            university: isRTL ? "خريج جامعة / معهد عالي" : "University Degree / Higher Institute",
            current_student: isRTL ? "طالب حالياً (سأتخرج هذا العام)" : "Currently a student (graduating this year)",
          };
          const spanishMap = {
            beginner: isRTL ? "مبتدئ / لا أتحدث الإسبانية" : "Beginner / Do not speak Spanish",
            intermediate: isRTL ? "متوسط (A2 - B1)" : "Intermediate (A2 - B1)",
            advanced: isRTL ? "متقدم / أتقن اللغة (B2 فأعلى)" : "Advanced / Fluent (B2 or above)",
          };
          const studyFieldMap = {
            engineering_tech: isRTL ? "الهندسة وتكنولوجيا المعلومات والذكاء الاصطناعي" : "Engineering, Computer Science & AI",
            business_economics: isRTL ? "إدارة الأعمال والاقتصاد والتسويق الدولي (ADE)" : "Business Administration, Economics & Marketing",
            health_medicine: isRTL ? "الطب والعلوم الصحية والتمريض والصيدلة" : "Medicine, Health Sciences, Nursing & Pharmacy",
            spanish_pathway: isRTL ? "كورس لغة إسبانية مكثف / سنة تحضيرية (Pathway)" : "Intensive Spanish Language Course / University Pathway",
            masters_postgrad: isRTL ? "الماجستير والدراسات العليا (بمختلف التخصصات)" : "Master's Degree & Postgraduate Studies",
            law_humanities: isRTL ? "الحقوق والعلوم السياسية والعلاقات الدولية" : "Law, Political Science & International Relations",
            arts_architecture: isRTL ? "الفنون والتصميم والهندسة المعمارية" : "Architecture, Arts & Design",
            other: isRTL ? (form.studyFieldCustom ? `تخصص آخر (${form.studyFieldCustom})` : "تخصص آخر (Other)") : (form.studyFieldCustom ? `Other (${form.studyFieldCustom})` : "Other"),
            undecided: isRTL ? "لست متأكداً بعد / أحتاج استشارة لاختيار التخصص والجامعة" : "Not sure yet / Need university & academic guidance",
          };
          const locationMap = {
            outside_spain: isRTL ? "خارج إسبانيا" : "Outside Spain",
            inside_spain_tourist: isRTL ? "داخل إسبانيا بتأشيرة شنغن سياحية" : "Inside Spain on Schengen tourist visa",
            inside_spain_arraigo: isRTL ? "داخل إسبانيا (وضع غير نظامي / تسوية)" : "Inside Spain (Irregular / Regularization)",
            inside_spain_student: isRTL ? "داخل إسبانيا بإقامة طالب سارية (أرغب بالتجديد أو التحويل)" : "Inside Spain with valid student residence",
          };
          const financialMap = {
            yes: isRTL ? "نعم، متوفر" : "Yes, available",
            soon: isRTL ? "لا، ولكن يمكنني توفيره قبل موعد التقديم" : "No, but can provide it before filing",
            inquire: isRTL ? "غير متوفر / أستفسر عن التكاليف والشروط أولاً" : "Not available / Inquiring about costs first",
          };

          const eduText = educationMap[form.fpEducation] || form.fpEducation;
          const countryText = form.fpEducationCountry || "";
          const ageText = form.fpAge
            ? (isRTL ? `${form.fpAge} سنة` : `${form.fpAge} years old`)
            : "";
          const spanishText = spanishMap[form.fpSpanishLevel] || form.fpSpanishLevel;
          const fieldText = studyFieldMap[form.studyField] || form.studyField;
          const locText = locationMap[form.fpLocation] || form.fpLocation;
          const finText = financialMap[form.fpFinancial] || form.fpFinancial;

          const parts = [
            `• المؤهل الدراسي الحالي: ${eduText}`,
            `• دولة صدور المؤهل: ${countryText}`,
            `• العمر: ${ageText}`,
            `• مستوى اللغة الإسبانية: ${spanishText}`,
            `• التخصص الجامعي المرغوب: ${fieldText}`,
            `• مكان التواجد الحالي: ${locText}`,
            `• كشف الحساب البنكي والملاءة المالية: ${finText}`,
          ];
          if (form.message && form.message.trim()) {
            parts.push(`• ملاحظات إضافية: ${form.message.trim()}`);
          }
          compiledMessage = parts.join("\n");
        } else if (form.service === "schengen-visa") {
          const purposeMap = {
            tourism: isRTL ? "سياحة وقضاء عطلة" : "Tourism & Vacation",
            family_visit: isRTL ? "زيارة عائلية أو زيارة أصدقاء" : "Visiting Family or Friends",
            business: isRTL ? "رحلة عمل أو مؤتمر / معرض تجاري" : "Business, Conference or Trade Fair",
            treatment_event: isRTL ? "علاج أو حضور فعالية / تدريب قصير" : "Medical Treatment, Event or Short Training",
            other: isRTL ? "غرض آخر" : "Other",
          };
          const companionsMap = {
            alone: isRTL ? "سأسافر بمفردي" : "Traveling Alone",
            with_spouse: isRTL ? "مع الزوج / الزوجة" : "With Spouse",
            with_family: isRTL ? "مع العائلة (الزوج والأبناء)" : "With Family (Spouse & Children)",
            with_friends: isRTL ? "مع أصدقاء أو وفد عمل" : "With Friends or Colleagues",
          };
          const employmentMap = {
            employee: isRTL ? "موظف بشركة (HR Letter متوفر)" : "Employed (HR Letter available)",
            business_owner: isRTL ? "صاحب عمل أو شريك (سجل تجاري وبطاقة ضريبية)" : "Business Owner / Partner",
            freelancer: isRTL ? "عمل حر / فريلانسر (Freelancer)" : "Self-employed / Freelancer",
            student: isRTL ? "طالب (مدرسة أو جامعة)" : "Student (School or University)",
            unemployed_sponsored: isRTL ? "بدون عمل حالياً / ربة منزل (بوجود ضامن/كفيل)" : "Unemployed / Homemaker (with sponsor)",
          };

          const purposeText = purposeMap[form.schengenPurpose] || form.schengenPurpose;
          const companionsText = companionsMap[form.schengenCompanions] || form.schengenCompanions;
          const empText = employmentMap[form.schengenEmployment] || form.schengenEmployment;

          const parts = [
            `• الغرض الرئيسي من السفر: ${purposeText}`,
            `• المرافقون في السفر: ${companionsText}`,
            `• الوضع المهني والوظيفي: ${empText}`,
          ];
          if (form.message && form.message.trim()) {
            parts.push(`• تفاصيل أو ملاحظات إضافية: ${form.message.trim()}`);
          }
          compiledMessage = parts.join("\n");
        }

        const submissionData = {
          ...form,
          service: serviceLabel,
          serviceKey: form.service,
          message: compiledMessage,
          digitalNomadDetails: form.service === "digital-nomad" ? {
            currentJob: form.currentJob,
            salary3000: form.salary3000 === "yes" ? (isRTL ? "نعم (3000€+)" : "Yes (€3,000+)") : (isRTL ? "لا" : "No"),
            hasSchengen: form.hasSchengen === "yes" ? (isRTL ? "نعم" : "Yes") : form.hasSchengen === "no" ? (isRTL ? "لا" : "No") : (isRTL ? "يمكن استخراجها بسهولة" : "Can easily obtain"),
            hasCommercialRegister: form.hasCommercialRegister === "yes" ? (isRTL ? "نعم" : "Yes") : form.hasCommercialRegister === "no" ? (isRTL ? "لا" : "No") : (isRTL ? "يمكن استخراجه" : "Can obtain"),
            hasDegreeOrExperience: form.hasDegreeOrExperience === "yes" ? (isRTL ? "نعم" : "Yes") : form.hasDegreeOrExperience === "no" ? (isRTL ? "لا" : "No") : (isRTL ? "يمكن استخراجها" : "Can obtain"),
            notes: form.message?.trim() || ""
          } : null,
          nonLucrativaDetails: form.service === "non-lucrativa" ? {
            incomeSource: form.incomeSource,
            incomeSourceLabel: form.incomeSource === "savings" ? (isRTL ? "مدخرات بنكية" : "Bank Savings")
              : form.incomeSource === "passive" ? (isRTL ? "دخل سلبي (عقارات/أسهم)" : "Passive Income")
              : form.incomeSource === "pension" ? (isRTL ? "معاش تقاعدي" : "Pension")
              : form.incomeSource === "business_remote" ? (isRTL ? "شركة خاصة / عمل عن بُعد" : "Business / Remote Work")
              : form.incomeSource,
            savings30000: form.savings30000 === "yes" ? (isRTL ? "نعم (30,000€+)" : "Yes (≥ €30,000)")
              : form.savings30000 === "no" ? (isRTL ? "لا (< 30,000€)" : "No (< €30,000)")
              : (isRTL ? "دخل شهري ثابت" : "Steady Monthly Income"),
            familyMembers: form.familyMembers === "alone" ? (isRTL ? "بمفردي" : "Alone")
              : form.familyMembers === "with_spouse" ? (isRTL ? "مع الزوج/الزوجة" : "With Spouse")
              : (isRTL ? "مع العائلة (الزوج والأبناء)" : "With Family"),
            notes: form.message?.trim() || ""
          } : null,
          vocationalTrainingDetails: form.service === "formacion-profesional" ? {
            education: form.fpEducation,
            educationLabel: form.fpEducation === "high_school" ? (isRTL ? "ثانوية عامة / بكالوريا" : "High School Diploma / Baccalaureate")
              : form.fpEducation === "middle_school" ? (isRTL ? "شهادة إعدادية / تعليم أساسي" : "Middle School / Basic Education")
              : form.fpEducation === "university" ? (isRTL ? "خريج جامعة / معهد عالي" : "University Degree / Higher Institute")
              : form.fpEducation === "current_student" ? (isRTL ? "طالب حالياً (سأتخرج هذا العام)" : "Currently a student (graduating this year)")
              : form.fpEducation,
            educationCountry: form.fpEducationCountry || "",
            age: form.fpAge,
            ageLabel: form.fpAge
              ? (isRTL ? `${form.fpAge} سنة` : `${form.fpAge} years old`)
              : "",
            spanishLevel: form.fpSpanishLevel,
            spanishLevelLabel: form.fpSpanishLevel === "beginner" ? (isRTL ? "مبتدئ / لا أتحدث الإسبانية" : "Beginner / Do not speak Spanish")
              : form.fpSpanishLevel === "intermediate" ? (isRTL ? "متوسط (A2 - B1)" : "Intermediate (A2 - B1)")
              : form.fpSpanishLevel === "advanced" ? (isRTL ? "متقدم / أتقن اللغة (B2 فأعلى)" : "Advanced / Fluent (B2 or above)")
              : form.fpSpanishLevel,
            field: form.fpField,
            fieldLabel: form.fpField === "tech" ? (isRTL ? "البرمجة وتكنولوجيا المعلومات والشبكات (DAW / DAM / ASIR)" : "Software, IT & Networking (DAW/DAM/ASIR)")
              : form.fpField === "health" ? (isRTL ? "التمريض والرعاية الصحية والمختبرات (Sanidad)" : "Nursing, Healthcare & Labs (Sanidad)")
              : form.fpField === "business" ? (isRTL ? "إدارة الأعمال والمالية والتسويق (Administración y Finanzas)" : "Business Admin, Finance & Marketing")
              : form.fpField === "mechanics_energy" ? (isRTL ? "الكهرباء والميكانيكا والطاقة المتجددة" : "Electricity, Mechanics & Renewable Energy")
              : form.fpField === "tourism_hospitality" ? (isRTL ? "السياحة وفنون الطهي والضيافة" : "Tourism, Culinary Arts & Hospitality")
              : form.fpField === "other" ? (isRTL ? (form.fpFieldCustom ? `تخصص آخر (${form.fpFieldCustom})` : "تخصص آخر") : (form.fpFieldCustom ? `Other (${form.fpFieldCustom})` : "Other"))
              : form.fpField === "undecided" ? (isRTL ? "لست متأكداً بعد / أحتاج استشارة لاختيار التخصص" : "Not sure yet / Need academic counseling")
              : form.fpField,
            fieldCustom: form.fpFieldCustom || "",
            location: form.fpLocation,
            locationLabel: form.fpLocation === "outside_spain" ? (isRTL ? "خارج إسبانيا" : "Outside Spain")
              : form.fpLocation === "inside_spain_tourist" ? (isRTL ? "داخل إسبانيا بتأشيرة شنغن سياحية" : "Inside Spain on Schengen tourist visa")
              : form.fpLocation === "inside_spain_arraigo" ? (isRTL ? "داخل إسبانيا (وضع غير نظامي / تسوية Arraigo Socioformativo)" : "Inside Spain (Irregular / Arraigo Socioformativo)")
              : form.fpLocation === "inside_spain_student" ? (isRTL ? "داخل إسبانيا بإقامة طالب سارية (أرغب بالتجديد أو التحويل)" : "Inside Spain with valid student residence")
              : form.fpLocation,
            financial: form.fpFinancial,
            financialLabel: form.fpFinancial === "yes" ? (isRTL ? "نعم، متوفر" : "Yes, available")
              : form.fpFinancial === "soon" ? (isRTL ? "لا، ولكن يمكنني توفيره قبل موعد التقديم" : "No, but can provide it before filing")
              : form.fpFinancial === "inquire" ? (isRTL ? "غير متوفر / أستفسر عن التكاليف والشروط أولاً" : "Not available / Inquiring about costs first")
              : form.fpFinancial,
            notes: form.message?.trim() || ""
          } : null,
          studyDetails: form.service === "study" ? {
            education: form.fpEducation,
            educationLabel: form.fpEducation === "high_school" ? (isRTL ? "ثانوية عامة / بكالوريا" : "High School Diploma / Baccalaureate")
              : form.fpEducation === "middle_school" ? (isRTL ? "شهادة إعدادية / تعليم أساسي" : "Middle School / Basic Education")
              : form.fpEducation === "university" ? (isRTL ? "خريج جامعة / معهد عالي" : "University Degree / Higher Institute")
              : form.fpEducation === "current_student" ? (isRTL ? "طالب حالياً (سأتخرج هذا العام)" : "Currently a student (graduating this year)")
              : form.fpEducation,
            educationCountry: form.fpEducationCountry || "",
            age: form.fpAge,
            ageLabel: form.fpAge
              ? (isRTL ? `${form.fpAge} سنة` : `${form.fpAge} years old`)
              : "",
            spanishLevel: form.fpSpanishLevel,
            spanishLevelLabel: form.fpSpanishLevel === "beginner" ? (isRTL ? "مبتدئ / لا أتحدث الإسبانية" : "Beginner / Do not speak Spanish")
              : form.fpSpanishLevel === "intermediate" ? (isRTL ? "متوسط (A2 - B1)" : "Intermediate (A2 - B1)")
              : form.fpSpanishLevel === "advanced" ? (isRTL ? "متقدم / أتقن اللغة (B2 فأعلى)" : "Advanced / Fluent (B2 or above)")
              : form.fpSpanishLevel,
            field: form.studyField,
            fieldLabel: form.studyField === "engineering_tech" ? (isRTL ? "الهندسة وتكنولوجيا المعلومات والذكاء الاصطناعي" : "Engineering, Computer Science & AI")
              : form.studyField === "business_economics" ? (isRTL ? "إدارة الأعمال والاقتصاد والتسويق الدولي (ADE)" : "Business Administration, Economics & Marketing")
              : form.studyField === "health_medicine" ? (isRTL ? "الطب والعلوم الصحية والتمريض والصيدلة" : "Medicine, Health Sciences, Nursing & Pharmacy")
              : form.studyField === "spanish_pathway" ? (isRTL ? "كورس لغة إسبانية مكثف / سنة تحضيرية (Pathway)" : "Intensive Spanish Language Course / University Pathway")
              : form.studyField === "masters_postgrad" ? (isRTL ? "الماجستير والدراسات العليا (بمختلف التخصصات)" : "Master's Degree & Postgraduate Studies")
              : form.studyField === "law_humanities" ? (isRTL ? "الحقوق والعلوم السياسية والعلاقات الدولية" : "Law, Political Science & International Relations")
              : form.studyField === "arts_architecture" ? (isRTL ? "الفنون والتصميم والهندسة المعمارية" : "Architecture, Arts & Design")
              : form.studyField === "other" ? (isRTL ? (form.studyFieldCustom ? `تخصص آخر (${form.studyFieldCustom})` : "تخصص آخر") : (form.studyFieldCustom ? `Other (${form.studyFieldCustom})` : "Other"))
              : form.studyField === "undecided" ? (isRTL ? "لست متأكداً بعد / أحتاج استشارة لاختيار التخصص والجامعة" : "Not sure yet / Need university & academic guidance")
              : form.studyField,
            fieldCustom: form.studyFieldCustom || "",
            location: form.fpLocation,
            locationLabel: form.fpLocation === "outside_spain" ? (isRTL ? "خارج إسبانيا" : "Outside Spain")
              : form.fpLocation === "inside_spain_tourist" ? (isRTL ? "داخل إسبانيا بتأشيرة شنغن سياحية" : "Inside Spain on Schengen tourist visa")
              : form.fpLocation === "inside_spain_arraigo" ? (isRTL ? "داخل إسبانيا (وضع غير نظامي / تسوية)" : "Inside Spain (Irregular / Regularization)")
              : form.fpLocation === "inside_spain_student" ? (isRTL ? "داخل إسبانيا بإقامة طالب سارية (أرغب بالتجديد أو التحويل)" : "Inside Spain with valid student residence")
              : form.fpLocation,
            financial: form.fpFinancial,
            financialLabel: form.fpFinancial === "yes" ? (isRTL ? "نعم، متوفر" : "Yes, available")
              : form.fpFinancial === "soon" ? (isRTL ? "لا، ولكن يمكنني توفيره قبل موعد التقديم" : "No, but can provide it before filing")
              : form.fpFinancial === "inquire" ? (isRTL ? "غير متوفر / أستفسر عن التكاليف والشروط أولاً" : "Not available / Inquiring about costs first")
              : form.fpFinancial,
            notes: form.message?.trim() || ""
          } : null,
          schengenVisaDetails: form.service === "schengen-visa" ? {
            purpose: form.schengenPurpose,
            purposeLabel: form.schengenPurpose === "tourism" ? (isRTL ? "سياحة وقضاء عطلة" : "Tourism & Vacation")
              : form.schengenPurpose === "family_visit" ? (isRTL ? "زيارة عائلية أو زيارة أصدقاء" : "Visiting Family or Friends")
              : form.schengenPurpose === "business" ? (isRTL ? "رحلة عمل أو مؤتمر / معرض تجاري" : "Business, Conference or Trade Fair")
              : form.schengenPurpose === "treatment_event" ? (isRTL ? "علاج أو حضور فعالية / تدريب قصير" : "Medical Treatment, Event or Short Training")
              : form.schengenPurpose === "other" ? (isRTL ? "غرض آخر" : "Other")
              : form.schengenPurpose,
            companions: form.schengenCompanions,
            companionsLabel: form.schengenCompanions === "alone" ? (isRTL ? "سأسافر بمفردي" : "Traveling Alone")
              : form.schengenCompanions === "with_spouse" ? (isRTL ? "مع الزوج / الزوجة" : "With Spouse")
              : form.schengenCompanions === "with_family" ? (isRTL ? "مع العائلة (الزوج والأبناء)" : "With Family (Spouse & Children)")
              : form.schengenCompanions === "with_friends" ? (isRTL ? "مع أصدقاء أو وفد عمل" : "With Friends or Colleagues")
              : form.schengenCompanions,
            employment: form.schengenEmployment,
            employmentLabel: form.schengenEmployment === "employee" ? (isRTL ? "موظف بشركة (HR Letter متوفر)" : "Employed (HR Letter available)")
              : form.schengenEmployment === "business_owner" ? (isRTL ? "صاحب عمل أو شريك (سجل تجاري وبطاقة ضريبية)" : "Business Owner / Partner")
              : form.schengenEmployment === "freelancer" ? (isRTL ? "عمل حر / فريلانسر (Freelancer)" : "Self-employed / Freelancer")
              : form.schengenEmployment === "student" ? (isRTL ? "طالب (مدرسة أو جامعة)" : "Student (School or University)")
              : form.schengenEmployment === "unemployed_sponsored" ? (isRTL ? "بدون عمل حالياً / ربة منزل (بوجود ضامن/كفيل)" : "Unemployed / Homemaker (with sponsor)")
              : form.schengenEmployment,
            notes: form.message?.trim() || ""
          } : null,
          created_at: new Date().toISOString(),
          created_date: new Date().toISOString(),
          marketingConsent: form.marketingConsent !== false,
          trafficSource: getTrafficAttribution(),
        };

        await api.submissions.create(submissionData);
        trackFormSubmit('contact_form');
        setSent(true);
        toast.success(t("contact.form.toast.success", "تم إرسال رسالتك بنجاح"));
        setForm({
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
          marketingConsent: true,
        });
        setErrors({});
        setTimeout(() => setSent(false), 5000);
      } catch (error) {
        toast.error(t("contact.form.toast.error", "عذراً، حدث خطأ. يرجى المحاولة لاحقاً"));
      }
      setLoading(false);
    },
    [form, validateForm, serviceOptions, isRTL, t]
  );

  const handleFieldChange = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (prev[field]) {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      }
      return prev;
    });
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!serviceDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setServiceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [serviceDropdownOpen]);

  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
    isRTL ? "مرحباً، أود الاستفسار عن خدمات الإقامة في إسبانيا" : "Hello, I would like to inquire about Spanish residency services"
  )}`;

  const contactSchema = useMemo(() => {
    return [
      {
        "@type": "LocalBusiness",
        "name": "CrossWorld",
        "image": "https://www.crossworldspain.com/images/logo-official-brand.png",
        "telephone": "+34624783598",
        "email": "info@crossworldspain.com",
        "url": "https://www.crossworldspain.com",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Av. de los Pirineos, 9",
          "postalCode": "28703",
          "addressLocality": "San Sebastián de los Reyes",
          "addressRegion": "Madrid",
          "addressCountry": "ES"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 40.5475,
          "longitude": -3.6092
        },
        "openingHoursSpecification": {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          "opens": "10:00",
          "closes": "19:00"
        },
        "priceRange": "€€",
        "sameAs": [
          "https://www.facebook.com/crossworldspain/",
          "https://www.instagram.com/crossworld.spain"
        ]
      },
      {
        "@type": "ContactPage",
        "name": isRTL ? "تواصل مع CrossWorld" : "Contact CrossWorld",
        "description": isRTL
          ? "تواصل مع فريق CrossWorld المتخصص في الهجرة والإقامة القانونية في إسبانيا"
          : "Get in touch with CrossWorld specialists for legal residency and immigration in Spain",
        "mainEntity": {
          "@type": "Organization",
          "name": "CrossWorld",
          "url": "https://www.crossworldspain.com"
        }
      }
    ];
  }, [isRTL]);

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      style={{ colorScheme: "light" }}
      className={`bg-[var(--articles-canvas)] text-[var(--articles-ink-primary)] min-h-screen contact-page overflow-x-clip ${
        isRTL ? "font-cairo" : "font-heading"
      }`}
    >
      <SEO
        titleKey="seo.contact.title"
        descriptionKey="seo.contact.description"
        image="/images/logo-official-brand.png"
        schema={contactSchema}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section with Asymmetric Madrid Executive Background
         ───────────────────────────────────────────────────────────── */}
      <section className="relative bg-[#032C48] border-b border-slate-200 pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-10 lg:pb-12 h-[260px] sm:h-[290px] lg:h-[320px] flex items-end overflow-hidden">
        {/* Asymmetric Photograph (Office on one side, open negative space on the other) */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <picture>
            <source
              media="(max-width: 640px)"
              srcSet="/images/contact-hero-asymmetric-mobile.webp"
              type="image/webp"
            />
            <source
              srcSet="/images/contact-hero-asymmetric.webp"
              type="image/webp"
            />
            <img
              src="/images/contact-hero-asymmetric.jpg"
              alt=""
              width="1200"
              height="670"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-[center_50%] rtl:scale-x-100 ltr:-scale-x-100 transition-transform duration-200"
            />
          </picture>
          {/* Deep Navy Brand Atmospheric Scrim matching Articles Hero */}
          <div className="absolute inset-0 bg-[#021A2B]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#021A2B]/90 via-[#032C48]/45 to-[#032C48]/25" />
          <div className="absolute inset-0 rtl:bg-gradient-to-l rtl:from-[#021A2B]/85 rtl:via-[#032C48]/50 rtl:to-transparent ltr:bg-gradient-to-r ltr:from-[#021A2B]/85 ltr:via-[#032C48]/50 ltr:to-transparent" />
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <nav aria-label="Breadcrumb">
              <ol className="inline-flex flex-wrap items-center gap-2 text-xs text-white/95 bg-[#021A2B]/80 px-3 py-1.5 rounded-[var(--articles-radius-control)] border border-white/15">
                <li className="flex items-center gap-1.5">
                  <Link
                    to={`/${currentLang}/`}
                    className="hover:text-[#F15F22] transition-colors inline-flex items-center gap-1.5 font-medium focus-visible:outline-none focus-visible:text-[#F15F22]"
                  >
                    <Home className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isRTL ? "الرئيسية" : "Home"}</span>
                  </Link>
                  <span aria-hidden="true" className="opacity-45">/</span>
                </li>
                <li>
                  <span aria-current="page" className="font-bold text-white">
                    {isRTL ? "تواصل معنا" : "Contact Us"}
                  </span>
                </li>
              </ol>
            </nav>
          </div>

          <div className="max-w-xl space-y-2 text-right rtl:text-right ltr:text-left rtl:mr-0 rtl:ml-auto ltr:ml-0 ltr:mr-auto">
            {/* Main Headline */}
            <h1
              className={`text-[22px] sm:text-3xl lg:text-[40px] font-black tracking-tight text-white leading-[1.2] whitespace-nowrap truncate ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {isRTL ? "تواصل معنا" : "Contact Us"}
            </h1>

            {/* Editorial Subtitle */}
            <p className="text-[13px] sm:text-[15px] text-white/85 leading-[1.48] font-normal max-w-md sm:max-w-xl line-clamp-2 min-h-[2.96em]">
              {isRTL
                ? "استشارات قانونية مباشرة وفحص ملفات الإقامة والتأشيرات من مكتبنا في مدريد."
                : "Direct legal consultation and residency file evaluation from our Madrid office."}
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. Main Content: Booking Form & Corporate Office Details
         ───────────────────────────────────────────────────────────── */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            
            {/* Main Column: Consultation Form (7 cols on lg) */}
            <div className="lg:col-span-7">
              <div
                style={{ colorScheme: "light", backgroundColor: "#ffffff" }}
                className="bg-white p-6 sm:p-8 lg:p-10 rounded-[var(--articles-radius-card)] border border-[var(--articles-hairline)] shadow-[var(--articles-card-shadow)]"
              >
                
                {/* Header Title */}
                <div className="mb-7 pb-6 border-b border-slate-100">
                  <h2
                    className={`text-2xl sm:text-[28px] font-black text-[#032C48] leading-tight mb-2 ${
                      isRTL ? "font-cairo" : "font-heading"
                    }`}
                  >
                    {t("contact.form.title", "احجز إستشارتك المجانية")}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed font-normal">
                    {t(
                      "contact.form.subtitle",
                      "املأ النموذج وسيقوم فريقنا بدراسة ملفك والتواصل معك خلال ٢٤ ساعة عمل."
                    )}
                  </p>
                </div>

                {/* Form Elements */}
                <form
                  onSubmit={handleSubmit}
                  style={{ colorScheme: "light" }}
                  className="space-y-7 sm:space-y-8 contact-form-light"
                  noValidate
                  data-mcp-action="contact"
                  data-mcp-description="احجز استشارتك المجانية للهجرة والإقامة في إسبانيا"
                  name="contact_consultation_form"
                  aria-label={isRTL ? "نموذج حجز الاستشارة المجانية" : "Free Consultation Booking Form"}
                >
                  <input type="hidden" name="service" value={form.service} />
                  
                  {/* 1. Service Selection (First field as requested) */}
                  <div className="relative" ref={dropdownRef}>
                    <label
                      htmlFor="service"
                      className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                    >
                      {t("contact.form.service", "نوع الخدمة أو الإقامة المطلوبة")}{" "}
                      <span className="text-[#F15F22]">*</span>
                    </label>
                    <button
                      type="button"
                      id="service"
                      onClick={() => setServiceDropdownOpen((prev) => !prev)}
                      style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                      className={`w-full h-12 px-4 text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors flex items-center justify-between outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] text-left rtl:text-right cursor-pointer shadow-2xs ${
                        errors.service
                          ? "!border-red-500 !bg-red-50/20"
                          : "!border-slate-200 hover:!border-slate-400"
                      }`}
                    >
                      <span className={form.service ? "font-bold text-[#032C48]" : "text-[#032C48]/75 font-medium"}>
                        {form.service
                          ? serviceOptions.find((opt) => opt.value === form.service)?.label
                          : (isRTL ? "اختر نوع الخدمة التي تطلبها..." : "Select the service you need...")}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#032C48]/60 transition-transform duration-200 ${
                          serviceDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {errors.service && (
                      <p className="text-xs text-red-600 mt-1 font-medium">{errors.service}</p>
                    )}

                    <AnimatePresence>
                      {serviceDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.15 }}
                          style={{ backgroundColor: "#ffffff" }}
                          className="absolute top-full inset-x-0 mt-1.5 !bg-white rounded-[var(--articles-radius-control)] border !border-slate-200 shadow-xl z-50 overflow-hidden"
                        >
                          <div className="max-h-60 overflow-y-auto divide-y divide-[#032C48]/5">
                            {serviceOptions.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  handleFieldChange("service", opt.value);
                                  setServiceDropdownOpen(false);
                                }}
                                className={`w-full px-4 py-2.5 text-right rtl:text-right ltr:text-left transition-colors flex flex-col cursor-pointer ${
                                  form.service === opt.value
                                    ? "!bg-[#EEF4F8] !text-[#032C48] font-bold"
                                    : "hover:!bg-[#F8FAFB] !text-[#032C48]"
                                }`}
                              >
                                <span className="text-xs sm:text-sm font-bold">{opt.label}</span>
                                {opt.desc && (
                                  <span className="text-[11px] text-[#032C48]/60 mt-0.5 line-clamp-1">
                                    {opt.desc}
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 2. Tailored Questions or General Inquiry */}
                  {form.service === "digital-nomad" ? (
                    <motion.div
                      key="digital-nomad-fields"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 sm:p-8 rounded-[var(--articles-radius-card)] bg-[#F8FAFC] border border-slate-200/90 space-y-6 sm:space-y-7"
                    >
                      <div className="pb-3 border-b border-[#032C48]/10">
                        <h3 className="text-xs sm:text-sm font-bold text-[#032C48]">
                          {isRTL
                            ? "أسئلة تقييم أهلية إقامة العمل عن بُعد (Digital Nomad)"
                            : "Digital Nomad Eligibility Questions"}
                        </h3>
                      </div>

                      {/* Question 1: ما هو عملك الحالي؟ */}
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
                              ? "مثال: مبرمج حر، مصمم جرافيك، مدير تسويق، رائد أعمال..."
                              : "e.g. Software Engineer, Graphic Designer, Marketing Manager..."
                          }
                          dir={isRTL ? "rtl" : "ltr"}
                          style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                          className={`w-full h-12 px-4 text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 ${
                            errors.currentJob ? "!border-red-500 !bg-red-50/20" : "!border-slate-200 hover:!border-slate-400"
                          }`}
                        />
                        {errors.currentJob && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.currentJob}</p>
                        )}
                      </div>

                      {/* Question 2 (NEW): هل راتبك الحالي 3000 يورو او اكثر؟ */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "هل راتبك الحالي 3000 يورو او اكثر؟"
                            : "Is your current monthly income €3,000 or more?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="flex flex-wrap items-center gap-7 sm:gap-10 pt-1">
                          {[
                            { value: "yes", label: isRTL ? "نعم" : "Yes" },
                            { value: "no", label: isRTL ? "لا" : "No" },
                          ].map((opt) => {
                            const isSelected = form.salary3000 === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("salary3000", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.salary3000 && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.salary3000}</p>
                        )}
                      </div>

                      {/* Question 3: هل لديك تأشيرة شنجن سارية؟ */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL ? "هل لديك تأشيرة شنجن سارية؟" : "Do you have a valid Schengen visa?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                          {[
                            { value: "yes", label: isRTL ? "نعم" : "Yes" },
                            { value: "no", label: isRTL ? "لا" : "No" },
                            {
                              value: "no-can-get",
                              label: isRTL ? "لا، ولكن يمكنني استخراجها بسهولة" : "No, but I can easily get it",
                            },
                          ].map((opt) => {
                            const isSelected = form.hasSchengen === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("hasSchengen", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.hasSchengen && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.hasSchengen}</p>
                        )}
                      </div>

                      {/* Question 4: هل لديك سجل تجاري فردي او تسجيل نقابة؟ */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "هل لديك سجل تجاري فردي او تسجيل نقابة؟"
                            : "Do you have an individual commercial registry or syndicate registration?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                          {[
                            { value: "yes", label: isRTL ? "نعم" : "Yes" },
                            { value: "no", label: isRTL ? "لا" : "No" },
                            {
                              value: "no-can-get",
                              label: isRTL ? "لا، ولكن يمكنني استخراجه" : "No, but I can get it",
                            },
                          ].map((opt) => {
                            const isSelected = form.hasCommercialRegister === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("hasCommercialRegister", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.hasCommercialRegister && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.hasCommercialRegister}</p>
                        )}
                      </div>

                      {/* Question 5: هل لديك شهادة جامعية؟ او شهادة خبرة 5 سنوات من عملك الحالي؟ */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "هل لديك شهادة جامعية؟ او شهادة خبرة 5 سنوات من عملك الحالي؟"
                            : "Do you have a university degree or 5 years experience certificate from your current job?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                          {[
                            { value: "yes", label: isRTL ? "نعم" : "Yes" },
                            { value: "no", label: isRTL ? "لا" : "No" },
                            {
                              value: "no-can-get",
                              label: isRTL ? "لا، ولكن يمكنني استخراجها" : "No, but I can get it",
                            },
                          ].map((opt) => {
                            const isSelected = form.hasDegreeOrExperience === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("hasDegreeOrExperience", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.hasDegreeOrExperience && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.hasDegreeOrExperience}</p>
                        )}
                      </div>

                      {/* Optional Notes for Nomad */}
                      <div>
                        <label
                          htmlFor="message"
                          className="block text-xs font-bold text-[#032C48] mb-1.5"
                        >
                          {isRTL ? "ملاحظات أو استفسارات إضافية (اختياري)" : "Additional Notes or Questions (Optional)"}
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={2}
                          value={form.message}
                          onChange={(e) => handleFieldChange("message", e.target.value)}
                          placeholder={
                            isRTL
                              ? "أي معلومات إضافية تود تزويدنا بها..."
                              : "Any other details you wish to add..."
                          }
                          dir={isRTL ? "rtl" : "ltr"}
                          style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                          className="w-full p-3 text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border !border-slate-200 hover:!border-slate-400 transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 resize-none"
                        />
                      </div>
                    </motion.div>
                  ) : form.service === "non-lucrativa" ? (
                    <motion.div
                      key="non-lucrativa-fields"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 sm:p-8 rounded-[var(--articles-radius-card)] bg-[#F8FAFC] border border-slate-200/90 space-y-6 sm:space-y-7"
                    >
                      <div className="pb-3 border-b border-[#032C48]/10">
                        <h3 className="text-xs sm:text-sm font-bold text-[#032C48]">
                          {isRTL
                            ? "أسئلة تقييم أهلية الإقامة غير الربحية (Non-Lucrative Residency)"
                            : "Non-Lucrative Residency Eligibility Questions"}
                        </h3>
                      </div>

                      {/* Question 1: ما هو مصدر دخلك أو أموالك الرئيسي؟ */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "ما هو مصدر دخلك أو أموالك الرئيسي؟"
                            : "What is your primary source of funds/income?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {[
                            {
                              value: "savings",
                              label: isRTL ? "مدخرات بنكية / أرصدة كافية" : "Bank savings / liquid assets",
                            },
                            {
                              value: "passive",
                              label: isRTL ? "دخل سلبي (عقارات، أسهم، استثمارات)" : "Passive income (rentals, dividends)",
                            },
                            {
                              value: "pension",
                              label: isRTL ? "معاش تقاعدي ثابت" : "Fixed retirement pension",
                            },
                            {
                              value: "business_remote",
                              label: isRTL ? "دخل من شركة خاصة أو عمل عن بُعد" : "Business ownership / remote work",
                            },
                          ].map((opt) => {
                            const isSelected = form.incomeSource === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("incomeSource", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.incomeSource && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.incomeSource}</p>
                        )}
                      </div>

                      {/* Question 2: هل يتوفر لديك رصيد بنكي (مدخرات) أو دخل سنوي يعادل 30,000 يورو أو أكثر؟ */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "هل يتوفر لديك رصيد بنكي (مدخرات) أو دخل سنوي يعادل 30,000 يورو أو أكثر؟"
                            : "Do you have bank savings or annual income of €30,000 or more?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                          {[
                            { value: "yes", label: isRTL ? "نعم" : "Yes" },
                            { value: "no", label: isRTL ? "لا" : "No" },
                            {
                              value: "monthly_passive",
                              label: isRTL ? "متوفر كدخل شهري ثابت" : "Steady monthly income",
                            },
                          ].map((opt) => {
                            const isSelected = form.savings30000 === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("savings30000", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.savings30000 && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.savings30000}</p>
                        )}
                      </div>

                      {/* Question 3: هل تنوي التقديم بمفردك أم برفقة أفراد من أسرتك؟ */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "هل تنوي التقديم بمفردك أم برفقة أفراد من أسرتك؟"
                            : "Are you applying alone or with family members?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                          {[
                            { value: "alone", label: isRTL ? "بمفردي" : "Alone" },
                            { value: "with_spouse", label: isRTL ? "مع الزوج / الزوجة فقط" : "With spouse only" },
                            {
                              value: "with_family",
                              label: isRTL ? "مع العائلة (الزوج والأبناء)" : "With family (spouse & children)",
                            },
                          ].map((opt) => {
                            const isSelected = form.familyMembers === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("familyMembers", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.familyMembers && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.familyMembers}</p>
                        )}
                      </div>

                      {/* Optional Notes for Non-Lucrativa */}
                      <div>
                        <label
                          htmlFor="message"
                          className="block text-xs font-bold text-[#032C48] mb-1.5"
                        >
                          {isRTL ? "ملاحظات أو استفسارات إضافية (اختياري)" : "Additional Notes or Questions (Optional)"}
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={2}
                          value={form.message}
                          onChange={(e) => handleFieldChange("message", e.target.value)}
                          placeholder={
                            isRTL
                              ? "أي معلومات إضافية عن وضعك المالي أو بلد إقامتك الحالي..."
                              : "Any other details you wish to add..."
                          }
                          dir={isRTL ? "rtl" : "ltr"}
                          style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                          className="w-full p-3 text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border !border-slate-200 hover:!border-slate-400 transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 resize-none"
                        />
                      </div>
                    </motion.div>
                  ) : form.service === "formacion-profesional" || form.service === "study" ? (
                    <motion.div
                      key={form.service === "study" ? "study-fields" : "formacion-profesional-fields"}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 sm:p-8 rounded-[var(--articles-radius-card)] bg-[#F8FAFC] border border-slate-200/90 space-y-6 sm:space-y-7"
                    >
                      <div className="pb-3 border-b border-[#032C48]/10">
                        <h3 className="text-xs sm:text-sm font-bold text-[#032C48]">
                          {form.service === "study"
                            ? isRTL
                              ? "أسئلة تقييم الدراسة وتأشيرة الطالب والقبول الجامعي في إسبانيا"
                              : "Spain University Admission & Student Visa Eligibility Questions"
                            : isRTL
                            ? "أسئلة تقييم دراسة التكوين المهني في إسبانيا (Formación Profesional - FP)"
                            : "Vocational Training (FP) Eligibility Questions"}
                        </h3>
                      </div>

                      {/* Question 1: المؤهل الدراسي الحالي */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "ما هو آخر مؤهل دراسي حصلت عليه؟"
                            : "What is your highest academic qualification?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {[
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
                          ].map((opt) => {
                            const isSelected = form.fpEducation === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("fpEducation", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.fpEducation && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.fpEducation}</p>
                        )}
                      </div>

                      {/* Question 2: في أي دولة حصلت على مؤهلك الدراسي؟ (Country of Qualification) */}
                      <div>
                        <label
                          htmlFor="fpEducationCountry"
                          className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                        >
                          {isRTL
                            ? "في أي دولة حصلت على هذا المؤهل؟"
                            : "In which country did you obtain this qualification?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="space-y-2.5">
                          <div className="relative">
                            <input
                              id="fpEducationCountry"
                              name="fpEducationCountry"
                              type="text"
                              value={form.fpEducationCountry || ""}
                              onChange={(e) => handleFieldChange("fpEducationCountry", e.target.value)}
                              placeholder={
                                isRTL
                                  ? "اكتب اسم الدولة (مثال: مصر، المغرب، السعودية، إسبانيا...)"
                                  : "Enter country name (e.g. Egypt, Morocco, Saudi Arabia, Spain...)"
                              }
                              dir={isRTL ? "rtl" : "ltr"}
                              style={{ backgroundColor: "#ffffff", color: "#032C48" }}
                              className={`w-full h-11 px-4 text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 ${
                                errors.fpEducationCountry
                                  ? "!border-red-500 !bg-red-50/20"
                                  : "!border-slate-200 hover:!border-slate-400"
                              }`}
                            />
                          </div>

                          {/* Quick-Pick Country Chips */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] text-[#032C48]/60 font-medium me-1">
                              {isRTL ? "اختيار سريع:" : "Quick select:"}
                            </span>
                            {[
                              { ar: "مصر 🇪🇬", en: "Egypt 🇪🇬", val: isRTL ? "مصر" : "Egypt" },
                              { ar: "المغرب 🇲🇦", en: "Morocco 🇲🇦", val: isRTL ? "المغرب" : "Morocco" },
                              { ar: "الجزائر 🇩🇿", en: "Algeria 🇩🇿", val: isRTL ? "الجزائر" : "Algeria" },
                              { ar: "السعودية 🇸🇦", en: "Saudi Arabia 🇸🇦", val: isRTL ? "السعودية" : "Saudi Arabia" },
                              { ar: "الإمارات 🇦🇪", en: "UAE 🇦🇪", val: isRTL ? "الإمارات" : "UAE" },
                              { ar: "إسبانيا 🇪🇸", en: "Spain 🇪🇸", val: isRTL ? "إسبانيا" : "Spain" },
                              { ar: "تونس 🇹🇳", en: "Tunisia 🇹🇳", val: isRTL ? "تونس" : "Tunisia" },
                              { ar: "سوريا 🇸🇾", en: "Syria 🇸🇾", val: isRTL ? "سوريا" : "Syria" },
                            ].map((chip) => {
                              const isSelected = form.fpEducationCountry === chip.val;
                              return (
                                <button
                                  key={chip.en}
                                  type="button"
                                  onClick={() => handleFieldChange("fpEducationCountry", chip.val)}
                                  className={`px-2.5 py-1 text-xs rounded-[4px] border transition-all cursor-pointer select-none ${
                                    isSelected
                                      ? "!bg-[#032C48] text-white !border-[#032C48] font-bold shadow-xs"
                                      : "!bg-white text-[#032C48]/80 !border-slate-200 hover:!border-[#032C48]/50 hover:text-[#032C48]"
                                  }`}
                                >
                                  {isRTL ? chip.ar : chip.en}
                                </button>
                              );
                            })}
                          </div>
                          {errors.fpEducationCountry && (
                            <p className="text-xs text-red-600 mt-1 font-medium">{errors.fpEducationCountry}</p>
                          )}
                        </div>
                      </div>

                      {/* Question 3: كم يبلغ عمرك حالياً؟ (Specific Age Input & Quick Selector) */}
                      <div>
                        <label
                          htmlFor="fpAge"
                          className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                        >
                          {isRTL
                            ? "كم يبلغ عمرك حالياً؟"
                            : "How old are you?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="space-y-2.5">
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
                              placeholder={isRTL ? "أدخل عمرك (مثال: 22)" : "Enter your age (e.g. 22)"}
                              dir={isRTL ? "rtl" : "ltr"}
                              style={{ backgroundColor: "#ffffff", color: "#032C48" }}
                              className={`w-full h-11 px-4 ${
                                isRTL ? "pl-16 text-right" : "pr-16 text-left"
                              } text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 ${
                                errors.fpAge ? "!border-red-500 !bg-red-50/20" : "!border-slate-200 hover:!border-slate-400"
                              }`}
                            />
                            <span
                              className={`absolute inset-y-0 ${
                                isRTL ? "left-3.5" : "right-3.5"
                              } flex items-center text-xs font-semibold text-[#032C48]/50 pointer-events-none select-none`}
                            >
                              {isRTL ? "سنة" : "years"}
                            </span>
                          </div>

                          {/* Quick-Pick Age Selector Chips */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] text-[#032C48]/60 font-medium me-1">
                              {isRTL ? "اختيار سريع:" : "Quick select:"}
                            </span>
                            {[18, 20, 22, 24, 26, 28, 30, 35].map((quickAge) => {
                              const isSelected = String(form.fpAge) === String(quickAge);
                              return (
                                <button
                                  key={quickAge}
                                  type="button"
                                  onClick={() => handleFieldChange("fpAge", String(quickAge))}
                                  className={`px-2.5 py-1 text-xs rounded-[4px] border transition-all cursor-pointer select-none ${
                                    isSelected
                                      ? "!bg-[#032C48] text-white !border-[#032C48] font-bold shadow-xs"
                                      : "!bg-white text-[#032C48]/80 !border-slate-200 hover:!border-[#032C48]/50 hover:text-[#032C48]"
                                  }`}
                                >
                                  {quickAge}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        {errors.fpAge && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.fpAge}</p>
                        )}
                      </div>

                      {/* Question 4: مستوى اللغة الإسبانية الحالي */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "ما هو مستواك في اللغة الإسبانية حالياً؟"
                            : "What is your current level of Spanish?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                          {[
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
                          ].map((opt) => {
                            const isSelected = form.fpSpanishLevel === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("fpSpanishLevel", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.fpSpanishLevel && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.fpSpanishLevel}</p>
                        )}
                      </div>

                      {/* Question 5: المجال أو التخصص المرغوب (يتكيف حسب FP أو الدراسة وتأشيرة الطالب) */}
                      {form.service === "formacion-profesional" ? (
                        <div>
                          <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                            {isRTL
                              ? "ما هو المجال أو التخصص الذي ترغب في دراسته (FP)؟"
                              : "What vocational training field would you like to study?"}{" "}
                            <span className="text-[#F15F22]">*</span>
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {[
                              {
                                value: "tech",
                                label: isRTL
                                  ? "البرمجة وتكنولوجيا المعلومات والشبكات (DAW / DAM / ASIR)"
                                  : "Software, IT & Networking (DAW / DAM / ASIR)",
                              },
                              {
                                value: "health",
                                label: isRTL
                                  ? "التمريض والرعاية الصحية والمختبرات (Sanidad)"
                                  : "Nursing, Healthcare & Labs (Sanidad)",
                              },
                              {
                                value: "business",
                                label: isRTL
                                  ? "إدارة الأعمال والمالية والتسويق (Administración y Finanzas)"
                                  : "Business Admin, Finance & Marketing",
                              },
                              {
                                value: "mechanics_energy",
                                label: isRTL
                                  ? "الكهرباء والميكانيكا والطاقة المتجددة"
                                  : "Electricity, Mechanics & Renewable Energy",
                              },
                              {
                                value: "tourism_hospitality",
                                label: isRTL
                                  ? "السياحة وفنون الطهي والضيافة"
                                  : "Tourism, Culinary Arts & Hospitality",
                              },
                              {
                                value: "other",
                                label: isRTL
                                  ? "تخصص آخر (Other)"
                                  : "Other",
                              },
                              {
                                value: "undecided",
                                label: isRTL
                                  ? "لست متأكداً بعد / أحتاج استشارة لاختيار التخصص"
                                  : "Not sure yet / Need academic counseling",
                              },
                            ].map((opt) => {
                              const isSelected = form.fpField === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => handleFieldChange("fpField", opt.value)}
                                  className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                                >
                                  <span
                                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                      isSelected
                                        ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                        : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                    }`}
                                  >
                                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                  </span>
                                  <span
                                    className={`text-xs sm:text-sm leading-snug transition-colors ${
                                      isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                    }`}
                                  >
                                    {opt.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {form.fpField === "other" && (
                            <div className="pt-2">
                              <input
                                type="text"
                                value={form.fpFieldCustom || ""}
                                onChange={(e) => handleFieldChange("fpFieldCustom", e.target.value)}
                                placeholder={
                                  isRTL
                                    ? "يرجى كتابة التخصص أو المجال الذي ترغب بدراسته (اختياري)..."
                                    : "Please specify your desired field or specialty (optional)..."
                                }
                                dir={isRTL ? "rtl" : "ltr"}
                                style={{ backgroundColor: "#ffffff", color: "#032C48" }}
                                className="w-full h-11 px-4 text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border !border-slate-200 hover:!border-slate-400 transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40"
                              />
                            </div>
                          )}
                          {errors.fpField && (
                            <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.fpField}</p>
                          )}
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                            {isRTL
                              ? "ما هو المجال أو التخصص الأكاديمي الذي ترغب في دراسته؟"
                              : "What academic field or degree program would you like to study?"}{" "}
                            <span className="text-[#F15F22]">*</span>
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {[
                              {
                                value: "engineering_tech",
                                label: isRTL
                                  ? "الهندسة وتكنولوجيا المعلومات والذكاء الاصطناعي"
                                  : "Engineering, Computer Science & AI",
                              },
                              {
                                value: "business_economics",
                                label: isRTL
                                  ? "إدارة الأعمال والاقتصاد والتسويق الدولي (ADE)"
                                  : "Business Administration, Economics & Marketing",
                              },
                              {
                                value: "health_medicine",
                                label: isRTL
                                  ? "الطب والعلوم الصحية والتمريض والصيدلة"
                                  : "Medicine, Health Sciences, Nursing & Pharmacy",
                              },
                              {
                                value: "spanish_pathway",
                                label: isRTL
                                  ? "كورس لغة إسبانية مكثف / سنة تحضيرية للجامعة (Pathway)"
                                  : "Intensive Spanish Course / University Pathway",
                              },
                              {
                                value: "masters_postgrad",
                                label: isRTL
                                  ? "الماجستير والدراسات العليا (بمختلف التخصصات)"
                                  : "Master's Degree & Postgraduate Studies",
                              },
                              {
                                value: "law_humanities",
                                label: isRTL
                                  ? "الحقوق والعلوم السياسية والعلاقات الدولية"
                                  : "Law, Political Science & International Relations",
                              },
                              {
                                value: "arts_architecture",
                                label: isRTL
                                  ? "الفنون والتصميم والهندسة المعمارية"
                                  : "Architecture, Arts & Design",
                              },
                              {
                                value: "other",
                                label: isRTL
                                  ? "تخصص آخر (Other)"
                                  : "Other",
                              },
                              {
                                value: "undecided",
                                label: isRTL
                                  ? "لست متأكداً بعد / أحتاج استشارة لاختيار التخصص والجامعة"
                                  : "Not sure yet / Need university & academic guidance",
                              },
                            ].map((opt) => {
                              const isSelected = form.studyField === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => handleFieldChange("studyField", opt.value)}
                                  className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                                >
                                  <span
                                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                      isSelected
                                        ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                        : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                    }`}
                                  >
                                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                  </span>
                                  <span
                                    className={`text-xs sm:text-sm leading-snug transition-colors ${
                                      isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                    }`}
                                  >
                                    {opt.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {form.studyField === "other" && (
                            <div className="pt-2">
                              <input
                                type="text"
                                value={form.studyFieldCustom || ""}
                                onChange={(e) => handleFieldChange("studyFieldCustom", e.target.value)}
                                placeholder={
                                  isRTL
                                    ? "يرجى كتابة التخصص أو البرنامج الأكاديمي المرغوب..."
                                    : "Please specify your desired academic field or program..."
                                }
                                dir={isRTL ? "rtl" : "ltr"}
                                style={{ backgroundColor: "#ffffff", color: "#032C48" }}
                                className="w-full h-11 px-4 text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border !border-slate-200 hover:!border-slate-400 transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40"
                              />
                            </div>
                          )}
                          {errors.studyField && (
                            <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.studyField}</p>
                          )}
                        </div>
                      )}

                      {/* Question 6: مكان تواجدك الحالي وحالتك القانونية */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "أين تتواجد حالياً؟"
                            : "Where are you currently located?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {[
                            {
                              value: "outside_spain",
                              label: isRTL ? "خارج إسبانيا" : "Outside Spain",
                            },
                            {
                              value: "inside_spain_tourist",
                              label: isRTL ? "داخل إسبانيا بتأشيرة شنغن سياحية" : "Inside Spain on Schengen tourist visa",
                            },
                            {
                              value: "inside_spain_arraigo",
                              label: isRTL
                                ? "داخل إسبانيا (وضع غير نظامي / تسوية)"
                                : "Inside Spain (Irregular / Regularization)",
                            },
                            {
                              value: "inside_spain_student",
                              label: isRTL
                                ? "داخل إسبانيا بإقامة طالب سارية (أرغب بالتجديد أو التحويل)"
                                : "Inside Spain with valid student residence",
                            },
                          ].map((opt) => {
                            const isSelected = form.fpLocation === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("fpLocation", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.fpLocation && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.fpLocation}</p>
                        )}
                      </div>

                      {/* Question 7: القدرة المالية / كشف الحساب البنكي */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "هل يتوفر لديك (أو لدى أحد الوالدين كضامن) كشف حساب بنكي يغطي نفقات الدراسة والمعيشة (حوالي 7,000 إلى 8,000 يورو)؟"
                            : "Do you or a parent guarantor have a bank statement covering study and living expenses (~€7,000 - €8,000)?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                          {[
                            {
                              value: "yes",
                              label: isRTL ? "نعم، متوفر" : "Yes, available",
                            },
                            {
                              value: "soon",
                              label: isRTL ? "لا، ولكن يمكنني توفيره قبل موعد التقديم" : "No, but can provide it before filing",
                            },
                            {
                              value: "inquire",
                              label: isRTL ? "غير متوفر / أستفسر عن التكاليف والشروط أولاً" : "Not available / Inquiring about costs first",
                            },
                          ].map((opt) => {
                            const isSelected = form.fpFinancial === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("fpFinancial", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.fpFinancial && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.fpFinancial}</p>
                        )}
                      </div>

                      {/* Optional Notes for FP & Study */}
                      <div>
                        <label
                          htmlFor="message"
                          className="block text-xs font-bold text-[#032C48] mb-1.5"
                        >
                          {isRTL ? "ملاحظات أو استفسارات إضافية (اختياري)" : "Additional Notes or Questions (Optional)"}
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
                                ? "أي تفاصيل إضافية تود مشاركتها حول دراستك، الجامعة المفضلة، أو خطتك الأكاديمية..."
                                : "Any other details you wish to add regarding your studies, preferred university, or academic plan..."
                              : isRTL
                              ? "أي تفاصيل إضافية تود مشاركتها حول مؤهلك، المدينة المفضلة، أو خطتك..."
                              : "Any other details you wish to add regarding your studies, preferred city, or plan..."
                          }
                          dir={isRTL ? "rtl" : "ltr"}
                          style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                          className="w-full p-3 text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border !border-slate-200 hover:!border-slate-400 transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 resize-none"
                        />
                      </div>
                    </motion.div>
                  ) : form.service === "schengen-visa" ? (
                    <motion.div
                      key="schengen-visa-fields"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 sm:p-8 rounded-[var(--articles-radius-card)] bg-[#F8FAFC] border border-slate-200/90 space-y-6 sm:space-y-7"
                    >
                      <div className="pb-3 border-b border-[#032C48]/10">
                        <h3 className="text-xs sm:text-sm font-bold text-[#032C48]">
                          {isRTL
                            ? "أسئلة تقييم ملف تأشيرة شنغن (مصر 🇪🇬)"
                            : "Schengen Visa Assessment Questions"}
                        </h3>
                      </div>

                      {/* Question 1: الغرض من السفر */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "ما هو الغرض الرئيسي من السفر؟"
                            : "What is your main purpose of travel?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {[
                            {
                              value: "tourism",
                              label: isRTL ? "سياحة وقضاء عطلة" : "Tourism & Vacation",
                            },
                            {
                              value: "family_visit",
                              label: isRTL ? "زيارة عائلية أو زيارة أصدقاء" : "Visiting Family or Friends",
                            },
                            {
                              value: "business",
                              label: isRTL ? "رحلة عمل أو حضور مؤتمر / معرض تجاري" : "Business, Conference or Trade Fair",
                            },
                            {
                              value: "treatment_event",
                              label: isRTL ? "علاج أو حضور فعالية / تدريب قصير" : "Medical Treatment, Event or Short Training",
                            },
                            {
                              value: "other",
                              label: isRTL ? "غرض آخر" : "Other Purpose",
                            },
                          ].map((opt) => {
                            const isSelected = form.schengenPurpose === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("schengenPurpose", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.schengenPurpose && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.schengenPurpose}</p>
                        )}
                      </div>

                      {/* Question 2: المرافقون في السفر */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "هل تسافر بمفردك أم بصحبة مرافقين؟"
                            : "Are you traveling alone or with companions?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {[
                            {
                              value: "alone",
                              label: isRTL ? "سأسافر بمفردي" : "Traveling Alone",
                            },
                            {
                              value: "with_spouse",
                              label: isRTL ? "مع الزوج / الزوجة" : "With Spouse",
                            },
                            {
                              value: "with_family",
                              label: isRTL ? "مع العائلة (الزوج والأبناء)" : "With Family (Spouse & Children)",
                            },
                            {
                              value: "with_friends",
                              label: isRTL ? "مع أصدقاء أو وفد عمل" : "With Friends or Colleagues",
                            },
                          ].map((opt) => {
                            const isSelected = form.schengenCompanions === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("schengenCompanions", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.schengenCompanions && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.schengenCompanions}</p>
                        )}
                      </div>

                      {/* Question 3: الوضع المهني والوظيفي */}
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2.5">
                          {isRTL
                            ? "ما هو وضعك الوظيفي أو المهني الحالي؟"
                            : "What is your current employment or professional status?"}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {[
                            {
                              value: "employee",
                              label: isRTL
                                ? "موظف بشركة (خاصة أو حكومية) وتتوفر ورقة عمل (HR Letter)"
                                : "Employed with HR Letter available",
                            },
                            {
                              value: "business_owner",
                              label: isRTL
                                ? "صاحب عمل أو شريك بشركة (يتوفر سجل تجاري وبطاقة ضريبية)"
                                : "Business Owner / Partner (Commercial register & tax card)",
                            },
                            {
                              value: "freelancer",
                              label: isRTL
                                ? "عمل حر / فريلانسر (Freelancer)"
                                : "Self-employed / Freelancer",
                            },
                            {
                              value: "student",
                              label: isRTL
                                ? "طالب (مدرسة أو جامعة)"
                                : "Student (School or University)",
                            },
                            {
                              value: "unemployed_sponsored",
                              label: isRTL
                                ? "بدون عمل حالياً / ربة منزل (بوجود ضامن أو كفيل)"
                                : "Unemployed / Homemaker (with sponsor)",
                            },
                          ].map((opt) => {
                            const isSelected = form.schengenEmployment === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleFieldChange("schengenEmployment", opt.value)}
                                className="inline-flex items-center gap-2.5 cursor-pointer py-1 select-none group text-left rtl:text-right"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                    isSelected
                                      ? "!bg-[#032C48] !border-[#032C48] text-white shadow-xs"
                                      : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-white" />}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm leading-snug transition-colors ${
                                    isSelected ? "font-bold text-[#032C48]" : "font-normal text-[#032C48]/85 group-hover:text-[#032C48]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.schengenEmployment && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.schengenEmployment}</p>
                        )}
                      </div>

                      {/* Optional Notes for Schengen */}
                      <div>
                        <label
                          htmlFor="message"
                          className="block text-xs font-bold text-[#032C48] mb-1.5"
                        >
                          {isRTL ? "ملاحظات أو تفاصيل إضافية (اختياري)" : "Additional Notes or Details (Optional)"}
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={2}
                          value={form.message}
                          onChange={(e) => handleFieldChange("message", e.target.value)}
                          placeholder={
                            isRTL
                              ? "الدولة المستهدفة، تاريخ السفر التقريبي، أو أي تفاصيل ترغب بإضافتها..."
                              : "Target country, approximate travel dates, or any other details..."
                          }
                          dir={isRTL ? "rtl" : "ltr"}
                          style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                          className="w-full p-3 text-xs sm:text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border !border-slate-200 hover:!border-slate-400 transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 resize-none"
                        />
                      </div>
                    </motion.div>
                  ) : (
                    <div>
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
                            ? "يرجى ذكر طبيعة العمل أو الدخل أو مدة الإقامة الحالية في إسبانيا..."
                            : "Please briefly describe your current situation, income, or residency goals..."
                        }
                        dir={isRTL ? "rtl" : "ltr"}
                        style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                        className={`w-full p-3.5 text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 resize-none ${
                          errors.message ? "!border-red-500 !bg-red-50/20" : "!border-slate-200 hover:!border-slate-400"
                        }`}
                      />
                      {errors.message && (
                        <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.message}</p>
                      )}
                    </div>
                  )}

                  {/* 3. Applicant Contact Details (Name, Phone, Email) */}
                  <div className="pt-6 sm:pt-7 border-t border-slate-100 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                        >
                          {t("contact.form.name", "الاسم الكامل")}{" "}
                          <span className="text-[#F15F22]">*</span>
                        </label>
                        <input
                          id="name"
                          name="name"
                          autoComplete="name"
                          type="text"
                          value={form.name}
                          onChange={(e) => handleFieldChange("name", e.target.value)}
                          placeholder={isRTL ? "مثال: محمد أحمد" : "e.g. John Doe"}
                          dir={isRTL ? "rtl" : "ltr"}
                          style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                          className={`w-full h-12 px-4 text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 ${
                            errors.name ? "!border-red-500 !bg-red-50/20" : "!border-slate-200 hover:!border-slate-400"
                          }`}
                        />
                        {errors.name && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.name}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                        >
                          {t("contact.form.phone", "رقم الهاتف / واتساب")}
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          autoComplete="tel"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => handleFieldChange("phone", e.target.value)}
                          placeholder="+34 ..."
                          dir="ltr"
                          style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                          className={`w-full h-12 px-4 text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 ${
                            errors.phone ? "!border-red-500 !bg-red-50/20" : "!border-slate-200 hover:!border-slate-400"
                          }`}
                        />
                        {errors.phone && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs sm:text-sm font-bold text-[#032C48] mb-2"
                      >
                        {t("contact.form.email", "البريد الإلكتروني")}{" "}
                        <span className="text-[#F15F22]">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        autoComplete="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => handleFieldChange("email", e.target.value)}
                        placeholder="name@example.com"
                        dir="ltr"
                        style={{ colorScheme: "light", backgroundColor: "#ffffff", color: "#032C48" }}
                        className={`w-full h-12 px-4 text-sm rounded-[var(--articles-radius-control)] !bg-white !text-[#032C48] border transition-colors shadow-2xs outline-none focus:!border-[#F15F22] focus-visible:[box-shadow:var(--articles-focus-ring)] placeholder:!text-[#032C48]/40 ${
                          errors.email ? "!border-red-500 !bg-red-50/20" : "!border-slate-200 hover:!border-slate-400"
                        }`}
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600 mt-1.5 font-medium">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Marketing & Future Updates Consent Checkbox */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none group">
                      <span className="relative flex items-center justify-center mt-0.5 shrink-0">
                        <input
                          type="checkbox"
                          checked={form.marketingConsent !== false}
                          onChange={(e) => handleFieldChange("marketingConsent", e.target.checked)}
                          className="sr-only peer"
                        />
                        <span
                          className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                            form.marketingConsent !== false
                              ? "!bg-[#F15F22] !border-[#F15F22] text-white shadow-2xs"
                              : "!bg-white !border-[#032C48]/30 group-hover:!border-[#032C48]"
                          }`}
                          style={{ backgroundColor: form.marketingConsent !== false ? "#F15F22" : "#ffffff" }}
                        >
                          {form.marketingConsent !== false && (
                            <Check className="w-3 h-3 stroke-[3] text-white" />
                          )}
                        </span>
                      </span>
                      <span className="text-xs sm:text-[13px] text-[#032C48]/75 group-hover:text-[#032C48] leading-relaxed transition-colors">
                        {isRTL
                          ? "أوافق على استلام مستجدات وتحديثات قانونية وعروض خدمات الهجرة مستقبلاً عبر البريد الإلكتروني."
                          : "I agree to receive future legal updates, immigration news, and relevant service offers via email."}
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading || sent}
                    className={`w-full min-h-[48px] py-3.5 px-6 rounded-[var(--articles-radius-control)] font-bold text-sm sm:text-base transition-[background-color,transform,box-shadow] duration-200 flex items-center justify-center gap-2.5 shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)] ${
                      sent
                        ? "bg-emerald-600 text-white cursor-default"
                        : "bg-[#F15F22] hover:bg-[#d94f18] text-white cursor-pointer active:scale-[0.99]"
                    } disabled:opacity-75`}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{t("contact.form.sending", "جاري إرسال الطلب...")}</span>
                      </>
                    ) : sent ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        <span>{t("contact.form.sent", "تم الإرسال بنجاح! سنتواصل معك قريباً")}</span>
                      </>
                    ) : (
                      <>
                        <span>{t("contact.form.submit", "إرسال طلب الاستشارة المجانية")}</span>
                        <Send className="w-4 h-4 rtl:-scale-x-100" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-xs text-[#032C48]/60 pt-2 text-center">
                    <ShieldCheck className="w-4 h-4 text-[#F15F22] shrink-0" />
                    <span>
                      {isRTL
                        ? "معلوماتك مشفرة ومحمية وفقاً للائحة حماية البيانات العامة في الاتحاد الأوروبي (GDPR)."
                        : "Your data is strictly confidential and protected in accordance with EU GDPR."}
                    </span>
                  </div>

                </form>
              </div>
            </div>

            {/* Right Column: Madrid Headquarters & Direct Contacts (5 cols on lg) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Card 1: Official Madrid Headquarters */}
              <div className="bg-white p-6 sm:p-8 rounded-[var(--articles-radius-card)] border border-[var(--articles-hairline)] shadow-[var(--articles-card-shadow)] space-y-4">
                <div className="flex items-center pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-[var(--articles-radius-control)] bg-slate-100 flex items-center justify-center text-[#F15F22]">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-[#032C48]">
                      {isRTL ? "مكتب مدريد الرئيسي" : "Madrid Official Office"}
                    </h3>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs sm:text-[13px] text-[#032C48]/80 leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold text-[#032C48]">{CONTACT.address}</p>
                      {CONTACT.googleMapsUrl && (
                        <a
                          href={CONTACT.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#c2410c] hover:text-[#9a3412] hover:underline font-bold text-xs"
                        >
                          <span>{isRTL ? "عرض الموقع على خرائط Google" : "View on Google Maps"}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#032C48]/5">
                    <Clock className="w-4 h-4 text-[#F15F22] shrink-0" />
                    <div>
                      <span className="font-semibold text-[#032C48]">
                        {isRTL ? "ساعات العمل: " : "Office Hours: "}
                      </span>
                      <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#032C48]/5">
                    <Phone className="w-4 h-4 text-[#F15F22] shrink-0" />
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-[#032C48]">
                        {isRTL ? "رقم الهاتف:" : "Phone:"}
                      </span>
                      <a
                        href={`tel:${CONTACT.whatsapp.replace(/\s/g, "")}`}
                        dir="ltr"
                        className="text-[#032C48] hover:text-[#F15F22] transition-colors font-medium"
                      >
                        {CONTACT.whatsapp.replace(/^(\+\d{2})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4")}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#032C48]/5">
                    <Mail className="w-4 h-4 text-[#F15F22] shrink-0" />
                    <div>
                      <span className="font-semibold text-[#032C48]">
                        {isRTL ? "البريد الرسمي: " : "Official Email: "}
                      </span>
                      <a
                        href={`mailto:${CONTACT.email}`}
                        className="text-[#032C48] hover:text-[#F15F22] transition-colors font-medium"
                      >
                        {CONTACT.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Instant WhatsApp Direct Contact (No CTA Tags) */}
              <ScrollReveal
                y={14}
                rootMargin="100px 0px"
                className="bg-[#032C48] text-white p-6 sm:p-8 rounded-[var(--articles-radius-card)] border border-[#032C48] shadow-md relative overflow-hidden"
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
                  <h4 className="text-lg font-bold text-white leading-snug">
                    {isRTL ? "هل تفضل التواصل عبر واتساب؟" : "Prefer Instant WhatsApp Chat?"}
                  </h4>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-normal">
                    {isRTL
                      ? "تواصل مباشرة مع مستشارينا المعتمدين في مدريد لطرح أسئلتك وتلقي إجابات سريعة خلال ساعات العمل."
                      : "Chat directly with our certified legal advisors in Madrid to answer your questions during working hours."}
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2.5 py-3 px-5 bg-white hover:bg-white/95 text-[#032C48] font-bold text-sm transition-[background-color,transform] duration-200 rounded-[var(--articles-radius-control)] shadow-md hover:-translate-y-0.5 mt-2 active:scale-[0.99]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>{isRTL ? "تحدث معنا عبر واتساب الآن" : "Chat on WhatsApp Now"}</span>
                  </a>
                </div>
              </ScrollReveal>

              {/* Card 3: Scannable 1-2-3 Assessment Timeline */}
              <ScrollReveal
                y={14}
                delay={0.05}
                rootMargin="100px 0px"
                className="bg-white p-6 sm:p-7 rounded-[var(--articles-radius-card)] border border-[var(--articles-hairline)] shadow-[var(--articles-card-shadow)] space-y-4"
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#032C48] pb-3 border-b border-slate-100">
                  <HelpCircle className="w-4 h-4 text-[#F15F22] shrink-0" />
                  <span>{isRTL ? "ماذا يحدث بعد إرسال الطلب؟" : "What happens after submitting?"}</span>
                </div>
                <ol className="space-y-3.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-[4px] bg-[#032C48] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      1
                    </span>
                    <div>
                      <p className="font-bold text-[#032C48]">
                        {isRTL ? "مراجعة الملف في مدريد" : "Case Review in Madrid"}
                      </p>
                      <p className="mt-0.5">
                        {isRTL
                          ? "يدرس مستشارونا بياناتك الأولية ومصدر الدخل أو الدراسة بدقة."
                          : "Our Madrid desk reviews your background, income, or study goals."}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-[4px] bg-[#032C48] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      2
                    </span>
                    <div>
                      <p className="font-bold text-[#032C48]">
                        {isRTL ? "مطابقة الشروط القانونية" : "Legal Eligibility Check"}
                      </p>
                      <p className="mt-0.5">
                        {isRTL
                          ? "نتأكد من تطابق ملفك مع أحدث لوائح الهجرة الإسبانية السارية."
                          : "We verify your file against current Spanish immigration rules."}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-[4px] bg-[#F15F22] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      3
                    </span>
                    <div>
                      <p className="font-bold text-[#032C48]">
                        {isRTL ? "خطة عمل خلال ٢٤ ساعة" : "Personalized Plan in 24h"}
                      </p>
                      <p className="mt-0.5">
                        {isRTL
                          ? "نتواصل معك بتقرير أولي واضح يحدد المسار والخطوة التالية."
                          : "You receive a clear assessment report and exact next steps."}
                      </p>
                    </div>
                  </li>
                </ol>
              </ScrollReveal>

            </div>

          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(Contact);
