import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, CheckCircle2, Shield, Zap, Award } from 'lucide-react';
import { Language, ScreenType } from '../../types';

interface SignUpViewProps {
  onNavigate: (screen: ScreenType) => void;
  onSignUpSuccess: (name: string, email: string) => void;
  language: Language;
}

export const SignUpView: React.FC<SignUpViewProps> = ({
  onNavigate,
  onSignUpSuccess,
  language,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isVi = language === 'vi';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeTerms) {
      setErrorMsg(isVi ? 'Vui lòng đồng ý với Điều khoản dịch vụ.' : 'Please accept the Terms of Service.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg(isVi ? 'Mật khẩu phải có ít nhất 8 ký tự.' : 'Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSignUpSuccess(fullName || 'New User', email || 'user@projectflow.io');
    }, 500);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 sm:p-6 bg-auth-gradient">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-[#c3c6d6]/60 overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left Branded Showcase Panel */}
        <div className="bg-gradient-to-br from-[#003d9b] via-[#0052cc] to-[#0c56d0] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle decorative geometric background */}
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-blue-400/20 rounded-full blur-2xl pointer-events-none" />

          {/* Top Brand */}
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white text-[#0052cc] flex items-center justify-center font-black shadow-md">
                <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                  <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zm-9 9h7v7H4v-7zm9 0h7v7h-7v-7z" />
                </svg>
              </div>
              <span className="text-2xl font-black tracking-tight text-white">ProjectFlow</span>
            </div>

            <div className="pt-6 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
                {isVi 
                  ? 'Xây dựng quy trình làm việc không giới hạn.' 
                  : 'Build limitless workflows for modern teams.'}
              </h2>
              <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                {isVi
                  ? 'Tham gia cùng hàng ngàn đội ngũ chuyên nghiệp đang sử dụng ProjectFlow để tối ưu hóa việc quản lý dự án và đạt được mục tiêu nhanh hơn.'
                  : 'Join thousands of high-performing teams using ProjectFlow to streamline engineering sprints, track issues, and ship on time.'}
              </p>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="relative z-10 pt-8 space-y-3 text-xs">
            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs p-2.5 rounded-xl border border-white/10">
              <Zap className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{isVi ? 'Tăng 40% hiệu suất làm việc nhóm' : '40% boost in team execution speed'}</span>
            </div>
            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs p-2.5 rounded-xl border border-white/10">
              <Shield className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{isVi ? 'Bảo mật dữ liệu đám mây chuẩn ISO/IEC' : 'Enterprise grade data isolation'}</span>
            </div>
            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs p-2.5 rounded-xl border border-white/10">
              <Award className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>{isVi ? 'Đánh giá 4.9/5 từ hơn 10,000+ người dùng' : 'Rated 4.9/5 by 10,000+ developers'}</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 flex flex-col justify-center space-y-6 bg-white">
          <div>
            <h1 className="text-2xl font-bold text-[#051a3e] tracking-tight">
              {isVi ? 'Đăng ký tài khoản' : 'Create an account'}
            </h1>
            <p className="text-xs text-[#576377] mt-1">
              {isVi ? 'Bắt đầu quản lý dự án của bạn ngay hôm nay.' : 'Start managing your projects for free today.'}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Họ và tên' : 'Full Name'}
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isVi ? 'Nguyễn Văn A' : 'Alex Chen'}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
                />
              </div>
            </div>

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
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Mật khẩu' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isVi ? 'Tạo mật khẩu an toàn' : 'Create strong password'}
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
              <p className="text-[11px] text-[#737685] mt-1">
                {isVi ? 'Ít nhất 8 ký tự, bao gồm chữ và số.' : 'Must be at least 8 characters with numbers.'}
              </p>
            </div>

            {/* Terms checkbox */}
            <div className="flex items-start">
              <input
                id="terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 text-[#0052cc] focus:ring-[#0052cc] cursor-pointer"
              />
              <label htmlFor="terms" className="ml-2 text-xs text-[#576377] leading-tight cursor-pointer">
                {isVi ? (
                  <>
                    Tôi đồng ý với{' '}
                    <span className="text-[#0052cc] font-semibold hover:underline">Điều khoản dịch vụ</span> và{' '}
                    <span className="text-[#0052cc] font-semibold hover:underline">Chính sách bảo mật</span>.
                  </>
                ) : (
                  <>
                    I agree to the{' '}
                    <span className="text-[#0052cc] font-semibold hover:underline">Terms of Service</span> and{' '}
                    <span className="text-[#0052cc] font-semibold hover:underline">Privacy Policy</span>.
                  </>
                )}
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md shadow-blue-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <span>{loading ? (isVi ? 'Đang tạo tài khoản...' : 'Creating account...') : (isVi ? 'Đăng ký tài khoản' : 'Sign up')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Switch to Login */}
          <div className="text-center text-xs text-[#576377]">
            {isVi ? 'Đã có tài khoản?' : 'Already have an account?'}{' '}
            <button
              onClick={() => onNavigate('sign-in')}
              className="font-bold text-[#0052cc] hover:underline cursor-pointer"
            >
              {isVi ? 'Đăng nhập ngay' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
