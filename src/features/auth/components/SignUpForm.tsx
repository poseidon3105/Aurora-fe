import React, { useState } from 'react';
import { User, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { Language, ScreenType } from '../../../shared/types';
import { authService } from '../services/authService';
import { GoogleAuthButton } from './GoogleAuthButton';

interface SignUpFormProps {
  onNavigate: (screen: ScreenType) => void;
  onSignUpSuccess: (name: string, email: string) => void;
  language: Language;
}

export const SignUpForm: React.FC<SignUpFormProps> = ({
  onNavigate,
  onSignUpSuccess,
  language,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isVi = language === 'vi';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setErrorMsg(isVi ? 'Vui lòng điền đầy đủ thông tin.' : 'Please complete all required fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(isVi ? 'Vui lòng nhập địa chỉ email hợp lệ.' : 'Enter a valid email address.');
      return;
    }
    if (!/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(password)) {
      setErrorMsg(isVi ? 'Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa và ký tự đặc biệt.' : 'Password needs 8+ characters, an uppercase letter, and a special character.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        password: password.trim(),
      });
      onSignUpSuccess(fullName.trim(), email.trim());
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || (isVi ? 'Không thể tạo tài khoản. Vui lòng thử lại.' : 'Unable to create your account. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">

      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#051a3e]">{isVi ? 'Đăng ký tài khoản' : 'Create your account'}</h1>
        <p className="text-xs text-[#576377]">{isVi ? 'Bắt đầu quản lý dự án của bạn ngay hôm nay.' : 'Start managing your projects today.'}</p>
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
            {isVi ? 'Họ và tên *' : 'Full Name *'}
          </label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alex Chen"
              className="w-full pl-10 pr-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
            />
          </div>
        </div>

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
          <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
            {isVi ? 'Mật khẩu *' : 'Password *'}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
            <input
              type="password"
              required
              minLength={8}
              pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}"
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
          <span>{loading ? (isVi ? 'Đang đăng ký...' : 'Creating...') : (isVi ? 'Đăng ký' : 'Sign Up')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <GoogleAuthButton language={language} onNavigate={onNavigate} />

      <div className="text-center pt-3 border-t border-slate-100 text-xs text-[#576377]">
        <span>{isVi ? 'Đã có tài khoản? ' : 'Already have an account? '}</span>
        <button
          onClick={() => onNavigate('sign-in')}
          className="font-bold text-[#0052cc] hover:underline cursor-pointer"
        >
          {isVi ? 'Đăng nhập' : 'Sign In'}
        </button>
      </div>
    </div>
  );
};
