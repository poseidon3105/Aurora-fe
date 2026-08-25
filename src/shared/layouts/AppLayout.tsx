import React from 'react';
import { TopNavbar } from '../components/common/TopNavbar';
import { Sidebar } from '../components/common/Sidebar';
import { ToastContainer } from '../components/common/Toast';
import { ToastMessage } from '../hooks/useToast';
import { Language, Project, ScreenType, User, AppNotification, Issue } from '../types';

interface AppLayoutProps {
  children: React.ReactNode;
  user: User;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  language: Language;
  onToggleLanguage: () => void;
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  onLogout: () => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: number) => void;
  onOpenNotification: (notification: AppNotification) => void;
  onMarkAllNotificationsRead: () => void;
  activeProject?: Project;
  projects?: Project[];
  onSelectProject?: (proj: Project) => void;
  issues?: Issue[];
  onOpenIssue?: (issue: Issue) => void;
  onOpenCreateModal: () => void;
  toasts: ToastMessage[];
  onRemoveToast: (id: string) => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  user,
  searchQuery,
  onSearchChange,
  language,
  onToggleLanguage,
  currentScreen,
  onNavigate,
  onLogout,
  notifications,
  onMarkNotificationRead,
  onOpenNotification,
  onMarkAllNotificationsRead,
  activeProject,
  projects,
  onSelectProject,
  issues = [],
  onOpenIssue,
  onOpenCreateModal,
  toasts,
  onRemoveToast,
}) => {
  return (
    <div className="min-h-screen bg-[#faf9ff] text-[#051a3e] flex flex-col font-sans selection:bg-[#0052cc] selection:text-white">
      <ToastContainer toasts={toasts} onRemove={onRemoveToast} />

      <TopNavbar
        user={user}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        language={language}
        onToggleLanguage={onToggleLanguage}
        onNavigate={onNavigate}
        onLogout={onLogout}
        currentScreen={currentScreen}
        notifications={notifications}
        onMarkNotificationRead={onMarkNotificationRead}
        onOpenNotification={onOpenNotification}
        onMarkAllNotificationsRead={onMarkAllNotificationsRead}
        activeProject={activeProject}
        projects={projects}
        onSelectProject={onSelectProject}
        issues={issues}
        onOpenIssue={onOpenIssue}
      />

      <div className="flex-1 flex pt-16">
        <Sidebar
          currentScreen={currentScreen}
          onNavigate={onNavigate}
          onOpenCreateModal={onOpenCreateModal}
          language={language}
          activeProject={activeProject}
          projects={projects}
          onSelectProject={onSelectProject}
        />

        <main className="flex-1 min-w-0 overflow-x-hidden md:ml-64 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

    </div>
  );
};
