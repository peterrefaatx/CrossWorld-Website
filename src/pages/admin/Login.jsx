import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Mail, Lock, Eye, EyeOff, ChevronRight } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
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
      navigate('/islamworld');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFB] flex flex-col md:flex-row relative overflow-hidden admin-scope font-roboto-admin" dir="ltr">
      {/* Left Column: Brand Showcase (Hidden on Mobile) */}
      <div className="hidden md:flex md:w-[65%] relative overflow-hidden flex-col justify-center items-center p-12 lg:p-16 border-r border-[#032C48]/10">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/spain_hero_bg.png"
            alt="Spain Background"
            className="absolute inset-0 w-full h-full object-cover"
            loading="eager"
          />
          {/* Dark premium overlay */}
          <div className="absolute inset-0 bg-[#021d30]/85" />
          <div className="absolute inset-0 bg-radial-glow opacity-30" />
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#e87a10]/15 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-10 left-10 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
        </div>

        {/* Logo Stencil */}
        <div className="relative z-10 flex flex-col items-center justify-center transform hover:scale-105 transition-all duration-300">
          <img
            src="/images/logostencil.svg"
            alt="CrossWorld"
            className="h-28 sm:h-36 md:h-40 lg:h-48 xl:h-52 w-auto object-contain drop-shadow-[0_4px_30px_rgba(0,0,0,0.7)]"
            loading="eager"
          />
        </div>
      </div>

      {/* Right Column: Sign In Form (35% width on desktop) */}
      <div className="w-full md:w-[35%] flex flex-col items-center justify-center p-6 relative min-h-screen md:min-h-0">
        {/* Mobile Background Image */}
        <div className="absolute inset-0 z-0 md:hidden">
          <img
            src="/images/spain_hero_bg.png"
            alt="Spain Background"
            className="absolute inset-0 w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-[#021d30]/90" />
          <div className="absolute inset-0 bg-radial-glow opacity-30" />
        </div>

        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none hidden md:block" />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile Logo */}
          <div className="flex flex-col items-center mb-8 md:hidden">
            <img
              src="/images/logostencil.svg"
              alt="CrossWorld"
              className="h-20 w-auto object-contain drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)]"
              loading="eager"
            />
          </div>

          <div className="bg-transparent p-8 md:p-6">
            {/* Title Header */}
            <div className="space-y-2 mb-8 text-left">
              <h2 className="text-3xl font-extrabold text-[#032C48] tracking-tight">Sign In</h2>
              <p className="text-xs text-[#032C48]/50 font-medium">Please enter your credentials to access the admin dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#032C48]/60 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#e87a10]/80 z-10">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white text-[#032C48] placeholder-[#032C48]/30 border border-[#032C48]/10 focus:border-[#e87a10]/50 rounded-[7px] pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#e87a10]/15 transition duration-200"
                    placeholder="Email Address"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-[#032C48]/60 uppercase tracking-wider">Password</label>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      alert("Please contact the systems administrator to reset your password.");
                    }}
                    className="text-[10px] text-[#e87a10] hover:text-[#c5660e] font-bold transition"
                  >
                    Forgot Password?
                  </a>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#e87a10]/80 z-10">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white text-[#032C48] placeholder-[#032C48]/30 border border-[#032C48]/10 focus:border-[#e87a10]/50 rounded-[7px] pl-11 pr-11 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#e87a10]/15 transition duration-200"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#032C48]/50 hover:text-[#e87a10] transition z-10"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Invalid credentials / error text directly under password field with no container */}
                {error && (
                  <p className="text-xs text-red-500 font-semibold mt-1.5 leading-tight">{error}</p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#032C48]/10 bg-white text-[#e87a10] focus:ring-offset-0 focus:ring-[#e87a10] transition cursor-pointer"
                />
                <label htmlFor="remember" className="ml-2 text-xs text-[#032C48]/50 font-medium select-none cursor-pointer hover:text-[#032C48]/60 transition">
                  Remember this device for 30 days
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#e87a10] to-[#f08c28] hover:from-[#c5660e] hover:to-[#e87a10] text-white font-extrabold rounded-[7px] shadow-[#e87a10]/10 hover:shadow-[#e87a10]/20 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
