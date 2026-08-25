import React, { useEffect, useState } from 'react';
import { User as UserIcon, Camera, KeyRound, Trash2, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Language, ScreenType, User } from '../../../shared/types';

interface UserProfileFormProps {
  user: User;
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onUpdateProfile: (data: { fullName?: string; avatar?: File }) => Promise<void>;
  onRequestPasswordChange: () => Promise<void>;
  onChangePassword: (otp: string, newPass: string) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

export const UserProfileForm: React.FC<UserProfileFormProps> = ({
  user,
  language,
  onNavigate,
  onUpdateProfile,
  onRequestPasswordChange,
  onChangePassword,
  onDeleteAccount,
}) => {
  const isVi = language === 'vi';
  const [fullName, setFullName] = useState(user.name || '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.avatar || null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [pwdStep, setPwdStep] = useState<'idle' | 'otp_sent'>('idle');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  useEffect(() => {
    setFullName(user.name || '');
    setAvatarPreview(user.avatar || null);
  }, [user.name, user.avatar]);
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedName = fullName.trim();
    setProfileError('');
    setProfileSuccess('');
    if (!normalizedName) {
      setProfileError(isVi ? 'Họ và tên không được để trống.' : 'Full name cannot be empty.');
      return;
    }
    setSavingProfile(true);
    try {
      await onUpdateProfile({ fullName: normalizedName, avatar: avatarFile || undefined });
      setAvatarFile(null);
      setProfileSuccess(isVi ? 'Đã lưu thông tin hồ sơ.' : 'Profile saved successfully.');
    } catch (error: any) {
      const message = error?.response?.data?.message;
      setProfileError(Array.isArray(message) ? message[0] : message || (isVi ? 'Không thể lưu hồ sơ. Vui lòng thử lại.' : 'Unable to save your profile. Please try again.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const errorMessage = (error: any, fallback: string) => {
    const message = error?.response?.data?.message;
    return Array.isArray(message) ? message[0] : message || fallback;
  };

  const handleRequestOtp = async () => {
    setPwdLoading(true);
    setPwdError('');
    setPwdSuccess('');
    try {
      await onRequestPasswordChange();
      setPwdStep('otp_sent');
      setPwdSuccess(isVi ? 'Mã OTP đã được gửi đến email của bạn.' : 'An OTP has been sent to your email.');
    } catch (error: any) {
      setPwdError(errorMessage(error, isVi ? 'Không thể gửi mã OTP. Vui lòng thử lại.' : 'Unable to send the OTP. Please try again.'));
    } finally {
      setPwdLoading(false);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedOtp = otp.trim();
    setPwdError('');
    setPwdSuccess('');
    if (!/^\d{6}$/.test(normalizedOtp)) {
      setPwdError(isVi ? 'OTP phải gồm đúng 6 chữ số.' : 'OTP must contain exactly 6 digits.');
      return;
    }
    if (newPassword.length < 8) {
      setPwdError(isVi ? 'Mật khẩu mới phải có ít nhất 8 ký tự.' : 'Your new password must contain at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError(isVi ? 'Xác nhận mật khẩu chưa khớp.' : 'Password confirmation does not match.');
      return;
    }
    setPwdLoading(true);
    try {
      await onChangePassword(normalizedOtp, newPassword);
      setPwdStep('idle');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setPwdSuccess(isVi ? 'Đổi mật khẩu thành công.' : 'Password changed successfully.');
    } catch (error: any) {
      setPwdError(errorMessage(error, isVi ? 'OTP không hợp lệ hoặc đã hết hạn.' : 'The OTP is invalid or has expired.'));
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="space-y-5 pb-24 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-[#003d9b] transition-colors cursor-pointer">
          {isVi ? 'Trang chủ' : 'Home'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Cài đặt Tài khoản & Hồ sơ' : 'Account & Profile Settings'}</span>
      </div>

      <div className="bg-white rounded-3xl border border-[#c3c6d6]/60 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2.5 rounded-2xl bg-[#e9edff] text-[#0052cc]">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#051a3e]">
              {isVi ? 'Hồ sơ người dùng' : 'User Profile'}
            </h1>
          </div>
        </div>

        {profileError && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{profileError}</div>}
        {profileSuccess && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700"><CheckCircle2 className="h-4 w-4 shrink-0" />{profileSuccess}</div>}

        <form noValidate onSubmit={handleProfileSave} className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#0052cc]/20 bg-[#0052cc] text-white flex items-center justify-center font-black text-2xl shadow-md">
                {avatarPreview ? (
                  <img src={avatarPreview} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{user.initials || user.name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-2 bg-[#0052cc] text-white rounded-full shadow-md cursor-pointer hover:scale-110 transition-transform">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#051a3e]">{user.name}</h3>
              <p className="text-xs text-[#737685]">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Họ và tên' : 'Full Name'}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Địa chỉ Email' : 'Email'}
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full text-xs sm:text-sm bg-slate-100 border border-[#c3c6d6]/40 rounded-xl p-2.5 text-[#737685] cursor-not-allowed"
              />
            </div>
          </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="h-10 w-full bg-[#003d9b] hover:bg-[#0052cc] text-white font-bold text-xs px-5 rounded-xl shadow-xs transition-all cursor-pointer sm:w-auto"
            >
              {savingProfile ? (isVi ? 'Đang lưu...' : 'Saving...') : (isVi ? 'Lưu thay đổi' : 'Save profile')}
            </button>
        </form>
      </div>

      <div className="w-full rounded-3xl border border-[#c3c6d6]/60 bg-white p-6 shadow-xs space-y-6 sm:p-8">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#051a3e]">
              {isVi ? 'Bảo mật & Đổi mật khẩu' : 'Security & Password'}
            </h2>
          </div>
        </div>

        {pwdError && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{pwdError}</div>}
        {pwdSuccess && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700"><CheckCircle2 className="h-4 w-4 shrink-0" />{pwdSuccess}</div>}

        {pwdStep === 'idle' ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#f1f3ff] rounded-2xl border border-[#c3c6d6]/40">
            <div>
              <h3 className="text-xs font-bold text-[#051a3e]">
                {isVi ? 'Đổi mật khẩu tài khoản' : 'Change Password'}
              </h3>
              <p className="text-[11px] text-[#576377]">
                {isVi ? 'Yêu cầu mã OTP gửi qua email trước khi đặt mật khẩu mới.' : 'Requires OTP verification.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={pwdLoading}
              className="bg-[#0052cc] hover:bg-[#003d9b] text-white font-semibold text-xs py-2 px-4 rounded-xl cursor-pointer shrink-0"
            >
              {pwdLoading ? '...' : (isVi ? 'Gửi mã OTP đổi mật khẩu' : 'Request OTP')}
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={handleChangePasswordSubmit} className="w-full space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Mã OTP (6 số) *' : 'OTP code (6 digits) *'}</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                inputMode="numeric"
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setPwdError('');
                }}
                className="w-full font-mono text-center text-lg bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2 text-[#051a3e]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Mật khẩu mới *' : 'New password *'}</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Xác nhận mật khẩu *' : 'Confirm password *'}</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e]"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPwdStep('idle')} className="px-4 py-2 text-xs font-semibold text-[#535f73] hover:bg-slate-100 rounded-xl cursor-pointer">
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
              <button type="submit" disabled={pwdLoading} className="px-5 py-2 text-xs font-bold bg-[#003d9b] text-white rounded-xl cursor-pointer">
                {isVi ? 'Xác nhận đổi mật khẩu' : 'Confirm password change'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-red-50/50 rounded-3xl border border-red-200 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-red-100 text-red-600">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-red-900">{isVi ? 'Khu vực nguy hiểm' : 'Danger Zone'}</h2>
            <p className="text-xs text-red-700">{isVi ? 'Xóa tài khoản của bạn khỏi hệ thống' : 'Delete your account'}</p>
          </div>
        </div>
        <button
          onClick={() => {
            if (window.confirm(isVi ? 'CẢNH BÁO: Xóa tài khoản vĩnh viễn?' : 'WARNING: Permanently delete this account?')) {
              onDeleteAccount();
            }
          }}
          className="px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl cursor-pointer"
        >
          {isVi ? 'Xóa tài khoản của tôi' : 'Delete Account'}
        </button>
      </div>
    </div>
  );
};
