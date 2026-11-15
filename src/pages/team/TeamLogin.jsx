import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  AlertCircle,
  HelpCircle,
  Sun,
  Moon,
  X,
  Lock,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { teamStore, useTeamData } from "./teamStore";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import SEO from "@/components/SEO";

function TeamLoginContent() {
  const navigate = useNavigate();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();
  const { store } = useTeamData();

  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem("cw_team_remember_email") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return localStorage.getItem("cw_team_remember_me") === "true";
    } catch {
      return true;
    }
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    document.title = "Sign in – CrossWorld Team Portal";
    document.documentElement.dir = "ltr";
    document.documentElement.lang = "en";

    // If user is already authenticated, redirect straight to files
    const currentUser = teamStore.getCurrentUser();
    if (currentUser) {
      navigate("/team/files", { replace: true });
      return;
    }

    store.syncWithBackend();

    let touchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    const prevTouchHref = touchIcon ? touchIcon.getAttribute("href") : null;
    if (touchIcon) {
      touchIcon.setAttribute("href", "/team-apple-touch-icon.png?v=20");
    }

    let manifest = document.querySelector('link[rel="manifest"]');
    const prevManifestHref = manifest ? manifest.getAttribute("href") : null;
    if (manifest) {
      manifest.setAttribute("href", "/team.webmanifest?v=20");
    }

    let appTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const prevTitle = appTitle ? appTitle.getAttribute("content") : null;
    if (appTitle) {
      appTitle.setAttribute("content", "CrossWorld Tasks");
    }

    return () => {
      if (touchIcon && prevTouchHref) touchIcon.setAttribute("href", prevTouchHref);
      if (manifest && prevManifestHref) manifest.setAttribute("href", prevManifestHref);
      if (appTitle && prevTitle) appTitle.setAttribute("content", prevTitle);
    };
  }, [store, navigate]);

  const handleLogin = (e) => {
    e?.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email address and password.");
      return;
    }

    setError("");
    setLoading(true);

    setTimeout(() => {
      const res = teamStore.login(email, password);
      setLoading(false);

      if (res.success) {
        try {
          if (rememberMe) {
            localStorage.setItem("cw_team_remember_email", email.trim());
            localStorage.setItem("cw_team_remember_me", "true");
          } else {
            localStorage.removeItem("cw_team_remember_email");
            localStorage.setItem("cw_team_remember_me", "false");
          }
        } catch {
          // ignore storage errors
        }

        toast.success(`Welcome back, ${res.user?.fullName || "Team Member"}!`);
        navigate("/team/files", { replace: true });
      } else {
        setError(res.error || "Wrong email or password. Try again or contact your systems administrator.");
      }
    }, 250);
  };

  const toggleTheme = () => {
    setAdminTheme(isDark ? "zinc" : "dark");
  };

  return (
    <div
      className="min-h-dvh min-h-screen flex flex-col justify-between items-center px-4 sm:px-6 py-6 sm:py-10 bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] font-gsc admin-scope selection:bg-[#D3E3FD] selection:text-[#041E49] transition-colors duration-200"
      style={{
        paddingTop: "calc(1.5rem + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))",
      }}
      dir="ltr"
    >
      <SEO fallbackTitle="Sign in – CrossWorld Team Portal" noindex={true} />

      {/* Spacer to balance vertical centering */}
      <div className="hidden sm:block h-2" />

      {/* ── Main Sign-In Form (Exact Same Google Material 3 Design as Admin Login) ── */}
      <div className="w-full max-w-[400px] sm:max-w-[440px] my-auto px-1 sm:px-0">
        <div className="relative p-2 sm:p-4 transition-all duration-200">
          
          {/* Linear Indeterminate Progress Bar */}
          <div
            className={`absolute -top-2 left-2 right-2 h-[3px] rounded-full overflow-hidden transition-colors ${
              loading ? "bg-[#D3E3FD] dark:bg-[#004A77]" : "bg-transparent"
            }`}
          >
            {loading && (
              <div className="h-full bg-[#1A73E8] dark:bg-[#8AB4F8] rounded-full animate-google-progress" />
            )}
          </div>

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
              <h1 className="text-2xl sm:text-[28px] font-normal text-[#202124] dark:text-[#E8EAED] tracking-tight leading-tight">
                Sign in
              </h1>
              <p className="text-[14px] sm:text-[15px] text-[#5F6368] dark:text-[#9AA0A6] mt-1.5 font-normal">
                to continue to the team portal
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="mt-8 space-y-5" noValidate>
            
            {/* Email Field - Google Material 3 Outlined Style */}
            <div className="space-y-1.5">
              <div
                className={`relative rounded-lg transition-all ${
                  error
                    ? "border border-[#D93025] ring-1 ring-[#D93025] bg-white dark:bg-[#303134]"
                    : "border border-[#747775]/50 dark:border-0 hover:border-[#1F1F1F] focus-within:border-[#1A73E8] focus-within:ring-1 focus-within:ring-[#1A73E8] dark:focus-within:ring-2 dark:focus-within:ring-[#8AB4F8] bg-white dark:bg-[#303134]"
                }`}
              >
                <div className="px-3.5 pt-2.5 pb-2">
                  <label
                    htmlFor="team-email-input"
                    className={`block text-[11px] font-medium tracking-wide transition-colors ${
                      error
                        ? "text-[#D93025] dark:text-[#F28B82]"
                        : "text-[#5F6368] dark:text-[#9AA0A6]"
                    }`}
                  >
                    Email or username
                  </label>
                  <input
                    id="team-email-input"
                    type="email"
                    autoComplete="username email"
                    autoFocus
                    required
                    aria-invalid={!!error}
                    aria-describedby={error ? "team-login-error" : undefined}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    style={{ colorScheme: isDark ? "dark" : "light" }}
                    className="w-full bg-transparent border-0 outline-none text-base sm:text-[15px] text-[#202124] dark:text-[#E8EAED] p-0 focus:ring-0 shadow-none font-normal"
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
                <div className="flex items-center px-3.5 pt-2.5 pb-2">
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="team-password-input"
                      className={`block text-[11px] font-medium tracking-wide transition-colors ${
                        error
                          ? "text-[#D93025] dark:text-[#F28B82]"
                          : "text-[#5F6368] dark:text-[#9AA0A6]"
                      }`}
                    >
                      Enter your password
                    </label>
                    <input
                      id="team-password-input"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      aria-invalid={!!error}
                      aria-describedby={error ? "team-login-error" : undefined}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError("");
                      }}
                      style={{ colorScheme: isDark ? "dark" : "light" }}
                      className="w-full bg-transparent border-0 outline-none text-base sm:text-[15px] text-[#202124] dark:text-[#E8EAED] p-0 focus:ring-0 shadow-none font-normal"
                    />
                  </div>

                  {/* Google Style Circular Show/Hide Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] hover:bg-black/5 dark:hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus:outline-none transition-colors shrink-0 ml-1 cursor-pointer"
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
                id="team-login-error"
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

            {/* Actions: Primary CTA Button (Full width on mobile, right aligned on desktop) */}
            <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3 sm:py-2.5 rounded-full text-sm font-medium bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#001D35] shadow-[0_1px_2px_rgba(60,64,67,0.3)] hover:shadow transition-all disabled:opacity-60 cursor-pointer min-w-[100px] select-none text-center"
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
      </div>

      {/* ── Signature Google Bottom Bar (Cleanly docked at footer) ── */}
      <footer className="w-full max-w-[400px] sm:max-w-[440px] mt-auto pt-8 pb-2 px-3 flex items-center justify-between text-xs text-[#5F6368] dark:text-[#9AA0A6] select-none">
        {/* Left: Language Indicator */}
        <span className="hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-default">
          English (United States)
        </span>

        {/* Right: Help, Privacy, Theme Toggle */}
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer py-1"
          >
            Help
          </button>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer py-1"
          >
            Privacy
          </button>

          {/* Google M3 Theme Switcher Icon */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus:outline-none transition-colors cursor-pointer"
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
            className="w-full max-w-md bg-white dark:bg-[#282A2C] border-0 sm:border sm:border-[#DADCE0] dark:sm:border-0 rounded-[28px] p-6 sm:p-7 shadow-xl dark:shadow-none space-y-4 text-left font-gsc"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] flex items-center justify-center text-[#1A73E8] dark:text-[#C2E7FF]">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-medium text-[#202124] dark:text-[#E8EAED]">
                  Account & Sign-in Help
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
              <p>
                Access to the CrossWorld Team Portal is restricted to authorized team members and operations personnel.
              </p>
              <p>
                Team credentials and portal permissions are provisioned by your system administrator. If you forgot your password or need your account access reset, please contact the administration lead or your operations supervisor directly.
              </p>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-5 py-2 rounded-full text-xs font-medium bg-[#1A73E8] hover:bg-[#1557B0] dark:bg-[#8AB4F8] dark:hover:bg-[#AECBFA] text-white dark:text-[#001D35] transition-colors cursor-pointer"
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
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
              <p>
                When accessing the CrossWorld Team Portal from a shared or public device:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Always use an Incognito or Private browsing window so your session and sensitive client files are not saved locally.
                </li>
                <li>
                  Do not select <strong className="text-[#202124] dark:text-[#E8EAED]">"Stay signed in on this device"</strong> on shared or public workstations.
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

export default function TeamLogin() {
  return (
    <AdminThemeProvider>
      <TeamLoginContent />
    </AdminThemeProvider>
  );
}
