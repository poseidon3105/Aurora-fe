import React from 'react';
import { 
  Rocket, 
  Plus, 
  GitPullRequest, 
  ListTodo, 
  Kanban as KanbanIcon, 
  BarChart3, 
  Bug, 
  Settings,
  Sparkles,
  Users as UsersIcon,
  CheckSquare,
  Bell,
  User as UserIcon,
  FolderKanban
} from 'lucide-react';
import { ScreenType, Language, Project } from '../types';

interface SidebarProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  onOpenCreateModal: () => void;
  language: Language;
  activeProject?: Project;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentScreen,
  onNavigate,
  onOpenCreateModal,
  language,
  activeProject,
}) => {
  const isVi = language === 'vi';

  const navItems = [
    {
      id: 'dashboard' as const,
      labelVi: 'Bảng điều khiển',
      labelEn: 'Dashboard',
      icon: <FolderKanban className="w-4 h-4" />,
      targetScreen: 'dashboard' as ScreenType,
    },
    {
      id: 'kanban' as const,
      labelVi: 'Bảng Kanban',
      labelEn: 'Kanban Board',
      icon: <KanbanIcon className="w-4 h-4" />,
      targetScreen: 'kanban' as ScreenType,
    },
    {
      id: 'checklists' as const,
      labelVi: 'Checklists / Mục tiêu',
      labelEn: 'Checklists',
      icon: <CheckSquare className="w-4 h-4" />,
      targetScreen: 'checklists' as ScreenType,
    },
    {
      id: 'members' as const,
      labelVi: 'Thành viên nhóm',
      labelEn: 'Team Members',
      icon: <UsersIcon className="w-4 h-4" />,
      targetScreen: 'project-members' as ScreenType,
    },
    {
      id: 'notifications' as const,
      labelVi: 'Thông báo',
      labelEn: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      targetScreen: 'notifications' as ScreenType,
    },
    {
      id: 'profile' as const,
      labelVi: 'Hồ sơ cá nhân',
      labelEn: 'Profile & Security',
      icon: <UserIcon className="w-4 h-4" />,
      targetScreen: 'profile' as ScreenType,
    },
  ];

  return (
    <aside className="bg-[#f1f3ff] fixed left-0 top-16 h-[calc(100vh-64px)] w-60 border-r border-[#c3c6d6]/60 flex flex-col py-4 px-3 gap-2 hidden md:flex z-30">
      {/* Active Project Header */}
      <div className="flex items-center gap-3 mb-3 px-2">
        <div 
          className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-black text-sm shadow-sm shrink-0"
          style={{ backgroundColor: activeProject?.bgColor || '#0052cc' }}
        >
          {activeProject?.code || 'AUR'}
        </div>
        <div className="overflow-hidden">
          <h2 className="font-bold text-sm text-[#051a3e] truncate">
            {activeProject?.name || 'Aurora Project'}
          </h2>
          <p className="text-[11px] text-[#576377] font-medium">
            {isVi ? 'Không gian làm việc' : 'Workspace'}
          </p>
        </div>
      </div>

      {/* Primary CTA */}
      <button
        onClick={onOpenCreateModal}
        className="w-full bg-[#003d9b] hover:bg-[#0052cc] text-white text-xs font-bold py-2.5 px-4 rounded-xl mb-2 transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>{isVi ? 'Tạo công việc' : 'Create Task'}</span>
      </button>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = currentScreen === item.targetScreen;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.targetScreen)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                isActive
                  ? 'bg-[#d4e0f8] text-[#051a3e] font-bold shadow-xs'
                  : 'text-[#434654] hover:bg-[#e1e8ff] hover:text-[#003d9b]'
              }`}
            >
              <span className={isActive ? 'text-[#0052cc]' : 'text-[#535f73]'}>
                {item.icon}
              </span>
              <span>{isVi ? item.labelVi : item.labelEn}</span>
            </button>
          );
        })}
      </nav>

      {/* Subtle Pro Banner */}
      <div className="p-3 bg-white/80 border border-[#c3c6d6]/60 rounded-2xl mb-1">
        <div className="flex items-center gap-2 text-xs font-bold text-[#003d9b] mb-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>{isVi ? 'Tiến độ dự án' : 'Project Health'}</span>
        </div>
        <p className="text-[11px] text-[#576377] leading-relaxed">
          {isVi 
            ? `${activeProject?.progress || 75}% mục tiêu đã hoàn tất` 
            : `${activeProject?.progress || 75}% milestones delivered`}
        </p>
      </div>

      {/* Project Settings */}
      <div className="mt-auto pt-2 border-t border-[#c3c6d6]/60">
        <button
          onClick={() => onNavigate('profile')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#434654] hover:bg-[#e1e8ff] hover:text-[#003d9b] transition-all cursor-pointer text-left"
        >
          <Settings className="w-4 h-4 text-[#535f73]" />
          <span>{isVi ? 'Cài đặt hệ thống' : 'Settings'}</span>
        </button>
      </div>
    </aside>
  );
};
