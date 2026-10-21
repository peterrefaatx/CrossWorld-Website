import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AdminButton, AdminInput } from "@/components/admin";
import SEO from "@/components/SEO";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "CrossWorld | Admin Panel";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      toast.success("Signed in successfully!");
      navigate("/islamworld");
    } catch (err) {
      const msg = err.message || "Invalid email or password. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#F8F9FA] dark:bg-[#1F1F1F] text-[#202124] dark:text-[#E8EAED] flex flex-col justify-center items-center p-4 sm:p-6 admin-scope font-gsc selection:bg-[#D3E3FD]"
      dir="ltr"
    >
      <SEO fallbackTitle="CrossWorld | Admin Panel" noindex={true} />
      <div className="w-full max-w-sm space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <img
            src="/images/logofooter.svg"
            alt="CrossWorld"
            className="h-8 w-auto object-contain"
          />
          <div>
            <h1 className="text-xl font-medium text-[#202124] dark:text-[#E8EAED] tracking-tight">
              Admin Platform
            </h1>
          </div>
        </div>

        {/* Authentication Card */}
        <div className="bg-white dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] rounded-lg p-6 sm:p-7 shadow-[0_1px_2px_rgba(60,64,67,0.12),0_1px_3px_1px_rgba(60,64,67,0.08)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error Callout */}
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-700 leading-snug">
                {error}
              </div>
            )}

            {/* Email Input */}
            <AdminInput
              label="Email Address"
              type="email"
              icon={Mail}
              required
              autoFocus
              placeholder="admin@crossworldspain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {/* Password Input */}
            <AdminInput
              label="Password"
              type={showPassword ? "text" : "password"}
              icon={Lock}
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            {/* Remember Me */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-[#DADCE0] dark:border-[#5F6368] accent-[#1A73E8] cursor-pointer"
                />
                <span>Remember this device</span>
              </label>

              <button
                type="button"
                onClick={() =>
                  toast.info(
                    "Please contact the CrossWorld systems administrator to reset your credentials."
                  )
                }
                className="text-[#1A73E8] dark:text-[#8AB4F8] hover:underline transition-colors font-medium text-[11px]"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <AdminButton
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              loading={loading}
              disabled={loading}
            >
              <span>Sign In</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </AdminButton>
          </form>
        </div>

        {/* Security Badge Footer */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
          <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
          <span>CrossWorld Internal Administration</span>
        </div>
      </div>
    </div>
  );
}
