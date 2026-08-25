import React, { useState } from 'react';
import { Mail, KeyRound, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { Language, ScreenType } from '../../../shared/types';
import { authService } from '../services/authService';

interface ForgotPasswordFormProps {
  onNavigate: (screen: ScreenType) => void;
  onSendCode: (email: string) => void;
  language: Language;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onNavigate,
  onSendCode,
  language,
}) => {
  const [email, setEmail] = useState('alex.chen@projectflow.io');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const isVi = language === 'vi';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setErrorMsg(isVi ? 'Vui lòng nhập địa chỉ email.' : 'Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMsg(isVi ? 'Địa chỉ email không hợp lệ.' : 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await authService.forgotPassword({ email: normalizedEmail });
      onSendCode(normalizedEmail);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || (isVi ? 'Không thể gửi mã OTP. Vui lòng thử lại.' : 'Unable to send the OTP. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#c3c6d6]/60 p-6 sm:p-8 space-y-6 relative overflow-hidden">

      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e9edff] text-[#0052cc] shadow-xs mb-1">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#051a3e] tracking-tight">
          {isVi ? 'Quên mật khẩu' : 'Forgot Password'}
        </h1>
        <p className="text-xs text-[#576377]">
          {isVi ? 'Nhập địa chỉ email của bạn để nhận mã OTP gồm 6 chữ số.' : 'Enter your email address to receive a 6-digit OTP code.'}
        </p>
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
          className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <span>{loading ? (isVi ? 'Đang gửi mã...' : 'Sending code...') : (isVi ? 'Gửi mã xác nhận' : 'Send Code')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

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
  );
};
