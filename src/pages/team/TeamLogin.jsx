import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff, Sun, Moon } from "lucide-react";
import { teamStore, useTeamData } from "./teamStore";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import { AdminButton, AdminInput } from "@/components/admin";
import SEO from "@/components/SEO";

function TeamLoginContent() {
  const navigate = useNavigate();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();
  const { store } = useTeamData();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.documentElement.dir = "ltr";
    document.documentElement.lang = "en";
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
  }, [store]);

  const handleLogin = (e) => {
    e?.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your team email and password.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = teamStore.login(email, password);
      setLoading(false);

      if (res.success) {
        navigate("/team/files", { replace: true });
      } else {
        setError(res.error || "Invalid credentials.");
      }
    }, 200);
  };

  const toggleTheme = () => {
    setAdminTheme(isDark ? "zinc" : "dark");
  };

  return (
    <div
      className="min-h-dvh min-h-screen flex flex-col justify-between items-center px-4 sm:px-6 py-6 sm:py-10 bg-[#F0F4F9] dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] font-gsc admin-scope selection:bg-[#D3E3FD] selection:text-[#041E49] transition-colors duration-200"
      style={{
        paddingTop: "calc(1.5rem + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))",
      }}
      dir="ltr"
    >
      <SEO
        title="Sign In – CrossWorld Team Portal"
        description="Private login portal for CrossWorld immigration team members."
        noindex={true}
      />

      {/* Top Bar with Theme Toggle */}
      <div className="w-full max-w-md flex justify-end">
        <AdminButton
          variant="ghost"
          size="icon-sm"
          onClick={toggleTheme}
          title={isDark ? "Light theme" : "Dark theme"}
        >
          {isDark ? <Sun className="w-4 h-4 text-[#FDD663]" /> : <Moon className="w-4 h-4" />}
        </AdminButton>
      </div>

      {/* Main Sign-In Card (Admin Style) */}
      <div className="w-full max-w-[420px] my-auto">
        <div className="bg-white dark:bg-[#282A2C] rounded-2xl border border-[#DADCE0] dark:border-[#3C4043] shadow-[0_1px_3px_rgba(60,64,67,0.15)] p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center w-full pb-1">
              <img
                src={isDark ? "/images/logo png.png" : "/images/email-official-logo.png"}
                alt="CrossWorld Spain Services"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </div>
            <h1 className="text-xl font-medium tracking-tight text-[#202124] dark:text-[#E8EAED]">
              CrossWorld Team Portal
            </h1>
            <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              Sign in to manage client files and operations tasks
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D93025] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <AdminInput
              label="Team Email"
              type="email"
              required
              placeholder="name@crossworldspain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={Mail}
            />

            <div className="relative">
              <AdminInput
                label="Password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={Lock}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#5F6368] hover:text-[#202124] dark:hover:text-[#E8EAED]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />
            </div>

            <AdminButton
              variant="primary"
              size="md"
              type="submit"
              loading={loading}
              className="w-full"
            >
              Sign In to Workspace
            </AdminButton>
          </form>
        </div>
      </div>

      {/* Security badge footer */}
      <div className="flex items-center justify-center gap-1.5 text-xs text-[#5F6368] dark:text-[#9AA0A6]">
        <ShieldCheck className="w-4 h-4 text-[#1E8E3E]" />
        <span>Restricted to authorized CrossWorld personnel only</span>
      </div>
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
