import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, RotateCw, ArrowLeft, AlertCircle } from 'lucide-react';
import { Language, ScreenType } from '../../../shared/types';
import { authService } from '../services/authService';

interface OtpVerificationFormProps {
  email: string;
  flowType: 'register' | 'forgot_password';
  onNavigate: (screen: ScreenType) => void;
  onVerifySuccess: () => void;
  language: Language;
}

export const OtpVerificationForm: React.FC<OtpVerificationFormProps> = ({
  email,
  flowType,
  onNavigate,
  onVerifySuccess,
  language,
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isVi = language === 'vi';

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    if (value && !digit) {
      setErrorMsg(isVi ? 'Mã OTP chỉ gồm 6 chữ số.' : 'OTP must contain 6 digits only.');
      return;
    }
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setErrorMsg('');
    setSuccessMsg('');
    if (digit && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) {
      setErrorMsg(isVi ? 'Vui lòng nhập đủ 6 chữ số OTP.' : 'Please enter all 6 OTP digits.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      if (flowType === 'register') {
        await authService.verifyEmail({ email, otp: code });
      } else {
        await authService.verifyResetOtp({ email, otp: code });
      }
      setSuccessMsg(isVi ? 'Xác thực OTP thành công. Đang chuyển trang…' : 'OTP verified successfully. Redirecting…');
      window.setTimeout(onVerifySuccess, 650);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || (isVi ? 'Mã OTP không hợp lệ hoặc đã hết hạn.' : 'Invalid or expired OTP.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setCountdown(60);
    try {
      await authService.resendOtp({ email });
    } catch (err: any) {
      setCountdown(0);
      setErrorMsg(err?.response?.data?.message || (isVi ? 'Không thể gửi lại mã OTP.' : 'Unable to resend the OTP.'));
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#c3c6d6]/60 p-6 sm:p-8 space-y-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0052cc]" />

      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e9edff] text-[#0052cc] shadow-xs mb-1">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#051a3e] tracking-tight">
          {isVi ? 'Xác thực OTP' : 'OTP Verification'}
        </h1>
        <p className="text-xs text-[#576377]">
          {isVi ? 'Mã 6 chữ số đã được gửi đến:' : 'A 6-digit code has been sent to:'}
        </p>
        <p className="text-xs font-bold text-[#0052cc] font-mono">{email}</p>
      </div>

      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-center gap-2 sm:gap-2.5">
          {otp.map((digit, idx) => (
            <input
              key={idx}
              id={`otp-${idx}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className="w-11 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold font-mono bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-[#051a3e] focus:outline-none transition-all"
            />
          ))}
        </div>

        {errorMsg && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{errorMsg}</div>}
        {successMsg && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700"><ShieldCheck className="h-4 w-4 shrink-0" />{successMsg}</div>}

        <button
          type="submit"
          disabled={loading || otp.join('').length < 6}
          className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-50"
        >
          <span>{loading ? (isVi ? 'Đang xác thực...' : 'Verifying...') : (isVi ? 'Xác nhận OTP' : 'Verify Code')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="flex items-center justify-between text-xs text-[#576377] pt-2 border-t border-slate-100">
        <button
          onClick={() => onNavigate('sign-in')}
          className="inline-flex items-center gap-1 font-semibold hover:text-[#0052cc] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isVi ? 'Quay lại' : 'Back'}</span>
        </button>

        <button
          onClick={handleResend}
          disabled={countdown > 0}
          className="inline-flex items-center gap-1 font-bold text-[#0052cc] hover:underline cursor-pointer disabled:text-[#737685] disabled:cursor-not-allowed"
        >
          <RotateCw className={`w-3.5 h-3.5 ${countdown > 0 ? '' : 'text-[#0052cc]'}`} />
          <span>{countdown > 0 ? `${countdown}s` : (isVi ? 'Gửi lại mã' : 'Resend Code')}</span>
        </button>
      </div>
    </div>
  );
};
