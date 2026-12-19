import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/api/apiClient";
import {
  Eye,
  EyeOff,
  AlertCircle,
  HelpCircle,
  Sun,
  Moon,
  X,
  Lock,
  Mail,
  Loader2,
  KeyRound,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import SEO from "@/components/SEO";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";

// Helper to retrieve or create a persistent device fingerprint ID
const getOrCreateDeviceId = () => {
  try {
    let id = localStorage.getItem("cw_admin_device_id");
    if (!id) {
      id = "dev_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now().toString(36);
      localStorage.setItem("cw_admin_device_id", id);
    }
    return id;
  } catch {
    return "temp_" + Date.now();
  }
};

// Helper to determine friendly device name (e.g., Windows PC, Mac, iPhone)
const getDeviceName = () => {
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return "Windows PC";
  if (/Macintosh|Mac OS/i.test(ua)) return "Mac";
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua)) return "iPad";
  if (/Android/i.test(ua)) return "Android Device";
  if (/Linux/i.test(ua)) return "Linux PC";
  return "Web Browser";
};

// Helper to safely mask email addresses (e.g. in•••@crossworldspain.com)
const maskEmail = (emailStr) => {
  if (!emailStr || typeof emailStr !== "string") return "your registered administrator email";
  const clean = emailStr.trim();
  if (clean.toLowerCase() === "info@crossworldspain.com") return "in•••@crossworldspain.com";
  const [user, domain] = clean.split("@");
  if (!domain) return clean;
  const maskedUser = user.length <= 2 ? user[0] + "***" : `${user.slice(0, 2)}•••${user.slice(-1)}`;
  return `${maskedUser}@${domain}`;
};

// Helper to sanitize any error or validation message so info@crossworldspain.com is never leaked
const sanitizeMessage = (msg) => {
  if (!msg || typeof msg !== "string") return "";
  return msg.replace(/info@crossworldspain\.com/gi, "your registered administrator email");
};

function resolveSafeRedirect(redirectParam, role, defaultPortal = "admin") {
  const defaultDest =
    defaultPortal === "team"
      ? "/team/files"
      : role === "staff"
      ? "/datacenter"
      : "/islamworld";

  if (
    !redirectParam ||
    typeof redirectParam !== "string" ||
    /[\x00-\x1f\\]/.test(redirectParam) ||
    !redirectParam.startsWith("/") ||
    redirectParam.startsWith("//")
  ) {
    return defaultDest;
  }
  try {
    const resolved = new URL(redirectParam, "https://crossworldspain.com");
    if (resolved.origin !== "https://crossworldspain.com") {
      return defaultDest;
    }
    const cleanPath = `${resolved.pathname}${resolved.search}${resolved.hash}`;
    if (cleanPath.startsWith("/islamworld/login") || cleanPath.startsWith("/team/login")) {
      return defaultDest;
    }
    if (role === "staff" && cleanPath.startsWith("/islamworld")) {
      return "/datacenter";
    }
    return cleanPath;
  } catch {
    return defaultDest;
  }
}

