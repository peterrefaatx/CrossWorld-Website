import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Mail,
  Send,
  Users,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RotateCw,
  ExternalLink,
  Search,
  Sparkles,
  Smartphone,
  Monitor,
  Trash2,
  X,
  Layers,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  Eye,
  AtSign,
} from "lucide-react";
import { api } from "@/api/apiClient";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import {
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminCardContent,
  AdminCardSubStrip,
  AdminButton,
  AdminInput,
  AdminDropdown,
  AdminEmptyState,
  AdminConfirmModal,
} from "@/components/admin";
import { toast } from "sonner";
import {
  SERVICE_CATEGORIES,
  SERVICE_TEMPLATES,
  matchesService,
  formatDateTime,
} from "./Submissions";

export default function EmailCampaigns() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { adminTheme, isDark } = useAdminTheme();

  // All submissions loaded from backend for lead segmentation
  const [submissions, setSubmissions] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  // Audience Mode: "direct" (anybody) | "service" (website inquiries by category) | "all" (all inquiries)
  const [audienceMode, setAudienceMode] = useState("direct");

  // Direct / Custom Recipients (anybody without being a service user)
  const [customEmails, setCustomEmails] = useState([]);
  const [emailInput, setEmailInput] = useState("");
  const [emailInputError, setEmailInputError] = useState("");

  // Service Audience Selection
  const [selectedService, setSelectedService] = useState("digital-nomad");
  const [consentOnly, setConsentOnly] = useState(false);
  const [leadSearchQuery, setLeadSearchQuery] = useState("");
  const [showLeadList, setShowLeadList] = useState(false);

  // Email Compose State
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selectedTemplateKey, setSelectedTemplateKey] = useState("custom");
  const [showCtaButton, setShowCtaButton] = useState(true);
  const [showWhatsappButton, setShowWhatsappButton] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("34624783598");

  // Delivery Execution State
  const [testEmail, setTestEmail] = useState("info.crossworldspain@gmail.com");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testEmailSent, setTestEmailSent] = useState(false);
  const [isSendingCampaign, setIsSendingCampaign] = useState(false);
  const [deliveryReport, setDeliveryReport] = useState(null);
  const [previewDevice, setPreviewDevice] = useState("desktop"); // "desktop" | "mobile"
  const [copiedEmails, setCopiedEmails] = useState(false);
  const [mobileTab, setMobileTab] = useState("compose"); // "compose" | "preview"
  const [confirmSend, setConfirmSend] = useState(null);

  const testTimeoutRef = useRef(null);

  useEffect(() => {
    document.title = "CrossWorld | Email Campaigns & Direct Mail";
    return () => {
      if (testTimeoutRef.current) clearTimeout(testTimeoutRef.current);
    };
  }, []);

  // Fetch website submissions for audience segmentation
  useEffect(() => {
    let mounted = true;
    const fetchLeads = async () => {
      try {
        const data = await api.submissions.getAll();
        if (mounted) {
          setSubmissions(Array.isArray(data) ? data : []);
          setLoadingLeads(false);
        }
      } catch (err) {
        console.error("Failed to load submissions for campaigns:", err);
        if (mounted) setLoadingLeads(false);
      }
    };
    fetchLeads();
    return () => {
      mounted = false;
    };
  }, []);

  // Set default message from template when selected
  const handleSelectTemplate = (tplKey) => {
    setSelectedTemplateKey(tplKey);
    if (tplKey === "custom") {
      return;
    }
    const tpl = SERVICE_TEMPLATES[tplKey] || SERVICE_TEMPLATES.default;
    if (tpl) {
      setSubject(tpl.subject || "");
      setMessage(tpl.message || "");
      toast.info(`Loaded "${tplKey}" template`);
    }
  };

  // ── Helper: Parse and add custom emails from input (supports comma, space, semicolon, newline) ──
  const addCustomEmail = (rawText) => {
    setEmailInputError("");
    const trimmed = (rawText || emailInput).trim();
    if (!trimmed) return;

    // Split by commas, semicolons, spaces, newlines
    const parts = trimmed
      .split(/[\s,;]+/)
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const validToAdd = [];
    let hasInvalid = false;

    parts.forEach((p) => {
      if (emailRegex.test(p)) {
        if (!customEmails.includes(p) && !validToAdd.includes(p)) {
          validToAdd.push(p);
        }
      } else {
        hasInvalid = true;
      }
    });

    if (validToAdd.length > 0) {
      setCustomEmails((prev) => [...prev, ...validToAdd]);
      setEmailInput("");
      toast.success(
        `Added ${validToAdd.length} recipient${validToAdd.length > 1 ? "s" : ""}`
      );
      if (hasInvalid) {
        setEmailInputError("Some entries were not valid email addresses and were skipped.");
      }
    } else if (hasInvalid) {
      toast.error("Please enter valid email address(es)");
      setEmailInputError("Please enter valid email address(es) e.g. client@example.com");
    }
  };

  const removeCustomEmail = (em) => {
    setCustomEmails((prev) => prev.filter((item) => item !== em));
    toast.info(`Removed ${em}`);
  };

  const clearAllCustomEmails = () => {
    if (customEmails.length > 0) {
      toast.info(`Cleared ${customEmails.length} custom recipient${customEmails.length > 1 ? "s" : ""}`);
    }
    setCustomEmails([]);
    setEmailInput("");
    setEmailInputError("");
  };

  // ── Service Leads Audience Computation ──
  const serviceFilteredLeads = useMemo(() => {
    return submissions.filter((s) => {
      if (!s.email) return false;
      const match = matchesService(s, selectedService);
      if (!match) return false;
      if (consentOnly) {
        return (
          s.marketingConsent !== false &&
          s.marketingConsent !== "false" &&
          s.marketingConsent !== undefined
        );
      }
      return true;
    });
  }, [submissions, selectedService, consentOnly]);

  const searchedServiceLeads = useMemo(() => {
    if (!leadSearchQuery.trim()) return serviceFilteredLeads;
    const q = leadSearchQuery.toLowerCase();
    return serviceFilteredLeads.filter(
      (s) =>
        (s.name && s.name.toLowerCase().includes(q)) ||
        (s.email && s.email.toLowerCase().includes(q)) ||
        (s.phone && s.phone.includes(q))
    );
  }, [serviceFilteredLeads, leadSearchQuery]);

  // All Leads across all categories
  const allSubscribedLeads = useMemo(() => {
    return submissions.filter((s) => {
      if (!s.email) return false;
      if (consentOnly) {
        return (
          s.marketingConsent !== false &&
          s.marketingConsent !== "false" &&
          s.marketingConsent !== undefined
        );
      }
      return true;
    });
  }, [submissions, consentOnly]);

  // ── Final Recipient List Determination ──
  const finalRecipients = useMemo(() => {
    const list = new Set();
    if (audienceMode === "direct") {
      customEmails.forEach((e) => list.add(e.toLowerCase()));
    } else if (audienceMode === "service") {
      serviceFilteredLeads.forEach((s) => {
        if (s.email && s.email.includes("@")) list.add(s.email.toLowerCase().trim());
      });
      // Also include any custom emails added in direct box
      customEmails.forEach((e) => list.add(e.toLowerCase()));
    } else if (audienceMode === "all") {
      allSubscribedLeads.forEach((s) => {
        if (s.email && s.email.includes("@")) list.add(s.email.toLowerCase().trim());
      });
      customEmails.forEach((e) => list.add(e.toLowerCase()));
    }
    return Array.from(list);
  }, [audienceMode, customEmails, serviceFilteredLeads, allSubscribedLeads]);

  // Copy recipient emails to clipboard
  const handleCopyRecipients = () => {
    if (finalRecipients.length === 0) return;
    navigator.clipboard
      .writeText(finalRecipients.join(", "))
      .then(() => {
        setCopiedEmails(true);
        toast.success(`Copied ${finalRecipients.length} email addresses`);
        setTimeout(() => setCopiedEmails(false), 2000);
      })
      .catch(() => {
        toast.error("Failed to copy email addresses to clipboard");
      });
  };

  // ── Send Test Preview Email ──
  const handleSendTestEmail = async () => {
    if (!subject.trim()) {
      toast.error("Please enter a subject line first.");
      return;
    }
    if (!message.trim()) {
      toast.error("Please enter an email body first.");
      return;
    }
    if (!testEmail.trim() || !testEmail.includes("@")) {
      toast.error("Please enter a valid test recipient email address.");
      return;
    }

    setIsSendingTest(true);
    setTestEmailSent(false);

    try {
      const activeLabel =
        audienceMode === "direct"
          ? "Direct Communication"
          : SERVICE_CATEGORIES.find((c) => c.key === selectedService)?.shortLabel || "Spain Immigration Services";

      await api.submissions.sendCampaign({
        recipients: [testEmail.trim()],
        subject: subject.trim(),
        message: message.trim(),
        serviceLabel: activeLabel,
        isTest: true,
        testEmail: testEmail.trim(),
        isDirect: audienceMode === "direct",
        showCtaButton,
        showWhatsappButton,
        whatsappNumber,
      });

      setTestEmailSent(true);
      toast.success(`Test email sent to ${testEmail.trim()}!`);

      if (testTimeoutRef.current) clearTimeout(testTimeoutRef.current);
      testTimeoutRef.current = setTimeout(() => {
        setTestEmailSent(false);
      }, 7000);
    } catch (err) {
      console.error("Test email error:", err);
      toast.error(err.message || "Failed to send test email");
    } finally {
      setIsSendingTest(false);
    }
  };

  // ── Launch Full Campaign / Send Direct Email ──
  const handleLaunchCampaign = () => {
    if (finalRecipients.length === 0) {
      toast.error(
        audienceMode === "direct"
          ? "Please add at least one recipient email address."
          : "No recipients found for this audience filter."
      );
      return;
    }
    if (!subject.trim()) {
      toast.error("Subject line is required.");
      return;
    }
    if (!message.trim()) {
      toast.error("Email message body is required.");
      return;
    }

    const confirmText =
      audienceMode === "direct" && finalRecipients.length === 1
        ? `Send email directly to ${finalRecipients[0]} from info@crossworldspain.com?`
        : `Send this email campaign to ${finalRecipients.length} recipients from info@crossworldspain.com?`;

    setConfirmSend(confirmText);
  };

  const handleConfirmSend = async () => {
    setConfirmSend(null);
    setIsSendingCampaign(true);
    setDeliveryReport(null);

    try {
      const activeLabel =
        audienceMode === "direct"
          ? "Direct Client Email"
          : SERVICE_CATEGORIES.find((c) => c.key === selectedService)?.shortLabel || "Spain Immigration Services";

      const res = await api.submissions.sendCampaign({
        recipients: finalRecipients,
        subject: subject.trim(),
        message: message.trim(),
        serviceLabel: activeLabel,
        isTest: false,
        isDirect: audienceMode === "direct",
        showCtaButton,
        showWhatsappButton,
        whatsappNumber,
      });

      setDeliveryReport({
        count: finalRecipients.length,
        recipients: finalRecipients,
        sender: res?.data?.sender || "info@crossworldspain.com",
        serviceLabel: activeLabel,
        timestamp: new Date().toISOString(),
        subject: subject.trim(),
      });

      toast.success(
        finalRecipients.length === 1
          ? "Message sent successfully"
          : "Messages sent successfully"
      );
    } catch (err) {
      console.error("Campaign send error:", err);
      toast.error(err.message || "Failed to send email campaign");
    } finally {
      setIsSendingCampaign(false);
    }
  };

  // Fallback: Open in Mail Client via mailto:
  const handleOpenMailClient = () => {
    if (finalRecipients.length === 0) {
      toast.error("No recipients selected");
      return;
    }
    toast.info("Opening system mail client...");
    const bcc = encodeURIComponent(finalRecipients.join(","));
    const subjectEncoded = encodeURIComponent(subject || "CrossWorld Updates");
    const bodyEncoded = encodeURIComponent(message || "");
    const mailtoUrl = `mailto:info@crossworldspain.com?bcc=${bcc}&subject=${subjectEncoded}&body=${bodyEncoded}`;
    window.open(mailtoUrl, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <AdminPageHeader
        title="Email Campaigns & Direct Mail"
        description="Official communication studio: compose direct emails to any individual, or launch targeted editorial broadcasts by immigration service."
        actions={
          <div className="flex items-center gap-2">
            <AdminButton
              variant="outline"
              size="sm"
              onClick={() => navigate("/islamworld/submissions")}
            >
              <span>View Inquiries</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </AdminButton>
          </div>
        }
      />



      {/* ── Mobile Studio Tabs (Only visible on < lg screens) ── */}
      <div className="lg:hidden flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#18181d] border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
        <button
          type="button"
          onClick={() => setMobileTab("compose")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === "compose"
              ? "bg-white dark:bg-[#272730] text-zinc-950 dark:text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          <span>Compose</span>
          {finalRecipients.length > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300">
              {finalRecipients.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === "preview"
              ? "bg-white dark:bg-[#272730] text-zinc-950 dark:text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Preview &amp; Test</span>
          {(subject.trim() || message.trim()) && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#F15F22]" />
          )}
        </button>
      </div>

      {/* ── Main Two-Column Studio Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Audience Selector + Compose Editor */}
        <div className={`lg:col-span-7 space-y-6 ${mobileTab === "preview" ? "hidden lg:block" : ""}`}>
          {/* ── CARD 1: AUDIENCE SELECTOR ── */}
          <AdminCard>
            <AdminCardHeader
              icon={Users}
              title="Select Recipients"
              action={
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-[11px] px-2.5 py-1 rounded-full border bg-zinc-100 dark:bg-[#272730] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 font-semibold">
                    {finalRecipients.length} {finalRecipients.length === 1 ? "Recipient" : "Recipients"}
                  </span>
                </div>
              }
            />

            <AdminCardContent className="space-y-4">
              {/* Audience Mode Switcher (Pill Segments) */}
              <div className="grid grid-cols-3 gap-1 sm:gap-2 p-1 rounded-xl bg-zinc-100 dark:bg-[#18181d] border border-zinc-200/80 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setAudienceMode("direct")}
                  className={`py-2 px-2 sm:px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                    audienceMode === "direct"
                      ? "bg-white dark:bg-[#272730] text-zinc-950 dark:text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <AtSign className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate sm:hidden">Direct</span>
                  <span className="hidden sm:inline">Direct / Anybody</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAudienceMode("service")}
                  className={`py-2 px-2 sm:px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                    audienceMode === "service"
                      ? "bg-white dark:bg-[#272730] text-zinc-950 dark:text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate sm:hidden">By Service</span>
                  <span className="hidden sm:inline">By Service Leads</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAudienceMode("all")}
                  className={`py-2 px-2 sm:px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                    audienceMode === "all"
                      ? "bg-white dark:bg-[#272730] text-zinc-950 dark:text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">All Inquiries</span>
                </button>
              </div>

              {/* ── MODE A: DIRECT / ANYBODY EMAILS ── */}
              {audienceMode === "direct" && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      To: Recipient Email Address(es)
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === "," || e.key === ";") {
                              e.preventDefault();
                              addCustomEmail();
                            }
                          }}
                          placeholder="Type or paste email(s) separated by comma, space or enter..."
                          className="w-full text-xs px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 focus:bg-white dark:focus:bg-[#202026] transition-all"
                        />
                      </div>
                      <AdminButton
                        variant="secondary"
                        size="sm"
                        icon={UserPlus}
                        onClick={() => addCustomEmail()}
                      >
                        Add
                      </AdminButton>
                    </div>

                    {emailInputError && (
                      <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {emailInputError}
                      </p>
                    )}

                  </div>

                  {/* Recipient Chips Container */}
                  {customEmails.length > 0 ? (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-600 dark:text-zinc-400 font-medium">
                          Custom Recipients List ({customEmails.length})
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCopyRecipients}
                            className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            {copiedEmails ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedEmails ? "Copied" : "Copy"}</span>
                          </button>
                          <span>•</span>
                          <button
                            type="button"
                            onClick={clearAllCustomEmails}
                            className="text-[11px] text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            Clear All
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-xl bg-zinc-50/80 dark:bg-[#18181d] border border-zinc-200/70 dark:border-zinc-800">
                        {customEmails.map((email) => (
                          <span
                            key={email}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-white dark:bg-[#272730] border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 shadow-2xs"
                          >
                            <span>{email}</span>
                            <button
                              type="button"
                              onClick={() => removeCustomEmail(email)}
                              className="text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                              title="Remove recipient"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 p-4 text-center">
                      <p className="text-xs text-zinc-400 dark:text-zinc-500">
                        No custom recipients added yet. Enter an email above to send directly.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ── MODE B: SERVICE AUDIENCE ── */}
              {audienceMode === "service" && (
                <div className="space-y-4 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Target Immigration Service
                      </label>
                      <AdminDropdown
                        options={SERVICE_CATEGORIES.map((c) => ({
                          value: c.key,
                          label: c.label,
                        }))}
                        value={selectedService}
                        onChange={(val) => {
                          setSelectedService(val);
                          // Auto prompt template change if user wants
                          if (SERVICE_TEMPLATES[val]) {
                            handleSelectTemplate(val);
                          }
                        }}
                        size="sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Compliance Filter
                      </label>
                      <button
                        type="button"
                        onClick={() => setConsentOnly((prev) => !prev)}
                        className={`w-full py-2 px-3 rounded-lg border text-xs font-medium text-left flex items-center justify-between transition-colors cursor-pointer ${
                          consentOnly
                            ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                            : "bg-zinc-50 dark:bg-[#18181d] border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              consentOnly ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400"
                            }`}
                          />
                          <span>Opt-in Consent Only</span>
                        </span>
                        <span className="text-[10px] uppercase tracking-wider font-semibold opacity-70">
                          {consentOnly ? "Strict" : "All Leads"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Summary Bar */}
                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {serviceFilteredLeads.length} Service Inquiries
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-500">
                        ({selectedService})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowLeadList((prev) => !prev)}
                      className="text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>{showLeadList ? "Hide List" : "Inspect List"}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showLeadList ? "rotate-180" : ""}`} />
                    </button>
                  </div>

                  {/* Collapsible Contact List */}
                  {showLeadList && (
                    <div className="space-y-2 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 bg-zinc-50/50 dark:bg-[#151518]">
                      <div className="flex items-center justify-between gap-2">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                          <input
                            type="text"
                            placeholder="Filter contacts..."
                            value={leadSearchQuery}
                            onChange={(e) => setLeadSearchQuery(e.target.value)}
                            className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#1c1c21] text-zinc-900 dark:text-zinc-100"
                          />
                        </div>
                        <AdminButton variant="outline" size="xs" onClick={handleCopyRecipients}>
                          {copiedEmails ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          <span>Copy Emails</span>
                        </AdminButton>
                      </div>

                      <div className="max-h-48 overflow-y-auto divide-y divide-zinc-200/60 dark:divide-zinc-800 text-xs">
                        {searchedServiceLeads.map((s) => (
                          <div key={s.id} className="py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate block">
                                {s.name || "Client"}
                              </span>
                              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate block">
                                {s.email}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-400">
                              {formatDateTime(s.created_at || s.created_date, i18n.language)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Extra direct emails attachment */}
                  <div className="pt-2 border-t border-dashed border-zinc-200 dark:border-zinc-800">
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                      + Add Extra External Email(s) to this campaign (optional)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Also include partner@lawyer.com, consultant@..."
                        className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCustomEmail();
                          }
                        }}
                      />
                      <AdminButton variant="secondary" size="xs" onClick={() => addCustomEmail()}>
                        Add
                      </AdminButton>
                    </div>

                    {customEmails.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {customEmails.map((email) => (
                          <span
                            key={email}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-100 dark:bg-[#272730] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700"
                          >
                            <span>{email}</span>
                            <button
                              type="button"
                              onClick={() => removeCustomEmail(email)}
                              className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── MODE C: ALL WEBSITE INQUIRIES ── */}
              {audienceMode === "all" && (
                <div className="space-y-3 pt-1">
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        Broadcast to Entire Database
                      </span>
                      <span className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100">
                        {allSubscribedLeads.length} Recipients
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      This will deliver the campaign message to all registered contact inquiries across every legal service (Digital Nomad, Non-Lucrative, Student, Arraigo, and General).
                    </p>
                  </div>
                </div>
              )}
            </AdminCardContent>
          </AdminCard>

          {/* ── Small Line Section: Authenticated Sender ── */}
          <div className="flex items-center justify-between px-2 text-xs text-zinc-600 dark:text-zinc-400 -mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                Authenticated Sender:{" "}
                <strong className="text-zinc-900 dark:text-zinc-100 font-mono">
                  info@crossworldspain.com
                </strong>
              </span>
            </div>
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Verified SMTP
            </span>
          </div>

          {/* ── CARD 2: COMPOSE STUDIO & TEMPLATES ── */}
          <AdminCard>
            <AdminCardHeader
              icon={Send}
              title="Compose Message"
            />

            {/* Small section under header for Templates */}
            <AdminCardSubStrip className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 py-2.5 sm:py-3">
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                <Sparkles className="w-3.5 h-3.5 text-[#F15F22] shrink-0" />
                <span className="font-medium text-zinc-800 dark:text-zinc-200">Templates:</span>
                <span className="text-zinc-400 dark:text-zinc-500 hidden sm:inline">
                  Select a pre-approved legal draft
                </span>
              </div>
              <div className="w-full sm:w-56">
                <AdminDropdown
                  options={[
                    { value: "custom", label: "Custom Message (Blank)" },
                    { value: "digital-nomad", label: "Digital Nomad Visa Updates" },
                    { value: "non-lucrativa", label: "Non-Lucrative Residency" },
                    { value: "study", label: "Student Visa Guidelines" },
                    { value: "formacion-profesional", label: "Vocational Training FP" },
                    { value: "arraigo", label: "Arraigo Regularization" },
                    { value: "general", label: "General Legal Consultation" },
                  ]}
                  value={selectedTemplateKey}
                  onChange={handleSelectTemplate}
                  size="xs"
                />
              </div>
            </AdminCardSubStrip>

            <AdminCardContent className="space-y-4">
              {/* Subject Line */}
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Subject Line <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Spain Digital Nomad Visa Updates & Requirements | CrossWorld"
                  className="w-full text-sm sm:text-xs px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 focus:bg-white dark:focus:bg-[#202026] transition-all font-medium"
                />
              </div>

              {/* Message Body */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Message Body <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] font-mono text-zinc-400">
                    {message.length} chars
                  </span>
                </div>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your official email message here. Paragraphs separated by blank lines will format into clean editorial blocks..."
                  rows={8}
                  className="w-full text-sm sm:text-xs px-3.5 py-3 rounded-xl bg-zinc-50 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 focus:bg-white dark:focus:bg-[#202026] transition-all font-sans leading-relaxed resize-y sm:rows-[12]"
                />
              </div>


              {/* ── Interactive Email Buttons (Call to Actions) ── */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
                      Interactive Call-to-Action Buttons
                    </span>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Enable direct contact action buttons embedded in the delivered email and live preview.
                    </p>
                  </div>
                  <span className="text-[11px] text-zinc-400 hidden sm:inline">
                    Live preview updates instantly
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-8 pt-1">
                  {/* 1. Schedule Consultation Checkbox (Containerless) */}
                  <label className="flex items-start gap-2.5 cursor-pointer select-none group">
                    <input
                      type="checkbox"
                      checked={showCtaButton}
                      onChange={(e) => setShowCtaButton(e.target.checked)}
                      className="mt-0.5 rounded border-zinc-300 dark:border-zinc-700 text-[#F15F22] focus:ring-[#F15F22] w-4 h-4 cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors block">
                        Consultation Portal Button
                      </span>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Schedule a Consultation / التواصل معنا
                      </p>
                    </div>
                  </label>

                  {/* 2. WhatsApp Direct Chat Checkbox (Containerless) */}
                  <label className="flex items-start gap-2.5 cursor-pointer select-none group">
                    <input
                      type="checkbox"
                      checked={showWhatsappButton}
                      onChange={(e) => setShowWhatsappButton(e.target.checked)}
                      className="mt-0.5 rounded border-zinc-300 dark:border-zinc-700 text-[#25D366] focus:ring-[#25D366] w-4 h-4 cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors block">
                        WhatsApp Direct Chat
                      </span>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Chat on WhatsApp / تواصل عبر واتساب (+34 624 783 598)
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* ── Primary Action Dispatch Bar Directly Under Message Body ── */}
              <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800 space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <AdminButton
                    variant="primary"
                    size="md"
                    icon={Send}
                    loading={isSendingCampaign}
                    disabled={finalRecipients.length === 0 || !subject.trim() || !message.trim()}
                    onClick={handleLaunchCampaign}
                    className="flex-1 justify-center text-sm py-2.5 font-semibold shadow-sm"
                  >
                    Send
                  </AdminButton>

                  <AdminButton
                    variant="outline"
                    size="md"
                    icon={ExternalLink}
                    onClick={handleOpenMailClient}
                    disabled={finalRecipients.length === 0}
                    className="justify-center text-xs"
                    title="Open in your default desktop mail application (BCC)"
                  >
                    Open Mail App
                  </AdminButton>
                </div>

                {/* Recipient summary indicator */}
                {finalRecipients.length > 0 && (
                  <div className="flex items-center justify-end text-[11px] text-zinc-400 px-1">
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                      {finalRecipients.length} queued
                    </span>
                  </div>
                )}

                {/* Delivery Report Feedback (if recently sent, containerless) */}
                {deliveryReport && (
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-600 dark:text-emerald-400 pt-1 animate-in fade-in">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {deliveryReport.count === 1
                          ? "Message sent successfully"
                          : "Messages sent successfully"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeliveryReport(null)}
                      className="text-[11px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {/* Quick Jump to Preview Button on Mobile */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileTab("preview");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="lg:hidden w-full py-2.5 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181d] text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#202026] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs mt-2"
                >
                  <Eye className="w-3.5 h-3.5 text-[#F15F22]" />
                  <span>Preview Email Layout &amp; Test Inbox &rarr;</span>
                </button>
              </div>
            </AdminCardContent>
          </AdminCard>
        </div>

        {/* Right Column (5 cols): Live Preview & Test Center */}
        <div className={`lg:col-span-5 space-y-6 ${mobileTab === "compose" ? "hidden lg:block" : ""}`}>
          {/* Mobile Return to Compose Bar */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileTab("compose");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="w-full py-2.5 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#272730] text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs hover:bg-zinc-50 dark:hover:bg-[#202026] transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5 rotate-180 text-zinc-500" />
              <span>&larr; Back to Compose &amp; Audience</span>
            </button>
          </div>
          {/* ── CARD 3: LIVE RESPONSIVE EMAIL PREVIEW (100% UNIFIED WITH ACTUAL EMAIL) ── */}
          <AdminCard>
            <AdminCardHeader
              icon={Eye}
              title="Live Email Preview"
              description="Pixel-perfect rendering synchronized with actual Gmail & Outlook delivery"
              action={
                <div className="flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      previewDevice === "desktop"
                        ? "bg-white dark:bg-[#272730] text-zinc-900 dark:text-zinc-100 shadow-2xs"
                        : "text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                    title="Desktop Preview"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      previewDevice === "mobile"
                        ? "bg-white dark:bg-[#272730] text-zinc-900 dark:text-zinc-100 shadow-2xs"
                        : "text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                    title="Mobile Preview"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            />

            {/* Email Canvas Stage (Simulates Email Client Inbox) */}
            <div className="p-2 sm:p-5 bg-[#f8fafc] dark:bg-[#121215] flex justify-center items-start overflow-hidden">
              <div
                className={`w-full transition-all duration-200 rounded-xl overflow-hidden shadow-sm border border-[#e2e8f0] bg-white text-left font-sans ${
                  previewDevice === "mobile" ? "max-w-[340px]" : "max-w-full"
                }`}
              >
                {/* 1. Top Accent Line (Navy #032C48 & Orange #F15F22) */}
                <div className="h-[3px] bg-[#032C48] border-b-2 border-[#F15F22]" />

                {/* 2. Official Brand Header */}
                <div className="px-4 sm:px-6 py-3.5 sm:py-5 bg-white border-b border-[#f1f5f9] flex items-center justify-between">
                  <img
                    src="https://www.crossworldspain.com/images/email-official-logo.png"
                    alt="CrossWorld"
                    className="h-6 sm:h-7 w-auto object-contain"
                  />
                  <div className="text-[10px] font-mono text-zinc-400 hidden sm:block">
                    info@crossworldspain.com
                  </div>
                </div>

                {/* 3. Content Area */}
                <div className="px-4 sm:px-6 py-4 sm:py-7 space-y-4">
                  {/* Subject Heading */}
                  <h1 className="text-base sm:text-[20px] font-bold text-[#032C48] leading-[1.35] tracking-[-0.3px] m-0 break-words">
                    {subject.trim() || "(Subject Line Preview)"}
                  </h1>

                  {/* Body Paragraphs */}
                  <div className="text-[13.5px] sm:text-[15px] text-[#334155] leading-[1.65] space-y-3.5 max-h-[320px] sm:max-h-[360px] overflow-y-auto pr-1">
                    {message.trim() ? (
                      message
                        .split(/\n\s*\n/)
                        .map((para, idx) => (
                          <p key={idx} className="m-0 whitespace-pre-line leading-relaxed">
                            {para}
                          </p>
                        ))
                    ) : (
                      <p className="text-zinc-400 italic m-0">
                        Type your message in the compose box to preview the exact formatted paragraphs...
                      </p>
                    )}
                  </div>

                  {/* CTA Action Buttons Preview (Stacked Vertically) */}
                  {(showCtaButton || showWhatsappButton) && (
                    <div className="pt-2 pb-1 flex flex-col items-start gap-2.5">
                      {showCtaButton && (
                        <div className="inline-block bg-[#F15F22] text-white text-xs sm:text-[13px] font-semibold px-4 py-2.5 rounded-lg shadow-sm">
                          Schedule a Consultation / التواصل معنا
                        </div>
                      )}
                      {showWhatsappButton && (
                        <div className="inline-block bg-[#25D366] text-white text-xs sm:text-[13px] font-semibold px-4 py-2.5 rounded-lg shadow-sm">
                          Chat on WhatsApp / تواصل عبر واتساب
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 4. Minimal Divider */}
                <div className="px-6">
                  <div className="border-t border-[#f1f5f9]" />
                </div>

                {/* 5. Official Footer */}
                <div className="px-6 py-5 bg-[#fafafa] text-[11px] leading-[1.6] text-[#64748b] space-y-2">
                  <div>
                    <strong className="text-[#032C48] block text-xs font-bold tracking-[0.3px] mb-0.5">
                      CrossWorld
                    </strong>
                    Official inquiries &amp; replies:{" "}
                    <span className="text-[#F15F22] font-semibold">info@crossworldspain.com</span>
                    {" "}&nbsp;|&nbsp;{" "}
                    Website:{" "}
                    <span className="text-[#032C48] font-medium">www.crossworldspain.com</span>
                  </div>

                  <div className="text-[10px] text-[#94a3b8] leading-[1.5] pt-1">
                    {audienceMode === "direct"
                      ? "This is an official communication dispatched from CrossWorld Spain Legal & Immigration Services."
                      : `You are receiving this update because you inquired about ${
                          SERVICE_CATEGORIES.find((c) => c.key === selectedService)?.shortLabel || "Spain Immigration Services"
                        } on CrossWorld. To unsubscribe or update your email preferences, simply reply to this email with "Unsubscribe".`}
                  </div>
                </div>
              </div>
            </div>
          </AdminCard>

          {/* ── CARD 4: SEND TEST PREVIEW ── */}
          <AdminCard>
            <AdminCardHeader
              title="Test Deliverability"
              description="Send an instant test preview to verify your inbox before launching"
            />

            <AdminCardContent className="space-y-3.5">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#18181d] border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Recipient Test Email
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder="Enter test recipient email..."
                    className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-[#151518] border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono"
                  />
                  <AdminButton
                    variant="outline"
                    size="sm"
                    loading={isSendingTest}
                    onClick={handleSendTestEmail}
                  >
                    Send Test
                  </AdminButton>
                </div>

                {testEmailSent && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5 animate-in fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Test preview sent successfully! Check {testEmail}.
                  </p>
                )}
              </div>

              <div className="text-[11px] text-zinc-400 dark:text-zinc-500 space-y-1 text-center pt-0.5">
                <p>
                  • Test email arrives with the exact same HTML template, header, and direct To: address.
                </p>
                <p>
                  • Sender: <strong>info@crossworldspain.com</strong> with direct recipient delivery.
                </p>
              </div>
            </AdminCardContent>
          </AdminCard>
        </div>
      </div>
      <AdminConfirmModal
        open={!!confirmSend}
        onClose={() => setConfirmSend(null)}
        onConfirm={handleConfirmSend}
        title="Send Email Campaign"
        description={confirmSend || ""}
        confirmLabel="Send Now"
        cancelLabel="Cancel"
        variant="warning"
        icon={Send}
      />
    </div>
  );
}
