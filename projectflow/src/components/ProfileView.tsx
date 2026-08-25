import React, { useState } from 'react';
import { 
  User as UserIcon, 
  Mail, 
  Lock, 
  Camera, 
  Shield, 
  KeyRound, 
  Trash2, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { Language, ScreenType, User } from '../types';

interface ProfileViewProps {
  user: User;
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onUpdateProfile: (data: { fullName?: string; avatar?: File }) => Promise<void>;
  onRequestPasswordChange: () => Promise<void>;
  onChangePassword: (otp: string, newPass: string) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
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

  // Password change state
  const [pwdStep, setPwdStep] = useState<'idle' | 'otp_sent'>('idle');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setMsg(null);
    try {
      await onUpdateProfile({
        fullName: fullName.trim(),
        avatar: avatarFile || undefined,
      });
      setMsg({ type: 'success', text: isVi ? 'Cập nhật thông tin thành công!' : 'Profile updated successfully!' });
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || (isVi ? 'Không thể cập nhật hồ sơ' : 'Failed to update profile') });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRequestOtp = async () => {
    setPwdLoading(true);
    setMsg(null);
    try {
      await onRequestPasswordChange();
      setPwdStep('otp_sent');
      setMsg({ type: 'success', text: isVi ? 'Mã OTP đã được gửi đến email của bạn.' : 'OTP sent to your email.' });
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || (isVi ? 'Gửi OTP thất bại' : 'Failed to send OTP') });
    } finally {
      setPwdLoading(false);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setMsg({ type: 'error', text: isVi ? 'Mật khẩu phải có ít nhất 8 ký tự' : 'Password must be at least 8 chars' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMsg({ type: 'error', text: isVi ? 'Mật khẩu xác nhận không khớp' : 'Passwords do not match' });
      return;
    }
    setPwdLoading(true);
    setMsg(null);
    try {
      await onChangePassword(otp.trim(), newPassword);
      setMsg({ type: 'success', text: isVi ? 'Đổi mật khẩu thành công!' : 'Password changed successfully!' });
      setPwdStep('idle');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || (isVi ? 'Đổi mật khẩu thất bại' : 'Failed to change password') });
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-4xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button 
          onClick={() => onNavigate('dashboard')} 
          className="hover:text-[#003d9b] transition-colors cursor-pointer"
        >
          {isVi ? 'Trang chủ' : 'Home'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Cài đặt Tài khoản & Hồ sơ' : 'Account & Profile Settings'}</span>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
          msg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /> : <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white rounded-3xl border border-[#c3c6d6]/60 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2.5 rounded-2xl bg-[#e9edff] text-[#0052cc]">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#051a3e]">
              {isVi ? 'Hồ sơ người dùng' : 'User Profile'}
            </h1>
            <p className="text-xs text-[#576377]">
              {isVi ? 'Cập nhật thông tin cá nhân và ảnh đại diện của bạn' : 'Manage your personal details and avatar'}
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-6">
          {/* Avatar Upload */}
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#0052cc]/20 bg-[#0052cc] text-white flex items-center justify-center font-black text-2xl shadow-md">
                {avatarPreview ? (
                  <img src={avatarPreview} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span>{user.initials || user.name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-2 bg-[#0052cc] hover:bg-[#003d9b] text-white rounded-full shadow-md cursor-pointer transition-transform group-hover:scale-110">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#051a3e]">{user.name}</h3>
              <p className="text-xs text-[#737685]">{user.email}</p>
              <p className="text-[11px] text-[#0052cc] font-medium pt-1">
                {isVi ? 'Định dạng hỗ trợ: JPG, PNG, WebP (Tối đa 5MB)' : 'Allowed formats: JPG, PNG, WebP (Max 5MB)'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Họ và tên' : 'Full Name'}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:bg-white focus:border-[#0052cc] rounded-xl p-2.5 text-[#051a3e] focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Địa chỉ Email' : 'Email Address'}
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full text-xs sm:text-sm bg-slate-100 border border-[#c3c6d6]/40 rounded-xl p-2.5 text-[#737685] cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="bg-[#003d9b] hover:bg-[#0052cc] text-white font-bold text-xs py-2.5 px-6 rounded-xl shadow-xs transition-all cursor-pointer"
            >
              {savingProfile ? (isVi ? 'Đang lưu...' : 'Saving...') : (isVi ? 'Lưu thay đổi' : 'Save Profile')}
            </button>
          </div>
        </form>
      </div>

      {/* Security & Password Card */}
      <div className="bg-white rounded-3xl border border-[#c3c6d6]/60 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#051a3e]">
              {isVi ? 'Bảo mật & Đổi mật khẩu' : 'Security & Password'}
            </h2>
            <p className="text-xs text-[#576377]">
              {isVi 
                ? 'Yêu cầu mã OTP gửi qua email để xác thực trước khi cập nhật mật khẩu mới.' 
                : 'Request an email OTP to verify your identity before setting a new password.'}
            </p>
          </div>
        </div>

        {pwdStep === 'idle' ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#f1f3ff] rounded-2xl border border-[#c3c6d6]/40">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-[#051a3e]">
                {isVi ? 'Đổi mật khẩu tài khoản' : 'Change Account Password'}
              </h3>
              <p className="text-[11px] text-[#576377]">
                {isVi 
                  ? 'Bấm nút bên cạnh để nhận mã OTP 6 số qua email xác nhận.' 
                  : 'Click the button to receive a 6-digit OTP code to your inbox.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={pwdLoading}
              className="bg-[#0052cc] hover:bg-[#003d9b] text-white font-semibold text-xs py-2 px-4 rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
            >
              {pwdLoading ? (isVi ? 'Đang gửi OTP...' : 'Sending OTP...') : (isVi ? 'Gửi mã OTP đổi mật khẩu' : 'Request Password OTP')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleChangePasswordSubmit} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Mã OTP (6 chữ số) *' : 'OTP Code (6 digits) *'}
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full font-mono text-center text-lg tracking-widest bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:bg-white focus:border-[#0052cc] rounded-xl p-2 text-[#051a3e] focus:outline-none"
              />
            </div>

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
                className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:bg-white focus:border-[#0052cc] rounded-xl p-2.5 text-[#051a3e] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Xác nhận mật khẩu mới *' : 'Confirm Password *'}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:bg-white focus:border-[#0052cc] rounded-xl p-2.5 text-[#051a3e] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPwdStep('idle')}
                className="px-4 py-2 text-xs font-semibold text-[#535f73] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={pwdLoading}
                className="px-5 py-2 text-xs font-bold bg-[#003d9b] hover:bg-[#0052cc] text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                {pwdLoading ? (isVi ? 'Đang cập nhật...' : 'Updating...') : (isVi ? 'Xác nhận đổi mật khẩu' : 'Update Password')}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50/50 rounded-3xl border border-red-200 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-red-100 text-red-600">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-red-900">
              {isVi ? 'Khu vực nguy hiểm' : 'Danger Zone'}
            </h2>
            <p className="text-xs text-red-700">
              {isVi ? 'Xóa tài khoản của bạn khỏi hệ thống (soft delete)' : 'Permanently disable and soft-delete your user account'}
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={() => {
              if (window.confirm(isVi ? 'CẢNH BÁO: Bạn có chắc chắn muốn xóa tài khoản của mình?' : 'WARNING: Are you sure you want to delete your account?')) {
                onDeleteAccount();
              }
            }}
            className="px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            {isVi ? 'Xóa tài khoản của tôi' : 'Delete My Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
