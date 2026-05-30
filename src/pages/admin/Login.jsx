import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { LogIn, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import Logo from '@/components/Logo';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#01111d] flex items-center justify-center p-6 relative overflow-hidden font-heading">
      {/* Background Glows */}
      <div className="absolute inset-0 bg-radial-orange pointer-events-none opacity-60" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#e87a10]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Card */}
        <div className="bg-[#021d30]/85 backdrop-blur-xl border border-white/[0.08] shadow-[0_24px_48px_rgba(0,0,0,0.4)] rounded-3xl p-8 md:p-10 card-hover">
          {/* Logo & Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="mb-4 transform hover:scale-105 transition-transform duration-200">
              <Logo size="large" showText={false} linkTo={null} />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">CrossWorld</h1>
            <p className="text-xs text-white/40 mt-1 uppercase tracking-wider font-medium">لوحة التحكم • Admin Panel</p>
          </div>
          
          <h2 className="text-xl font-semibold text-white/90 text-center mb-1">تسجيل الدخول | Sign In</h2>
          <p className="text-center text-white/50 text-xs mb-8">الرجاء إدخال بيانات الاعتماد للوصول للوحة التحكم</p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs leading-relaxed animate-shake">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider">البريد الإلكتروني | Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#000b13]/50 text-white placeholder-white/20 border border-white/[0.08] focus:border-[#e87a10]/50 rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#e87a10]/15 transition duration-200"
                  placeholder="admin@crossworld.com"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider">كلمة المرور | Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/30">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#000b13]/50 text-white placeholder-white/20 border border-white/[0.08] focus:border-[#e87a10]/50 rounded-2xl pl-11 pr-11 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#e87a10]/15 transition duration-200"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/30 hover:text-white/60 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-[#e87a10] to-[#f08c28] hover:from-[#c5660e] hover:to-[#e87a10] text-white font-semibold rounded-2xl shadow-lg shadow-[#e87a10]/10 hover:shadow-[#e87a10]/20 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>دخول | Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Credentials */}
          <div className="mt-8 pt-6 border-t border-white/[0.06] text-center">
            <div className="text-[10px] text-white/30 uppercase tracking-widest mb-1">البيانات الافتراضية • Default Credentials</div>
            <code className="text-[11px] text-[#e87a10] bg-[#e87a10]/5 px-2.5 py-1 rounded-md font-mono select-all">
              admin@crossworld.com / admin123
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}

