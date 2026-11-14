import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { teamStore } from "./teamStore";
import SEO from "@/components/SEO";

export default function TeamLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState(() => teamStore.getUsers());

  useEffect(() => {
    setAccounts(teamStore.getUsers());
  }, []);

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

  const handleQuickSelect = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#070d14] text-slate-100 font-sans flex flex-col justify-center px-4 py-8 relative overflow-hidden">
      <SEO
        title="CrossWorld Team Login"
        description="Private login portal for CrossWorld immigration team members."
        noindex={true}
      />

      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#F15F22]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full mx-auto relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F15F22] to-[#c74510] flex items-center justify-center shadow-xl shadow-[#F15F22]/25 mx-auto mb-3.5">
            <img
              src="/images/logo-official-brand.png"
              alt="CrossWorld"
              className="w-10 h-10 object-contain brightness-0 invert"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">CrossWorld Team</h1>
          <p className="text-xs text-slate-400 mt-1">
            Private Workspace for Legal Cases & Tasks
          </p>
        </div>

        {/* Login Card */}
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-slate-900/90 to-[#0c1522]/90 border border-white/10 shadow-2xl backdrop-blur-xl space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Team Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="name@crossworldspain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm shadow-lg shadow-[#F15F22]/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              <span>{loading ? "Signing in..." : "Sign In to Workspace"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick-select account shortcuts for easy team testing */}
          {accounts.length > 0 && (
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Quick Log In as:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleQuickSelect(acc)}
                    className={`p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-2 ${
                      email.toLowerCase() === acc.email.toLowerCase()
                        ? "bg-[#F15F22]/20 border-[#F15F22] text-white"
                        : "bg-slate-800/50 hover:bg-slate-800 border-white/5 text-slate-300"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full ${acc.color || "bg-blue-600"} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                    >
                      {acc.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate">{acc.name.split(" ")[0]}</div>
                      <div className="text-[9px] text-slate-400 truncate">
                        {acc.isAdmin ? "Admin" : acc.role ? acc.role.split(" ")[0] : "Member"}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Security badge */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Restricted to authorized CrossWorld personnel only</span>
        </div>
      </div>
    </div>
  );
}