function LoginContent({ defaultPortal = "admin" }) {
  // Navigation & Auth
  const { user, login, verify2FA, isAuthenticated, isLoadingAuth } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();
  const redirectParam = searchParams.get("redirect");

  // Step state: 'password' | '2fa'
  const [step, setStep] = useState("password");

  // Step 1: Password inputs with Remember Me prefill
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem("cw_admin_remember_email") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return localStorage.getItem("cw_admin_remember_me") === "true";
    } catch {
      return false;
    }
  });

  // Step 2: 2-Step Verification state
  const [tempToken, setTempToken] = useState("");
  const [emailHint, setEmailHint] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [trustDevice, setTrustDevice] = useState(true);
  const [cooldown, setCooldown] = useState(60);
  const [resending, setResending] = useState(false);

  // UI state
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Refs for 6-digit OTP input boxes
  const otpInputsRef = useRef([]);

  useEffect(() => {
    document.title = step === "2fa" 
      ? "2-Step Verification – CrossWorld Admin" 
      : "Sign in – CrossWorld Admin Console";
  }, [step]);

  // Switch Apple Touch Icon, Web Manifest and App Title specifically for /islamworld PWA
  useEffect(() => {
    let touchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    const prevTouchHref = touchIcon ? touchIcon.getAttribute("href") : null;
    if (touchIcon) {
      touchIcon.setAttribute("href", "/admin-apple-touch-icon.png?v=21");
    }

    let manifest = document.querySelector('link[rel="manifest"]');
    const prevManifestHref = manifest ? manifest.getAttribute("href") : null;
    if (manifest) {
      manifest.setAttribute("href", "/admin.webmanifest?v=21");
    }

    let appTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const prevTitle = appTitle ? appTitle.getAttribute("content") : null;
    if (appTitle) {
      appTitle.setAttribute("content", "CrossWorld Admin");
    }

    return () => {
      if (touchIcon && prevTouchHref) touchIcon.setAttribute("href", prevTouchHref);
      if (manifest && prevManifestHref) manifest.setAttribute("href", prevManifestHref);
      if (appTitle && prevTitle) appTitle.setAttribute("content", prevTitle);
    };
  }, []);

  // Initialize Service Worker for Admin PWA Standalone Lifecycle
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      if (window.location.protocol === "https:" || window.location.hostname === "localhost") {
        navigator.serviceWorker.register("/admin-sw.js").catch(() => {});
      }
    }
  }, []);

  // Live cooldown timer for Resend code
  useEffect(() => {
    if (step !== "2fa" || cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, cooldown]);

  // Focus the first OTP box whenever entering the 2fa step
  useEffect(() => {
    if (step === "2fa") {
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    }
  }, [step]);

  // ── Synchronous Instant Redirect during Render Phase (after all hooks) ──
  if (isAuthenticated) {
    return <Navigate to={resolveSafeRedirect(redirectParam, user?.role, defaultPortal)} replace />;
  }

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-[#F0F4F9] dark:bg-[#081726] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#1A73E8] border-t-transparent animate-spin" />
      </div>
    );
  }

  // ── Step 1: Submit Password ──
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email address and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const deviceId = getOrCreateDeviceId();
      const deviceName = getDeviceName();

      const result = await login(email.trim(), password, deviceId, deviceName);

      // Case A: Device was already trusted -> Logged in directly!
      if (result.status === "success") {
        try {
          if (rememberMe) {
            localStorage.setItem("cw_admin_remember_email", email.trim());
            localStorage.setItem("cw_admin_remember_me", "true");
          } else {
            localStorage.removeItem("cw_admin_remember_email");
            localStorage.removeItem("cw_admin_remember_me");
          }
        } catch {}
        toast.success("Welcome back! Signed in to CrossWorld.");
        navigate(resolveSafeRedirect(redirectParam, result.user?.role, defaultPortal), { replace: true });
        return;
      }

      // Case B: Device is new / untrusted -> 2-Step Verification required
      if (result.status === "2fa_required") {
        setTempToken(result.tempToken);
        setEmailHint(result.emailHint ? maskEmail(result.emailHint) : "in•••@crossworldspain.com");
        setOtp(["", "", "", "", "", ""]);
        setCooldown(60);
        setStep("2fa");
        toast.info("A 6-digit verification code was sent to your registered administrator email.");
      }
    } catch (err) {
      const msg = sanitizeMessage(
        err.message ||
        "Wrong email or password. Try again or contact your systems administrator."
      );
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Handle 6-Digit OTP Inputs ──
  const handleOtpChange = (index, value) => {
    // Only accept numeric digits
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      return;
    }

    // Handle full 6-digit paste or multiple digits
    if (cleaned.length > 1) {
      const digits = cleaned.slice(0, 6).split("");
      const newOtp = [...otp];
      digits.forEach((d, i) => {
        if (i < 6) newOtp[i] = d;
      });
      setOtp(newOtp);
      const nextFocus = Math.min(digits.length, 5);
      otpInputsRef.current[nextFocus]?.focus();
      return;
    }

    // Single digit input
    const newOtp = [...otp];
    newOtp[index] = cleaned[0];
    setOtp(newOtp);
    if (index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    const digits = pasted.slice(0, 6).split("");
    const newOtp = [...otp];
    digits.forEach((d, i) => {
      if (i < 6) newOtp[i] = d;
    });
    setOtp(newOtp);
    const nextFocus = Math.min(digits.length, 5);
    otpInputsRef.current[nextFocus]?.focus();
  };

  // ── Step 2: Submit 2FA Code ──
  const handle2FASubmit = async (e) => {
    e.preventDefault();
    const fullCode = otp.join("");
    if (fullCode.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const deviceId = getOrCreateDeviceId();
      const deviceName = getDeviceName();

      const result = await verify2FA({
        tempToken,
        code: fullCode,
        deviceId,
        deviceName,
        trustDevice,
      });

      if (result.status === "success") {
        try {
          if (rememberMe) {
            localStorage.setItem("cw_admin_remember_email", email.trim());
            localStorage.setItem("cw_admin_remember_me", "true");
          } else {
            localStorage.removeItem("cw_admin_remember_email");
            localStorage.removeItem("cw_admin_remember_me");
          }
        } catch {}
        toast.success(
          trustDevice
            ? "Device verified & trusted! Welcome back."
            : "Verification successful! Welcome back."
        );
        navigate(resolveSafeRedirect(redirectParam, result.user?.role, defaultPortal), { replace: true });
      }
    } catch (err) {
      const msg = sanitizeMessage(err.message || "Invalid verification code. Please check your inbox and try again.");
      setError(msg);
      // Reset inputs slightly to prompt re-entry
      otpInputsRef.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Resend Code ──
  const handleResendCode = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError("");

    try {
      await api.auth.resend2FA(tempToken);
      setCooldown(60);
      setOtp(["", "", "", "", "", ""]);
      toast.success("A fresh 6-digit code has been sent to your registered administrator email.");
      otpInputsRef.current[0]?.focus();
    } catch (err) {
      const msg = sanitizeMessage(err.message || "Could not resend code. Please try again shortly.");
      setError(msg);
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  const toggleTheme = () => {
    setAdminTheme(isDark ? "zinc" : "dark");
  };

  return (
    <div
      className="min-h-dvh min-h-screen flex flex-col justify-between items-center px-4 sm:px-6 py-6 sm:py-10 bg-white dark:bg-[#081726] text-[#202124] dark:text-[#E8F0F8] font-gsc admin-scope selection:bg-[#D3E3FD] selection:text-[#041E49]"
      dir="ltr"
    >
      <SEO fallbackTitle="Sign in – CrossWorld Admin Console" noindex={true} />

      {/* Spacer to balance vertical centering */}
      <div className="hidden sm:block h-2" />

      {/* ── Main Sign-In Form (No Box Container) ── */}
      <div className="w-full max-w-[400px] sm:max-w-[440px] my-auto px-1 sm:px-0">
        <div className="relative p-2 sm:p-4 transition-all duration-200">
          
          {/* Linear Indeterminate Progress Bar */}
          <div
            className={`absolute -top-2 left-2 right-2 h-[3px] rounded-full overflow-hidden transition-colors ${
              loading ? "bg-[#D3E3FD] dark:bg-[#0E4B82]" : "bg-transparent"
            }`}
          >
            {loading && (
              <div className="h-full bg-[#1A73E8] dark:bg-[#8AB4F8] rounded-full animate-google-progress" />
            )}
          </div>

          {/* ═══════════════════════════════════════════════
              STEP 1: PASSWORD SIGN-IN
          ═══════════════════════════════════════════════ */}
          {step === "password" && (
            <div>
              {/* Header */}
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="flex items-center justify-center w-full pb-1">
                  <img
                    src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
                    alt="CrossWorld"
                    className="h-9 sm:h-10 w-auto object-contain"
                  />
                </div>

                <div className="pt-1">
                  <h1 className="text-2xl sm:text-[28px] font-normal text-[#202124] dark:text-[#E8F0F8] tracking-tight leading-tight">
                    Sign in
                  </h1>
                  <p className="text-[14px] sm:text-[15px] text-[#5F6368] dark:text-[#94ADC7] mt-1.5 font-normal">
                    to continue to the admin panel
                  </p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handlePasswordSubmit} className="mt-8 space-y-5" noValidate>
                
                {/* Email Field - Google Material 3 Outlined Style */}
                <div className="space-y-1.5">
                  <div
                    className={`relative rounded-lg transition-all ${
                      error
                        ? "border border-[#D93025] ring-1 ring-[#D93025] bg-white dark:bg-[#162C46]"
                        : "border border-[#747775]/50 dark:border-0 hover:border-[#1F1F1F] focus-within:border-[#1A73E8] focus-within:ring-1 focus-within:ring-[#1A73E8] dark:focus-within:ring-2 dark:focus-within:ring-[#8AB4F8] bg-white dark:bg-[#162C46]"
                    }`}
                  >
                    <div className="px-3.5 pt-2.5 pb-2">
                      <label
                        htmlFor="admin-email-input"
                        className={`block text-[11px] font-medium tracking-wide transition-colors ${
                          error
                            ? "text-[#D93025] dark:text-[#F28B82]"
                            : "text-[#5F6368] dark:text-[#94ADC7]"
                        }`}
                      >
                        Email or username
                      </label>
                      <input
                        id="admin-email-input"
                        type="email"
                        autoComplete="username email"
                        autoFocus
                        required
                        aria-invalid={!!error}
                        aria-describedby={error ? "admin-login-error" : undefined}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError("");
                        }}
                        style={{ colorScheme: isDark ? "dark" : "light" }}
                        className="w-full bg-transparent border-0 outline-none text-base sm:text-[15px] text-[#202124] dark:text-[#E8F0F8] p-0 focus:ring-0 shadow-none font-normal"
                      />
                    </div>
                  </div>
                </div>

                {/* Password Field - Google Material 3 Outlined Style */}
                <div className="space-y-1.5">
                  <div
                    className={`relative rounded-lg transition-all ${
                      error
                        ? "border border-[#D93025] ring-1 ring-[#D93025] bg-white dark:bg-[#162C46]"
                        : "border border-[#747775]/50 dark:border-0 hover:border-[#1F1F1F] focus-within:border-[#1A73E8] focus-within:ring-1 focus-within:ring-[#1A73E8] dark:focus-within:ring-2 dark:focus-within:ring-[#8AB4F8] bg-white dark:bg-[#162C46]"
                    }`}
                  >
                    <div className="flex items-center px-3.5 pt-2.5 pb-2">
                      <div className="flex-1 min-w-0">
                        <label
                          htmlFor="admin-password-input"
                          className={`block text-[11px] font-medium tracking-wide transition-colors ${
                            error
                              ? "text-[#D93025] dark:text-[#F28B82]"
                              : "text-[#5F6368] dark:text-[#94ADC7]"
                          }`}
                        >
                          Enter your password
                        </label>
                        <input
                          id="admin-password-input"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          aria-invalid={!!error}
                          aria-describedby={error ? "admin-login-error" : undefined}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (error) setError("");
                          }}
                          style={{ colorScheme: isDark ? "dark" : "light" }}
                          className="w-full bg-transparent border-0 outline-none text-base sm:text-[15px] text-[#202124] dark:text-[#E8F0F8] p-0 focus:ring-0 shadow-none font-normal"
                        />
                      </div>

                      {/* Google Style Circular Show/Hide Toggle */}
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8] hover:bg-black/5 dark:hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus:outline-none transition-colors shrink-0 ml-1 cursor-pointer"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Google Red Error Alert Banner */}
                {error && (
                  <div
                    id="admin-login-error"
                    role="alert"
                    aria-live="polite"
                    className="flex items-start gap-2 text-xs text-[#D93025] dark:text-[#F28B82] pt-0.5 leading-snug animate-fadeIn"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Forgot Password Link */}
                <div className="pt-0.5">
                  <button
                    type="button"
                    onClick={() => setHelpOpen(true)}
                    className="text-sm font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer inline-flex items-center"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Stay Signed In Checkbox */}
                <div className="pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8] transition-colors">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#DADCE0] dark:border-0 accent-[#1A73E8] dark:accent-[#8AB4F8] cursor-pointer"
                    />
                    <span>Stay signed in on this device</span>
                  </label>
                </div>

                {/* Private Browsing Disclaimer */}
                <div className="pt-3 text-[12px] text-[#5F6368] dark:text-[#94ADC7] leading-relaxed">
                  <span>Not your device? Use a private browsing window to sign in securely.</span>{" "}
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="text-[#1A73E8] dark:text-[#8AB4F8] hover:underline font-medium cursor-pointer"
                  >
                    Learn more
                  </button>
                </div>

                {/* Actions: Primary CTA Button (Full width on mobile, right aligned on desktop) */}
                <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3 sm:py-2.5 rounded-full text-sm font-medium bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#092746] shadow-[0_1px_2px_rgba(60,64,67,0.3)] hover:shadow transition-all disabled:opacity-60 cursor-pointer min-w-[100px] select-none text-center"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Signing in...</span>
                      </span>
                    ) : (
                      "Next"
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ═══════════════════════════════════════════════
              STEP 2: GOOGLE 2-STEP VERIFICATION (6-DIGIT CODE)
          ═══════════════════════════════════════════════ */}
          {step === "2fa" && (
            <div className="animate-fadeIn">
              {/* Header */}
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="flex flex-col items-center justify-center w-full space-y-2.5 pb-1">
                  <img
                    src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
                    alt="CrossWorld"
                    className="h-9 sm:h-10 w-auto object-contain"
                  />

                  {/* 2-Step Verification Badge */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] text-[11px] font-medium text-[#1A73E8] dark:text-[#C2E7FF] select-none">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span className="tracking-tight text-[11px]">2-Step Verification</span>
                  </div>
                </div>

                <div className="pt-1">
                  <h1 className="text-2xl sm:text-[28px] font-normal text-[#202124] dark:text-[#E8F0F8] tracking-tight leading-tight">
                    Check your email
                  </h1>
                  <p className="text-[13px] sm:text-[14px] text-[#5F6368] dark:text-[#94ADC7] mt-1.5 leading-relaxed">
                    A 6-digit verification code was sent to:
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-2 rounded-md bg-[#F1F3F4] dark:bg-[#162C46] text-xs font-mono font-medium text-[#202124] dark:text-[#E8F0F8]">
                    <Mail className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span>{maskEmail(emailHint)}</span>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handle2FASubmit} className="mt-8 space-y-6" noValidate>
                
                {/* 6-Digit OTP Boxes Container */}
                <div>
                  <label className="block text-[11px] font-medium text-[#5F6368] dark:text-[#94ADC7] mb-2.5 tracking-wide text-center">
                    Enter the 6-digit code
                  </label>

                  <div className="flex items-center justify-center gap-1.5 sm:gap-2.5" onPaste={handleOtpPaste}>
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (otpInputsRef.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        aria-label={`Verification code digit ${index + 1} of 6`}
                        aria-invalid={!!error}
                        aria-describedby={error ? "admin-2fa-error" : undefined}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className={`w-11 sm:w-13 h-12 sm:h-14 text-center font-mono text-xl sm:text-2xl font-semibold rounded-xl transition-all ${
                          error
                            ? "border border-[#D93025] ring-1 ring-[#D93025] bg-white dark:bg-[#162C46] text-[#D93025]"
                            : "border border-[#747775]/50 dark:border-0 hover:border-[#1F1F1F] focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20 dark:focus:ring-2 dark:focus:ring-[#8AB4F8] bg-white dark:bg-[#162C46] text-[#202124] dark:text-[#E8F0F8]"
                        } outline-none`}
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                      />
                    ))}
                  </div>
                </div>

                {/* Error Banner */}
                {error && (
                  <div
                    id="admin-2fa-error"
                    role="alert"
                    aria-live="polite"
                    className="flex items-start gap-2 text-xs text-[#D93025] dark:text-[#F28B82] pt-0.5 leading-snug animate-fadeIn"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Resend Link with 60s Live Cooldown */}
                <div className="flex items-center justify-between text-xs pt-1">
                  {cooldown > 0 ? (
                    <span className="text-[#5F6368] dark:text-[#94ADC7] select-none">
                      Resend code in <strong className="font-mono text-[#202124] dark:text-[#E8F0F8]">0:{cooldown < 10 ? `0${cooldown}` : cooldown}</strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={resending}
                      className="text-[#1A73E8] dark:text-[#8AB4F8] hover:underline font-medium cursor-pointer"
                    >
                      {resending ? "Sending code..." : "Resend code"}
                    </button>
                  )}

                  <span className="text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                    Expires in 10 mins
                  </span>
                </div>

                {/* Trusted Device Checkbox ("Don't ask again on this device") */}
                <div className="p-3.5 rounded-xl bg-[#F8FAFD] dark:bg-[#162C46] border border-[#DADCE0]/60 dark:border-0 space-y-1">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs font-medium text-[#202124] dark:text-[#E8F0F8]">
                    <input
                      type="checkbox"
                      checked={trustDevice}
                      onChange={(e) => setTrustDevice(e.target.checked)}
                      className="w-4 h-4 rounded border-[#DADCE0] dark:border-0 accent-[#1A73E8] dark:accent-[#8AB4F8] cursor-pointer"
                    />
                    <span>Don't ask again on this device</span>
                  </label>
                  <p className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] pl-6.5 leading-relaxed">
                    CrossWorld will remember this computer so you won't need to enter a code on future logins.
                  </p>
                </div>

                {/* Bottom Actions: Back to Email + Verify Next Button */}
                <div className="flex items-center justify-between pt-4 sm:pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("password");
                      setError("");
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:bg-[#1A73E8]/10 dark:hover:bg-[#8AB4F8]/10 px-3 py-2 -ml-2 rounded-full transition-colors cursor-pointer select-none"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    disabled={loading || otp.join("").length < 6}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#092746] shadow-[0_1px_2px_rgba(60,64,67,0.3)] hover:shadow transition-all disabled:opacity-50 cursor-pointer min-w-[96px] select-none"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Verifying...</span>
                      </span>
                    ) : (
                      "Next"
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* ── Signature Google Bottom Bar (Cleanly docked at footer) ── */}
      <footer className="w-full max-w-[400px] sm:max-w-[440px] mt-auto pt-8 pb-2 px-3 flex items-center justify-between text-xs text-[#5F6368] dark:text-[#94ADC7] select-none">
        {/* Left: Language Indicator */}
        <span className="hover:text-[#202124] dark:hover:text-[#E8F0F8] transition-colors cursor-default">
          English (United States)
        </span>

        {/* Right: Help, Privacy, Theme Toggle */}
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="hover:text-[#202124] dark:hover:text-[#E8F0F8] transition-colors cursor-pointer py-1"
          >
            Help
          </button>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="hover:text-[#202124] dark:hover:text-[#E8F0F8] transition-colors cursor-pointer py-1"
          >
            Privacy
          </button>

          {/* Google M3 Theme Switcher Icon */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8] focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus:outline-none transition-colors cursor-pointer"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#FDD663]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </footer>

      {/* ── Modal: Help & Account Recovery (Google M3 Style) ── */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fadeIn"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#0F2136] border-0 sm:border sm:border-[#DADCE0] dark:sm:border-0 rounded-[28px] p-6 sm:p-7 shadow-xl dark:shadow-none space-y-4 text-left font-gsc"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] flex items-center justify-center text-[#1A73E8] dark:text-[#C2E7FF]">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-medium text-[#202124] dark:text-[#E8F0F8]">
                  Account & Sign-in Help
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#5F6368] dark:text-[#94ADC7] leading-relaxed">
              <p>
                Access to the CrossWorld Administration Console is restricted to authorized team members and internal staff.
              </p>
              <p>
                Administrative credentials and 2-Step verification access are provisioned directly to team members. If you need a new password, have forgotten your credentials, or need your 2-Step verification access updated, please reach out directly through our internal team communication channels.
              </p>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-5 py-2 rounded-full text-xs font-medium bg-[#1A73E8] hover:bg-[#1557B0] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#092746] transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Private Browsing & Security (Google M3 Style) ── */}
      {privacyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fadeIn"
          onClick={() => setPrivacyOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#0F2136] border-0 sm:border sm:border-[#DADCE0] dark:sm:border-0 rounded-[28px] p-6 sm:p-7 shadow-xl dark:shadow-none space-y-4 text-left font-gsc"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] flex items-center justify-center text-[#1A73E8] dark:text-[#C2E7FF]">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-medium text-[#202124] dark:text-[#E8F0F8]">
                  Signing In Safely
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#94ADC7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#5F6368] dark:text-[#94ADC7] leading-relaxed">
              <p>
                When accessing the CrossWorld Admin Console from a shared or public computer:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Always use an Incognito / Private window so authentication cookies and search history are not preserved.
                </li>
                <li>
                  Do not select <strong className="text-[#202124] dark:text-[#E8F0F8]">"Don't ask again on this device"</strong> on shared or public workstations.
                </li>
                <li>
                  When finished, click <strong className="text-[#202124] dark:text-[#E8F0F8]">Sign out</strong> from the top navigation bar and close all browser windows.
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="px-5 py-2 rounded-full text-xs font-medium bg-[#1A73E8] hover:bg-[#1557B0] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#092746] transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Login({ defaultPortal = "admin" }) {
  return (
    <AdminThemeProvider>
      <LoginContent defaultPortal={defaultPortal} />
    </AdminThemeProvider>
  );
}
