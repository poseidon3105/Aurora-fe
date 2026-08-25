import React, { useState } from 'react';
import { Mail, KeyRound, ArrowRight, ArrowLeft } from 'lucide-react';
import { Language, ScreenType } from '../../types';

interface ForgotPasswordViewProps {
  onNavigate: (screen: ScreenType) => void;
  onSendCode: (email: string) => void;
  language: Language;
}

export const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({
  onNavigate,
  onSendCode,
  language,
}) => {
  const [email, setEmail] = useState('alex.chen@projectflow.io');
  const [loading, setLoading] = useState(false);

  const isVi = language === 'vi';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSendCode(email);
    }, 400);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 bg-auth-gradient">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#c3c6d6]/60 p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Top subtle blue accent indicator */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0052cc]" />

        {/* Icon Badge & Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#e9edff] text-[#0052cc] shadow-xs mb-1">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#051a3e] tracking-tight">
            {isVi ? 'Quên mật khẩu' : 'Forgot Password'}
          </h1>
          <p className="text-xs text-[#576377] leading-relaxed">
            {isVi
              ? 'Nhập địa chỉ email của bạn để nhận mã xác minh OTP gồm 6 chữ số.'
              : 'Enter your email address to receive a 6-digit verification code.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md shadow-blue-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>{loading ? (isVi ? 'Đang gửi mã...' : 'Sending code...') : (isVi ? 'Gửi mã xác nhận' : 'Send Code')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Back to Login */}
        <div className="text-center pt-2 border-t border-slate-100">
          <button
            onClick={() => onNavigate('sign-in')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#576377] hover:text-[#0052cc] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isVi ? 'Quay lại Đăng nhập' : 'Back to Login'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
