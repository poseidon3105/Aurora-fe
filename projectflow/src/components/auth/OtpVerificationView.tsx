import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, ArrowRight, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';
import { Language, ScreenType } from '../../types';

interface OtpVerificationViewProps {
  email: string;
  onNavigate: (screen: ScreenType) => void;
  onVerifySuccess: () => void;
  language: Language;
}

export const OtpVerificationView: React.FC<OtpVerificationViewProps> = ({
  email,
  onNavigate,
  onVerifySuccess,
  language,
}) => {
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [errorMsg, setErrorMsg] = useState('');
  const [countdown, setCountdown] = useState(59);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const isVi = language === 'vi';

  useEffect(() => {
    // Focus first input
    inputRefs.current[0]?.focus();

    // Timer countdown
    const timer = setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (index: number, value: string) => {
    if (errorMsg) setErrorMsg('');
    const char = value.slice(-1); // Only take last typed character

    const newOtp = [...otp];
    newOtp[index] = char;
    setOtp(newOtp);

    // Auto advance
    if (char && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().slice(0, 6);
    if (!pasteData) return;

    const newOtp = [...otp];
    for (let i = 0; i < pasteData.length; i++) {
      if (i < 6) newOtp[i] = pasteData[i];
    }
    setOtp(newOtp);
    const nextIdx = Math.min(pasteData.length, 5);
    inputRefs.current[nextIdx]?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setErrorMsg(isVi ? 'Vui lòng nhập đầy đủ mã OTP 6 chữ số.' : 'Please enter the complete 6-digit code.');
      return;
    }

    // Demo success
    onVerifySuccess();
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setIsResending(true);
    setTimeout(() => {
      setIsResending(false);
      setCountdown(59);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      setErrorMsg('');
    }, 500);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 bg-auth-gradient">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#c3c6d6]/60 p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Top accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0052cc]" />

        {/* Icon & Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#e9edff] text-[#0052cc] shadow-xs mb-1">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#051a3e] tracking-tight">
            {isVi ? 'Xác thực Email' : 'Verify your email'}
          </h1>
          <p className="text-xs text-[#576377] leading-relaxed">
            {isVi ? (
              <>
                Chúng tôi đã gửi mã xác minh gồm 6 chữ số tới{' '}
                <strong className="text-[#051a3e]">{email || 'email của bạn'}</strong>. Nhập mã bên dưới để tiếp tục.
              </>
            ) : (
              <>
                We&apos;ve sent a 6-digit code to{' '}
                <strong className="text-[#051a3e]">{email || 'your email'}</strong>. Enter it below to continue.
              </>
            )}
          </p>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* OTP Input Boxes */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
            {otp.map((val, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={val}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-11 h-12 sm:w-12 sm:h-14 text-center font-mono font-black text-lg sm:text-xl text-[#051a3e] bg-[#f1f3ff] border border-[#c3c6d6]/80 rounded-xl focus:bg-white focus:border-[#0052cc] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
              />
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md shadow-blue-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>{isVi ? 'Xác nhận mã' : 'Verify'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Resend Code */}
        <div className="text-center text-xs text-[#576377] space-y-1">
          <p>{isVi ? 'Không nhận được mã?' : "Didn't receive the code?"}</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={countdown > 0 || isResending}
            className={`font-bold inline-flex items-center gap-1 cursor-pointer ${
              countdown > 0
                ? 'text-[#737685] opacity-70 cursor-not-allowed'
                : 'text-[#0052cc] hover:underline'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
            <span>
              {countdown > 0
                ? `${isVi ? 'Gửi lại sau' : 'Resend in'} ${countdown}s`
                : isVi
                ? 'Gửi lại mã mới'
                : 'Resend code'}
            </span>
          </button>
        </div>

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
