import React, { useState } from 'react';
import { Lock, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { Language, ScreenType } from '../../../shared/types';
import { authService } from '../services/authService';

interface ResetPasswordFormProps {
  email: string;
  onNavigate: (screen: ScreenType) => void;
  onResetSuccess: () => void;
  language: Language;
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  email,
  onNavigate,
  onResetSuccess,
  language,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isVi = language === 'vi';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setErrorMsg(isVi ? 'Mật khẩu phải có ít nhất 8 ký tự' : 'Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(isVi ? 'Mật khẩu xác nhận không khớp' : 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword({ email, newPassword });
      onResetSuccess();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || (isVi ? 'Không thể đặt lại mật khẩu.' : 'Unable to reset your password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#c3c6d6]/60 p-6 sm:p-8 space-y-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0052cc]" />

      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e9edff] text-[#0052cc] shadow-xs mb-1">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#051a3e] tracking-tight">
          {isVi ? 'Đặt lại mật khẩu' : 'Reset Password'}
        </h1>
        <p className="text-xs text-[#576377]">
          {isVi ? 'Tạo mật khẩu mới an toàn cho tài khoản của bạn.' : 'Create a strong new password for your account.'}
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
            {isVi ? 'Mật khẩu mới *' : 'New Password *'}
          </label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] focus:outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
            {isVi ? 'Xác nhận mật khẩu *' : 'Confirm Password *'}
          </label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] focus:outline-none transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <span>{loading ? (isVi ? 'Đang cập nhật...' : 'Updating...') : (isVi ? 'Cập nhật mật khẩu' : 'Update Password')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
