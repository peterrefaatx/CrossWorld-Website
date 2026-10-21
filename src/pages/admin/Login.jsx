import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/api/apiClient";
import {
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  HelpCircle,
  Sun,
  Moon,
  Copy,
  Check,
  X,
  Lock,
  Mail,
  Loader2,
  KeyRound,
  ArrowLeft,
  Smartphone,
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

function LoginContent() {
  // Navigation & Auth
  const { login, verify2FA } = useAuth();
  const navigate = useNavigate();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  // Step state: 'password' | '2fa'
  const [step, setStep] = useState("password");

  // Step 1: Password inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Step 2: 2-Step Verification state
  const [tempToken, setTempToken] = useState("");
  const [emailHint, setEmailHint] = useState("info@crossworldspain.com");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [trustDevice, setTrustDevice] = useState(true);
  const [cooldown, setCooldown] = useState(60);
  const [resending, setResending] = useState(false);

  // UI state
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Refs for 6-digit OTP input boxes
  const otpInputsRef = useRef([]);

  useEffect(() => {
    document.title = step === "2fa" 
      ? "2-Step Verification – CrossWorld Admin" 
      : "Sign in – CrossWorld Admin Console";
  }, [step]);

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
        toast.success("Welcome back! Signed in to Admin Console.");
        navigate("/islamworld");
        return;
      }

      // Case B: Device is new / untrusted -> 2-Step Verification required
      if (result.status === "2fa_required") {
        setTempToken(result.tempToken);
        setEmailHint(result.emailHint || "info@crossworldspain.com");
        setOtp(["", "", "", "", "", ""]);
        setCooldown(60);
        setStep("2fa");
        toast.info("A 6-digit verification code was sent to " + (result.emailHint || "info@crossworldspain.com"));
      }
    } catch (err) {
      const msg =
        err.message ||
        "Wrong email or password. Try again or contact your systems administrator.";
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
        toast.success(
          trustDevice
            ? "Device verified & trusted! Welcome back."
            : "Verification successful! Welcome back."
        );
        navigate("/islamworld");
      }
    } catch (err) {
      const msg = err.message || "Invalid verification code. Please check your inbox and try again.";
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
      toast.success("A fresh 6-digit code has been sent to info@crossworldspain.com");
      otpInputsRef.current[0]?.focus();
    } catch (err) {
      const msg = err.message || "Could not resend code. Please try again shortly.";
      setError(msg);
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  const handleCopySupportEmail = () => {
    navigator.clipboard?.writeText("info@crossworldspain.com");
    setCopiedEmail(true);
    toast.success("Support email copied to clipboard");
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const toggleTheme = () => {
    setAdminTheme(isDark ? "zinc" : "dark");
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between items-center px-4 py-8 sm:py-12 bg-white sm:bg-[#F0F4F9] dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] font-gsc admin-scope selection:bg-[#D3E3FD] selection:text-[#041E49] transition-colors duration-200"
      dir="ltr"
    >
      <SEO fallbackTitle="Sign in – CrossWorld Admin Console" noindex={true} />

      {/* Spacer to balance vertical centering */}
      <div className="hidden sm:block h-2" />

      {/* ── Main Google Sign-In Card Container ── */}
      <div className="w-full max-w-[450px] sm:max-w-[480px]">
        <div className="bg-white dark:bg-[#282A2C] border-0 sm:border sm:border-[#DADCE0] dark:sm:border-0 rounded-3xl sm:rounded-[28px] p-6 sm:p-10 relative overflow-hidden shadow-none sm:shadow-[0_1px_3px_0_rgba(60,64,67,0.12),0_1px_2px_0_rgba(60,64,67,0.08)] dark:shadow-none transition-all duration-200">
          
          {/* Google Linear Indeterminate Progress Bar */}
          <div
            className={`absolute top-0 left-0 right-0 h-[3.5px] overflow-hidden transition-colors ${
              loading ? "bg-[#D3E3FD] dark:bg-[#004A77]" : "bg-transparent"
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
              <div className="flex flex-col items-start space-y-3">
                <div className="flex items-center justify-between w-full">
                  <img
                    src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
                    alt="CrossWorld"
                    className="h-7 sm:h-8 w-auto object-contain shrink-0"
                  />

                  {/* Google 4-Color Console Indicator Badge */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6] select-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4285F4]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EA4335]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FBBC05]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#34A853]" />
                    <span className="ml-1 tracking-tight text-[11px]">Admin Console</span>
                  </div>
                </div>

                <div className="pt-2">
                  <h1 className="text-2xl sm:text-[28px] font-normal text-[#202124] dark:text-[#E8EAED] tracking-tight leading-tight">
                    Sign in
                  </h1>
                  <p className="text-[14px] sm:text-[15px] text-[#202124] dark:text-[#9AA0A6] mt-1.5 font-normal">
                    to continue to CrossWorld Admin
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
                        ? "border border-[#D93025] ring-1 ring-[#D93025] bg-white dark:bg-[#303134]"
                        : "border border-[#747775]/50 dark:border-0 hover:border-[#1F1F1F] focus-within:border-[#1A73E8] focus-within:ring-1 focus-within:ring-[#1A73E8] dark:focus-within:ring-2 dark:focus-within:ring-[#8AB4F8] bg-white dark:bg-[#303134]"
                    }`}
                  >
                    <div className="px-3.5 pt-2.5 pb-1.5">
                      <label
                        htmlFor="admin-email-input"
                        className={`block text-[11px] font-medium tracking-wide transition-colors ${
                          error
                            ? "text-[#D93025] dark:text-[#F28B82]"
                            : "text-[#5F6368] dark:text-[#9AA0A6]"
                        }`}
                      >
                        Email or username
                      </label>
                      <input
                        id="admin-email-input"
                        type="email"
                        autoComplete="email"
                        autoFocus
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError("");
                        }}
                        placeholder="admin@crossworldspain.com"
                        style={{ colorScheme: isDark ? "dark" : "light" }}
                        className="w-full bg-transparent border-0 outline-none text-[15px] text-[#202124] dark:text-[#E8EAED] placeholder-[#5F6368]/60 dark:placeholder-[#9AA0A6]/60 p-0 focus:ring-0 shadow-none font-normal"
                      />
                    </div>
                  </div>
                </div>

                {/* Password Field - Google Material 3 Outlined Style */}
                <div className="space-y-1.5">
                  <div
                    className={`relative rounded-lg transition-all ${
                      error
                        ? "border border-[#D93025] ring-1 ring-[#D93025] bg-white dark:bg-[#303134]"
                        : "border border-[#747775]/50 dark:border-0 hover:border-[#1F1F1F] focus-within:border-[#1A73E8] focus-within:ring-1 focus-within:ring-[#1A73E8] dark:focus-within:ring-2 dark:focus-within:ring-[#8AB4F8] bg-white dark:bg-[#303134]"
                    }`}
                  >
                    <div className="flex items-center px-3.5 pt-2.5 pb-1.5">
                      <div className="flex-1 min-w-0">
                        <label
                          htmlFor="admin-password-input"
                          className={`block text-[11px] font-medium tracking-wide transition-colors ${
                            error
                              ? "text-[#D93025] dark:text-[#F28B82]"
                              : "text-[#5F6368] dark:text-[#9AA0A6]"
                          }`}
                        >
                          Enter your password
                        </label>
                        <input
                          id="admin-password-input"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (error) setError("");
                          }}
                          placeholder="••••••••"
                          style={{ colorScheme: isDark ? "dark" : "light" }}
                          className="w-full bg-transparent border-0 outline-none text-[15px] text-[#202124] dark:text-[#E8EAED] placeholder-[#5F6368]/60 dark:placeholder-[#9AA0A6]/60 p-0 focus:ring-0 shadow-none font-normal"
                        />
                      </div>

                      {/* Google Style Circular Show/Hide Toggle */}
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0 ml-1 cursor-pointer"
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
                  <div className="flex items-start gap-2 text-xs text-[#D93025] dark:text-[#F28B82] pt-0.5 leading-snug animate-fadeIn">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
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
                  <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors">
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
                <div className="pt-3 text-[12px] text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                  <span>Not your device? Use a private browsing window to sign in securely.</span>{" "}
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="text-[#1A73E8] dark:text-[#8AB4F8] hover:underline font-medium cursor-pointer"
                  >
                    Learn more
                  </button>
                </div>

                {/* Actions: Right Aligned Next Button */}
                <div className="flex items-center justify-end pt-6 sm:pt-8">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#001D35] shadow-[0_1px_2px_rgba(60,64,67,0.3)] hover:shadow transition-all disabled:opacity-60 cursor-pointer min-w-[96px] select-none"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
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
              <div className="flex flex-col items-start space-y-3">
                <div className="flex items-center justify-between w-full">
                  <img
                    src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
                    alt="CrossWorld"
                    className="h-7 sm:h-8 w-auto object-contain shrink-0"
                  />

                  {/* 2-Step Verification Badge */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[11px] font-medium text-[#1A73E8] dark:text-[#C2E7FF] select-none">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span className="tracking-tight text-[11px]">2-Step Verification</span>
                  </div>
                </div>

                <div className="pt-2">
                  <h1 className="text-2xl sm:text-[28px] font-normal text-[#202124] dark:text-[#E8EAED] tracking-tight leading-tight">
                    Check your email
                  </h1>
                  <p className="text-[13px] sm:text-[14px] text-[#5F6368] dark:text-[#9AA0A6] mt-2 leading-relaxed">
                    To help protect your account, a 6-digit verification code was sent to:
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-1.5 rounded-md bg-[#F1F3F4] dark:bg-[#303134] text-xs font-mono font-medium text-[#202124] dark:text-[#E8EAED]">
                    <Mail className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span>{emailHint}</span>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handle2FASubmit} className="mt-8 space-y-6" noValidate>
                
                {/* 6-Digit OTP Boxes Container */}
                <div>
                  <label className="block text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6] mb-2.5 tracking-wide">
                    Enter the 6-digit code
                  </label>

                  <div className="flex items-center justify-between gap-1.5 sm:gap-2.5" onPaste={handleOtpPaste}>
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (otpInputsRef.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className={`w-11 sm:w-13 h-13 sm:h-14 text-center font-mono text-xl sm:text-2xl font-semibold rounded-xl transition-all ${
                          error
                            ? "border border-[#D93025] ring-1 ring-[#D93025] bg-white dark:bg-[#303134] text-[#D93025]"
                            : "border border-[#747775]/50 dark:border-0 hover:border-[#1F1F1F] focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20 dark:focus:ring-2 dark:focus:ring-[#8AB4F8] bg-white dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED]"
                        } outline-none`}
                        autoComplete="one-time-code"
                      />
                    ))}
                  </div>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="flex items-start gap-2 text-xs text-[#D93025] dark:text-[#F28B82] pt-0.5 leading-snug animate-fadeIn">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Resend Link with 60s Live Cooldown */}
                <div className="flex items-center justify-between text-xs pt-1">
                  {cooldown > 0 ? (
                    <span className="text-[#5F6368] dark:text-[#9AA0A6] select-none">
                      Resend code in <strong className="font-mono text-[#202124] dark:text-[#E8EAED]">0:{cooldown < 10 ? `0${cooldown}` : cooldown}</strong>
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

                  <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                    Expires in 10 mins
                  </span>
                </div>

                {/* Trusted Device Checkbox ("Don't ask again on this device") */}
                <div className="p-3.5 rounded-xl bg-[#F8FAFD] dark:bg-[#303134] border border-[#DADCE0]/60 dark:border-0 space-y-1">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
                    <input
                      type="checkbox"
                      checked={trustDevice}
                      onChange={(e) => setTrustDevice(e.target.checked)}
                      className="w-4 h-4 rounded border-[#DADCE0] dark:border-0 accent-[#1A73E8] dark:accent-[#8AB4F8] cursor-pointer"
                    />
                    <span>Don't ask again on this device</span>
                  </label>
                  <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] pl-6.5 leading-relaxed">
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
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:bg-[#1A73E8]/10 dark:hover:bg-[#8AB4F8]/10 px-3 py-2 -ml-3 rounded-full transition-colors cursor-pointer select-none"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Try another way</span>
                  </button>

                  <button
                    type="submit"
                    disabled={loading || otp.join("").length < 6}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-medium bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#001D35] shadow-[0_1px_2px_rgba(60,64,67,0.3)] hover:shadow transition-all disabled:opacity-50 cursor-pointer min-w-[96px] select-none"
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

        {/* ── Signature Google Bottom Bar (Outside Card) ── */}
        <div className="w-full mt-4 px-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5F6368] dark:text-[#9AA0A6] select-none">
          {/* Left: Language Indicator */}
          <div className="flex items-center gap-1.5 hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-default">
            <span>English (United States)</span>
          </div>

          {/* Right: Help, Privacy, Terms, Theme Toggle */}
          <div className="flex items-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer"
            >
              Help
            </button>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <Link
              to="/en/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors"
            >
              Terms
            </Link>

            {/* Google M3 Theme Switcher Icon */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer"
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[#FDD663]" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Bottom Security Badge ── */}
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-8 select-none">
        <ShieldCheck className="w-3.5 h-3.5 text-[#34A853] shrink-0" />
        <span>Enterprise Administration Console • 256-Bit TLS Secured</span>
      </div>

      {/* ── Modal: Help & Account Recovery (Google M3 Style) ── */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fadeIn"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#282A2C] border-0 sm:border sm:border-[#DADCE0] dark:sm:border-0 rounded-[28px] p-6 sm:p-7 shadow-xl dark:shadow-none space-y-4 text-left font-gsc"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] flex items-center justify-center text-[#1A73E8] dark:text-[#C2E7FF]">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-medium text-[#202124] dark:text-[#E8EAED]">
                  Admin Support & Recovery
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
              Administrative credentials and 2-Step verification are managed centrally. If you have forgotten your password or cannot access the verification inbox, reach out to technical operations:
            </p>

            <div className="p-3.5 rounded-xl bg-[#F8FAFD] dark:bg-[#303134] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5F6368] dark:text-[#9AA0A6]">Verification Inbox:</span>
                <span className="font-mono font-medium text-[#202124] dark:text-[#E8EAED]">
                  info@crossworldspain.com
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5F6368] dark:text-[#9AA0A6]">Technical Operations:</span>
                <span className="font-mono font-medium text-[#202124] dark:text-[#E8EAED]">
                  peterscre4m@gmail.com
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5F6368] dark:text-[#9AA0A6]">Primary Office:</span>
                <span className="font-medium text-[#202124] dark:text-[#E8EAED]">
                  Madrid, Spain
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleCopySupportEmail}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:bg-[#1A73E8]/10 dark:hover:bg-[#8AB4F8]/10 transition-colors cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Support Email</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-5 py-2 rounded-full text-xs font-medium bg-[#1A73E8] hover:bg-[#1557B0] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#001D35] transition-colors cursor-pointer"
              >
                Close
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
            className="w-full max-w-md bg-white dark:bg-[#282A2C] border-0 sm:border sm:border-[#DADCE0] dark:sm:border-0 rounded-[28px] p-6 sm:p-7 shadow-xl dark:shadow-none space-y-4 text-left font-gsc"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] flex items-center justify-center text-[#1A73E8] dark:text-[#C2E7FF]">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-medium text-[#202124] dark:text-[#E8EAED]">
                  Signing In Safely
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
              <p>
                When accessing the CrossWorld Admin Console from a shared or public computer:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Always use an Incognito / Private window so authentication cookies and search history are not preserved.
                </li>
                <li>
                  Do not select <strong className="text-[#202124] dark:text-[#E8EAED]">"Don't ask again on this device"</strong> on shared or public workstations.
                </li>
                <li>
                  When finished, click <strong className="text-[#202124] dark:text-[#E8EAED]">Sign out</strong> from the top navigation bar and close all browser windows.
                </li>
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="px-5 py-2 rounded-full text-xs font-medium bg-[#1A73E8] hover:bg-[#1557B0] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#001D35] transition-colors cursor-pointer"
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

export default function Login() {
  return (
    <AdminThemeProvider>
      <LoginContent />
    </AdminThemeProvider>
  );
}
