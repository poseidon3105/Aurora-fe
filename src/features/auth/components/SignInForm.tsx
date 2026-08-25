import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { Language, ScreenType } from '../../../shared/types';
import { authService } from '../services/authService';
import { GoogleAuthButton } from './GoogleAuthButton';

interface SignInFormProps {
  onNavigate: (screen: ScreenType) => void;
  onLoginSuccess: (email: string) => void;
  language: Language;
}

export const SignInForm: React.FC<SignInFormProps> = ({
  onNavigate,
  onLoginSuccess,
  language,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isVi = language === 'vi';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setLoading(true);
    setErrorMsg('');
    try {
      await authService.login({ email: email.trim(), password: password.trim() });
      onLoginSuccess(email.trim());
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || (isVi ? 'Email hoặc mật khẩu không đúng.' : 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">

      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#051a3e]">{isVi ? 'Đăng nhập tài khoản' : 'Sign in to your account'}</h1>
        <p className="text-xs text-[#576377]">{isVi ? 'Chào mừng bạn trở lại Aurora.' : 'Welcome back to Aurora.'}</p>
      </div>
      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
            {isVi ? 'Địa chỉ Email *' : 'Email Address *'}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex.chen@projectflow.io"
              className="w-full pl-10 pr-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654]">
              {isVi ? 'Mật khẩu *' : 'Password *'}
            </label>
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="text-xs font-bold text-[#0052cc] hover:underline cursor-pointer"
            >
              {isVi ? 'Quên mật khẩu?' : 'Forgot password?'}
            </button>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <span>{loading ? (isVi ? 'Đang xác thực...' : 'Signing in...') : (isVi ? 'Đăng nhập' : 'Sign In')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <GoogleAuthButton language={language} onNavigate={onNavigate} />

      <div className="text-center pt-3 border-t border-slate-100 text-xs text-[#576377]">
        <span>{isVi ? 'Chưa có tài khoản? ' : "Don't have an account? "}</span>
        <button
          onClick={() => onNavigate('sign-up')}
          className="font-bold text-[#0052cc] hover:underline cursor-pointer"
        >
          {isVi ? 'Đăng ký ngay' : 'Sign Up'}
        </button>
      </div>
    </div>
  );
};
