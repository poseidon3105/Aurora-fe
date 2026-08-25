import React from 'react';
import { ScreenType, Language } from '../types';
import { 
  LayoutDashboard, 
  Kanban, 
  FileText, 
  PlusCircle, 
  LogIn, 
  UserPlus, 
  KeyRound, 
  ShieldCheck, 
  Lock,
  Globe,
  Monitor,
  CheckSquare,
  Users as UsersIcon,
  Bell,
  User as UserIcon
} from 'lucide-react';

interface ScreenSwitcherProps {
  currentScreen: ScreenType;
  onSelectScreen: (screen: ScreenType) => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenCreateModal: () => void;
}

export const ScreenSwitcher: React.FC<ScreenSwitcherProps> = ({
  currentScreen,
  onSelectScreen,
  language,
  onToggleLanguage,
  onOpenCreateModal,
}) => {
  const screens: { id: ScreenType; labelVi: string; labelEn: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', labelVi: 'Tổng quan', labelEn: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'kanban', labelVi: 'Kanban', labelEn: 'Kanban', icon: <Kanban className="w-3.5 h-3.5" /> },
    { id: 'checklists', labelVi: 'Checklists', labelEn: 'Checklists', icon: <CheckSquare className="w-3.5 h-3.5" /> },
    { id: 'issue-detail', labelVi: 'Chi tiết Task', labelEn: 'Task Detail', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'project-members', labelVi: 'Thành viên', labelEn: 'Members', icon: <UsersIcon className="w-3.5 h-3.5" /> },
    { id: 'notifications', labelVi: 'Thông báo', labelEn: 'Notifications', icon: <Bell className="w-3.5 h-3.5" /> },
    { id: 'profile', labelVi: 'Hồ sơ', labelEn: 'Profile', icon: <UserIcon className="w-3.5 h-3.5" /> },
    { id: 'sign-in', labelVi: 'Đăng nhập', labelEn: 'Sign In', icon: <LogIn className="w-3.5 h-3.5" /> },
    { id: 'sign-up', labelVi: 'Đăng ký', labelEn: 'Sign Up', icon: <UserPlus className="w-3.5 h-3.5" /> },
    { id: 'otp-verification', labelVi: 'Xác thực OTP', labelEn: 'Verify OTP', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'reset-password', labelVi: 'Mật khẩu mới', labelEn: 'Reset Pwd', icon: <Lock className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[#051a3e]/90 text-white backdrop-blur-md px-3 py-2 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-1 sm:gap-2 max-w-[96vw] overflow-x-auto no-scrollbar">
      <div className="hidden lg:flex items-center gap-1.5 text-xs text-blue-200 font-medium pr-2 border-r border-white/10 shrink-0">
        <Monitor className="w-3.5 h-3.5" />
        <span>Màn hình:</span>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto shrink-0">
        {screens.map((s) => {
          const isActive = currentScreen === s.id;
          return (
            <button
              key={s.id}
              onClick={() => onSelectScreen(s.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#0052cc] text-white shadow-md shadow-blue-900/40 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
              title={language === 'vi' ? s.labelVi : s.labelEn}
            >
              {s.icon}
              <span className="hidden sm:inline">{language === 'vi' ? s.labelVi : s.labelEn}</span>
            </button>
          );
        })}
      </div>

      <div className="h-4 w-px bg-white/20 mx-1 shrink-0" />

      {/* Quick Modal Trigger */}
      <button
        onClick={onOpenCreateModal}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-all shrink-0 shadow-sm cursor-pointer"
        title="Mở Modal Tạo Issue"
      >
        <PlusCircle className="w-3.5 h-3.5" />
        <span className="hidden md:inline">+ Task</span>
      </button>

      {/* Language Toggle */}
      <button
        onClick={onToggleLanguage}
        className="flex items-center gap-1 px-2 py-1.5 rounded-xl text-xs font-medium bg-white/10 hover:bg-white/20 text-blue-100 transition-all shrink-0 cursor-pointer"
        title="Đổi ngôn ngữ / Switch Language"
      >
        <Globe className="w-3.5 h-3.5" />
        <span className="font-bold">{language.toUpperCase()}</span>
      </button>
    </div>
  );
};
