import React from 'react'
import {
  Bell,
  CheckSquare,
  ChevronRight,
  FolderKanban,
  KanbanSquare,
  LayoutDashboard,
  Plus,
  Settings,
  Users,
} from 'lucide-react'
import { Language, Project, ScreenType } from '../../types'
import { AuroraLogo } from './AuroraLogo'
import { ProjectBadge } from './ProjectBadge'

interface SidebarProps {
  currentScreen: ScreenType
  onNavigate: (screen: ScreenType) => void
  onOpenCreateModal: () => void
  language: Language
  activeProject?: Project
  projects?: Project[]
  onSelectProject?: (project: Project) => void
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentScreen,
  onNavigate,
  onOpenCreateModal,
  language,
  activeProject,
  projects = [],
  onSelectProject,
}) => {
  const isVi = language === 'vi'
  const projectItems = projects.slice(0, 5)
  const projectFlowScreens: ScreenType[] = ['checklists', 'kanban']
  const chooseProject = (project: Project) => {
    onSelectProject?.(project)
    onNavigate('checklists')
  }
  const navItems = [
    { screen: 'dashboard' as ScreenType, icon: LayoutDashboard, vi: 'Dành cho bạn', en: 'For you' },
    { screen: 'checklists' as ScreenType, icon: CheckSquare, vi: 'Danh sách kiểm tra', en: 'Checklists' },
    { screen: 'kanban' as ScreenType, icon: KanbanSquare, vi: 'Bảng công việc', en: 'Board' },
    { screen: 'project-members' as ScreenType, icon: Users, vi: 'Thành viên', en: 'Members' },
    { screen: 'notifications' as ScreenType, icon: Bell, vi: 'Thông báo', en: 'Notifications' },
  ]

  return <aside className="fixed left-0 top-0 z-50 hidden h-screen w-64 flex-col border-r border-[#34363d] bg-[#202124] px-3 py-4 text-[#d7d9df] md:flex">    <div className="mb-4 px-2"><AuroraLogo tone="light" className="text-sm" markClassName="h-8 w-8 rounded-lg" /></div>
    <button onClick={onOpenCreateModal} className="mb-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1d6fe9] px-3 text-xs font-bold text-white transition-colors hover:bg-[#3b86f2]">
      <Plus className="h-4 w-4" /> {isVi ? 'Tạo công việc' : 'Create task'}
    </button>

    <nav className="space-y-0.5" aria-label={isVi ? 'Điều hướng chính' : 'Primary navigation'}>
      {navItems.map(({ screen, icon: Icon, vi, en }) => {
        const active = currentScreen === screen
        return <button key={screen} onClick={() => onNavigate(projectFlowScreens.includes(screen) ? 'project-picker' : screen)} className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors ${active ? 'bg-[#243b5b] text-[#dceaff]' : 'text-[#c4c8d0] hover:bg-[#2b2d31] hover:text-white'}`}>
          <Icon className="h-4 w-4 shrink-0" />
          <span>{isVi ? vi : en}</span>
        </button>
      })}
    </nav>

    <div className="mt-5 flex items-center px-3 text-[11px] font-bold uppercase tracking-wider text-[#8f949f]">
      <span>{isVi ? 'Dự án gần đây' : 'Recent projects'}</span>
      <button onClick={() => onNavigate('dashboard')} className="ml-auto rounded p-1 text-[#aeb3bd] hover:bg-[#34363d] hover:text-white" title={isVi ? 'Xem tất cả dự án' : 'View all projects'} aria-label={isVi ? 'Xem tất cả dự án' : 'View all projects'}><ChevronRight className="h-4 w-4" /></button>
    </div>

    <div className="mt-2 space-y-1 overflow-y-auto">
      {projectItems.length > 0 ? projectItems.map((project) => {
        const selected = String(activeProject?.id) === String(project.id)
        return <button key={project.id} onClick={() => chooseProject(project)} className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-sm transition-colors ${selected ? 'bg-[#243b5b] text-[#dceaff]' : 'text-[#c4c8d0] hover:bg-[#2b2d31] hover:text-white'}`} title={project.name}>
          <ProjectBadge project={project} size="sm" />
          <span className="truncate font-medium">{project.name}</span>
        </button>
      }) : <p className="px-3 py-2 text-xs text-[#8f949f]">{isVi ? 'Chưa có dự án để hiển thị.' : 'No projects to show.'}</p>}
    </div>

    <div className="mt-auto border-t border-[#34363d] pt-3">
      <button onClick={() => onNavigate('profile')} className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors ${currentScreen === 'profile' ? 'bg-[#243b5b] text-[#dceaff]' : 'text-[#c4c8d0] hover:bg-[#2b2d31] hover:text-white'}`}>
        <Settings className="h-4 w-4" />
        <span>{isVi ? 'Cài đặt' : 'Settings'}</span>
      </button>
    </div>
  </aside>
}