import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { Language, ScreenType } from '../../types';

interface SignInViewProps {
  onNavigate: (screen: ScreenType) => void;
  onLoginSuccess: (email: string) => void;
  language: Language;
}

export const SignInView: React.FC<SignInViewProps> = ({
  onNavigate,
  onLoginSuccess,
  language,
}) => {
  const [email, setEmail] = useState('alex.chen@projectflow.io');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const isVi = language === 'vi';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLoginSuccess(email);
    }, 400);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 bg-auth-gradient">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#c3c6d6]/60 p-6 sm:p-8 space-y-6">
        {/* Brand & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#0052cc] text-white shadow-md shadow-blue-500/30 mb-1">
            <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
              <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zm-9 9h7v7H4v-7zm9 0h7v7h-7v-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-[#003d9b] tracking-tight">ProjectFlow</h1>
          <h2 className="text-xl font-bold text-[#051a3e]">
            {isVi ? 'Chào mừng bạn trở lại' : 'Welcome back'}
          </h2>
          <p className="text-xs text-[#576377]">
            {isVi
              ? 'Đăng nhập để tiếp tục làm việc trên không gian dự án của bạn'
              : 'Sign in to continue to your workspace'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
              {isVi ? 'Địa chỉ Email' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654]">
                {isVi ? 'Mật khẩu' : 'Password'}
              </label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs font-semibold text-[#0052cc] hover:underline cursor-pointer"
              >
                {isVi ? 'Quên mật khẩu?' : 'Forgot password?'}
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 absolute right-3 top-1/2 -translate-y-1/2 text-[#737685] hover:text-[#051a3e]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#0052cc] focus:ring-[#0052cc] cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2 text-xs text-[#576377] font-medium cursor-pointer">
              {isVi ? 'Ghi nhớ đăng nhập trong 30 ngày' : 'Remember for 30 days'}
            </label>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md shadow-blue-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>{loading ? (isVi ? 'Đang xác thực...' : 'Authenticating...') : (isVi ? 'Đăng nhập' : 'Sign in')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-[#c3c6d6]/60 w-full" />
          <span className="bg-white px-3 text-[11px] text-[#737685] uppercase font-bold absolute">
            {isVi ? 'Hoặc' : 'or'}
          </span>
        </div>

        {/* Social auth */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onLoginSuccess('google.user@projectflow.io')}
            className="flex items-center justify-center gap-2 py-2 px-3 border border-[#c3c6d6]/80 rounded-xl text-xs font-semibold text-[#051a3e] hover:bg-[#f1f3ff] transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={() => onLoginSuccess('microsoft.user@projectflow.io')}
            className="flex items-center justify-center gap-2 py-2 px-3 border border-[#c3c6d6]/80 rounded-xl text-xs font-semibold text-[#051a3e] hover:bg-[#f1f3ff] transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#f25022" d="M1 1h10v10H1z" />
              <path fill="#00a4ef" d="M1 13h10v10H1z" />
              <path fill="#7fba00" d="M13 1h10v10H13z" />
              <path fill="#ffb900" d="M13 13h10v10H13z" />
            </svg>
            <span>Microsoft</span>
          </button>
        </div>

        {/* Footer switch to SignUp */}
        <div className="text-center text-xs text-[#576377]">
          {isVi ? 'Chưa có tài khoản?' : "Don't have an account?"}{' '}
          <button
            onClick={() => onNavigate('sign-up')}
            className="font-bold text-[#0052cc] hover:underline cursor-pointer"
          >
            {isVi ? 'Đăng ký ngay' : 'Sign up'}
          </button>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#737685] pt-2 border-t border-slate-100">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>{isVi ? 'Bảo mật chuẩn doanh nghiệp' : 'Enterprise-grade encryption'}</span>
        </div>
      </div>
    </div>
  );
};
