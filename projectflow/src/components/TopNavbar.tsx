import React, { useState } from 'react';
import { Search, Bell, HelpCircle, Settings, LogOut, User as UserIcon, Check, CheckCheck, Layers, Users as UsersIcon, CheckSquare } from 'lucide-react';
import { User, Language, ScreenType, AppNotification, Project } from '../types';

interface TopNavbarProps {
  user: User;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  language: Language;
  onToggleLanguage: () => void;
  onNavigate: (screen: ScreenType) => void;
  onLogout: () => void;
  currentScreen: ScreenType;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: number) => void;
  onMarkAllNotificationsRead: () => void;
  activeProject?: Project;
  projects?: Project[];
  onSelectProject?: (proj: Project) => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  user,
  searchQuery,
  onSearchChange,
  language,
  onToggleLanguage,
  onNavigate,
  onLogout,
  currentScreen,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  activeProject,
  projects = [],
  onSelectProject,
}) => {
  const isVi = language === 'vi';
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <nav className="bg-[#faf9ff] fixed top-0 w-full z-40 shadow-xs flex items-center justify-between px-4 sm:px-6 h-16 border-b border-[#c3c6d6]/60">
      {/* Brand & Project Links */}
      <div className="flex items-center gap-4 sm:gap-6">
        <button 
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#0052cc] text-white flex items-center justify-center font-black shadow-sm group-hover:scale-105 transition-transform">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zm-9 9h7v7H4v-7zm9 0h7v7h-7v-7z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-black tracking-tight text-[#003d9b]">
              Aurora
            </span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#0052cc] -mt-1">
              ProjectFlow
            </span>
          </div>
        </button>

        {/* Project Selector Dropdown */}
        {activeProject && projects.length > 0 && (
          <div className="relative hidden sm:block">
            <button
              onClick={() => setProjectMenuOpen(!projectMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#f1f3ff] hover:bg-[#e9edff] text-[#051a3e] rounded-xl text-xs font-bold border border-[#c3c6d6]/60 transition-colors cursor-pointer"
            >
              <div 
                className="w-4 h-4 rounded-md text-white text-[9px] font-black flex items-center justify-center"
                style={{ backgroundColor: activeProject.bgColor || '#0052cc' }}
              >
                {activeProject.code}
              </div>
              <span className="max-w-[140px] truncate">{activeProject.name}</span>
              <span className="text-[10px] text-[#737685]">▼</span>
            </button>

            {projectMenuOpen && (
              <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#c3c6d6]/60 py-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#737685]">
                  {isVi ? 'Chuyển đổi dự án' : 'Switch Project'}
                </div>
                {projects.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      if (onSelectProject) onSelectProject(p);
                      setProjectMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-[#f1f3ff] flex items-center gap-2.5 text-xs text-[#051a3e] cursor-pointer"
                  >
                    <div 
                      className="w-5 h-5 rounded-md text-white text-[10px] font-black flex items-center justify-center shrink-0"
                      style={{ backgroundColor: p.bgColor || '#0052cc' }}
                    >
                      {p.code}
                    </div>
                    <div className="truncate flex-1">
                      <p className="font-bold truncate">{p.name}</p>
                      <p className="text-[10px] text-[#737685]">{p.lead?.name || 'Owner'}</p>
                    </div>
                    {p.id === activeProject.id && (
                      <Check className="w-3.5 h-3.5 text-[#0052cc]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation items */}
        <div className="hidden lg:flex items-center gap-5 text-xs font-semibold text-[#434654]">
          <button 
            onClick={() => onNavigate('dashboard')}
            className={`hover:text-[#003d9b] transition-colors cursor-pointer ${currentScreen === 'dashboard' ? 'text-[#003d9b] font-bold border-b-2 border-[#003d9b] py-1' : ''}`}
          >
            {isVi ? 'Tổng quan' : 'Dashboard'}
          </button>
          <button 
            onClick={() => onNavigate('kanban')}
            className={`hover:text-[#003d9b] transition-colors cursor-pointer ${currentScreen === 'kanban' ? 'text-[#003d9b] font-bold border-b-2 border-[#003d9b] py-1' : ''}`}
          >
            {isVi ? 'Bảng Kanban' : 'Kanban Board'}
          </button>
          <button 
            onClick={() => onNavigate('checklists')}
            className={`hover:text-[#003d9b] transition-colors cursor-pointer ${currentScreen === 'checklists' ? 'text-[#003d9b] font-bold border-b-2 border-[#003d9b] py-1' : ''}`}
          >
            {isVi ? 'Checklists' : 'Checklists'}
          </button>
          <button 
            onClick={() => onNavigate('project-members')}
            className={`hover:text-[#003d9b] transition-colors cursor-pointer ${currentScreen === 'project-members' ? 'text-[#003d9b] font-bold border-b-2 border-[#003d9b] py-1' : ''}`}
          >
            {isVi ? 'Thành viên' : 'Members'}
          </button>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="flex-1 max-w-md mx-4 hidden md:block">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={isVi ? 'Tìm kiếm công việc, tags, dự án...' : 'Search tasks, tags, projects...'}
            className="w-full pl-10 pr-4 py-2 bg-[#f1f3ff] border border-transparent focus:border-[#0052cc] focus:bg-white rounded-xl text-xs text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* Action Controls & Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language switch */}
        <button
          onClick={onToggleLanguage}
          className="px-2.5 py-1 text-xs font-bold rounded-xl border border-[#c3c6d6] text-[#434654] hover:bg-[#e9edff] transition-colors cursor-pointer shadow-2xs"
          title="Change language"
        >
          {isVi ? '🇻🇳 VI' : '🇬🇧 EN'}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-xl text-[#535f73] hover:bg-[#e9edff] hover:text-[#003d9b] transition-colors relative cursor-pointer"
            title={isVi ? 'Thông báo' : 'Notifications'}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#ba1a1a] text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-[#c3c6d6]/60 p-3 text-xs z-50 animate-in fade-in zoom-in-95">
              <div className="font-bold text-sm text-[#051a3e] pb-2 mb-2 border-b border-slate-100 flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-[#0052cc]" />
                  <span>{isVi ? 'Thông báo' : 'Notifications'}</span>
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => onMarkAllNotificationsRead()}
                    className="text-[11px] text-[#0052cc] hover:underline font-semibold cursor-pointer"
                  >
                    {isVi ? 'Đọc tất cả' : 'Mark all read'}
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#737685]">
                    {isVi ? 'Không có thông báo mới' : 'No notifications'}
                  </div>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <div 
                      key={n.id}
                      onClick={() => onMarkNotificationRead(n.id)}
                      className={`p-2.5 rounded-xl cursor-pointer transition-colors ${
                        n.isRead ? 'bg-[#faf9ff] hover:bg-[#f1f3ff]' : 'bg-blue-50/80 border border-blue-100 hover:bg-blue-100/60'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <p className="font-bold text-[#051a3e] text-[11px] leading-tight">{n.title}</p>
                        {!n.isRead && <span className="w-1.5 h-1.5 rounded-full bg-[#0052cc] shrink-0 mt-1" />}
                      </div>
                      <p className="text-[11px] text-[#576377] mt-1 line-clamp-2">{n.content}</p>
                      <p className="text-[9px] text-[#737685] mt-1">
                        {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Vừa xong'}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 mt-2 border-t border-slate-100 text-center">
                <button
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigate('notifications');
                  }}
                  className="text-xs font-bold text-[#0052cc] hover:underline cursor-pointer"
                >
                  {isVi ? 'Xem tất cả thông báo →' : 'View all notifications →'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Settings button */}
        <button
          onClick={() => onNavigate('profile')}
          className="p-2 rounded-xl text-[#535f73] hover:bg-[#e9edff] hover:text-[#003d9b] transition-colors cursor-pointer hidden sm:flex"
          title={isVi ? 'Cài đặt tài khoản' : 'Settings'}
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* Profile Avatar */}
        <div className="relative ml-1">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#0052cc]/30 hover:border-[#0052cc] transition-all cursor-pointer shadow-xs"
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full bg-[#0052cc] text-white flex items-center justify-center font-bold text-sm">
                {user.initials || user.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#c3c6d6]/60 py-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="font-bold text-sm text-[#051a3e]">{user.name}</p>
                <p className="text-xs text-[#737685] truncate">{user.email}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('profile');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-[#434654] hover:bg-[#f1f3ff] hover:text-[#003d9b] flex items-center gap-2.5 cursor-pointer font-medium"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>{isVi ? 'Hồ sơ & Đổi mật khẩu' : 'Profile & Password'}</span>
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('kanban');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-[#434654] hover:bg-[#f1f3ff] hover:text-[#003d9b] flex items-center gap-2.5 cursor-pointer font-medium"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>{isVi ? 'Công việc của tôi' : 'My Issues'}</span>
                </button>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('project-members');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-[#434654] hover:bg-[#f1f3ff] hover:text-[#003d9b] flex items-center gap-2.5 cursor-pointer font-medium"
                >
                  <UsersIcon className="w-4 h-4" />
                  <span>{isVi ? 'Quản lý Thành viên' : 'Manage Members'}</span>
                </button>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-[#ba1a1a] hover:bg-red-50 flex items-center gap-2.5 font-bold cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isVi ? 'Đăng xuất' : 'Sign out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
