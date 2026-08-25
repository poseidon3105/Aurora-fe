import { useLocation } from 'react-router-dom'
import { AppProvider, useApp } from '../../app/AppContext'
import { pathToScreen } from '../../app/navigation'
import { AppLayout } from '../../shared/layouts/AppLayout'
import { DashboardPage } from '../dashboards/pages/DashboardPage'
import { KanbanBoard } from '../tasks/components/KanbanBoard'
import { TaskDetailView } from '../tasks/components/TaskDetailView'
import { ChecklistList } from '../checklists/components/ChecklistList'
import { MemberRoleList } from '../user-roles/components/MemberRoleList'
import { NotificationList } from '../notifications/components/NotificationList'
import { UserProfileForm } from '../users/components/UserProfileForm'
import { CreateTaskModal } from '../tasks/components/CreateTaskModal'
import { CreateProjectModal } from '../projects/components/CreateProjectModal'
import { ProjectPicker } from '../projects/components/ProjectPicker'

function ProjectflowShell() {
  const context = useApp()
  const screen = pathToScreen(useLocation().pathname)

  return <AppLayout
    user={context.user}
    searchQuery={context.searchQuery}
    onSearchChange={context.setSearchQuery}
    language={context.language}
    onToggleLanguage={context.toggleLanguage}
    currentScreen={screen}
    onNavigate={context.navigateTo}
    onLogout={context.handleLogout}
    notifications={context.notifications}
    onMarkNotificationRead={context.handleMarkNotificationRead}
    onOpenNotification={context.handleOpenNotification}
    onMarkAllNotificationsRead={context.handleMarkAllNotificationsRead}
    activeProject={context.activeProject}
    projects={context.projects}
    onSelectProject={context.setActiveProject}
    issues={context.issues}
    onOpenIssue={(issue) => { context.setSelectedIssueId(issue.id); context.navigateTo('issue-detail', issue.id) }}
    onOpenCreateModal={() => { context.setModalDefaultStatus('todo'); context.setIsCreateModalOpen(true) }}
    toasts={context.toasts}
    onRemoveToast={context.removeToast}
  >
    {screen === 'dashboard' && <DashboardPage />}
    {screen === 'project-picker' && <ProjectPicker />}
    {screen === 'kanban' && <KanbanBoard
      issues={context.issues}
      onSelectIssue={(issue) => { context.setSelectedIssueId(issue.id); context.navigateTo('issue-detail', issue.id) }}
      onUpdateIssueStatus={context.handleUpdateIssueStatus}
      onOpenCreateModal={(status) => { context.setModalDefaultStatus(status || 'todo'); context.setIsCreateModalOpen(true) }}
      onQuickCreateTask={context.handleQuickCreateTask}
      language={context.language}
      onNavigate={context.navigateTo}
      currentUser={context.user}
      teamMembers={context.teamMembers}
      projects={context.projects}
      activeProject={context.activeProject}
      onSelectProject={context.setActiveProject}
      checklists={context.checklists}
      selectedChecklistId={context.selectedChecklistId}
      onSelectChecklist={context.setSelectedChecklistId}
    />}
    {screen === 'issue-detail' && context.activeIssue && <TaskDetailView
      issue={context.activeIssue}
      onUpdateIssue={context.handleUpdateIssue}
      onUpdateIssueStatus={context.handleUpdateIssueStatus}
      onNavigate={context.navigateTo}
      language={context.language}
      currentUser={context.user}
      teamMembers={context.teamMembers}
      projectTags={context.projectTags}
      onCreateTag={context.handleCreateTag}
      onAssignTag={context.handleAssignTag}
      onRemoveTag={context.handleRemoveTag}
      onUploadAttachment={context.handleUploadAttachment}
      onDeleteAttachment={context.handleDeleteAttachment}
      canManageAttachments={context.members.some((member) => String(member.userId) === String(context.user.id) && member.role === 'PROJECT_MANAGER') || ['ADMIN', 'SUPER_ADMIN'].includes(String(context.user.role || '').toUpperCase())}
      onDeleteTask={context.handleDeleteTask}
    />}
    {screen === 'checklists' && <ChecklistList
      project={context.activeProject}
      checklists={context.checklists}
      language={context.language}
      onNavigate={context.navigateTo}
      onCreateChecklist={context.handleCreateChecklist}
      onUpdateChecklist={context.handleUpdateChecklist}
      onChangeChecklistStatus={context.handleChangeChecklistStatus}
      onDeleteChecklist={context.handleDeleteChecklist}
      onOpenKanbanWithChecklist={(id) => { context.setSelectedChecklistId(id); context.navigateTo('kanban') }}
      onOpenProjectOverview={() => context.navigateTo('checklists')}
      currentUser={context.user}
    />}
    {screen === 'project-members' && <MemberRoleList
      project={context.activeProject}
      projects={context.projects}
      onSelectProject={context.setActiveProject}
      members={context.members}
      roles={context.projectRoles}
      language={context.language}
      onNavigate={context.navigateTo}
      onInviteMember={context.handleInviteMember}
      onUpdateMemberRole={context.handleUpdateMemberRole}
      onRemoveMember={context.handleRemoveMember}
      onLeaveProject={context.handleLeaveProject}
      currentUser={context.user}
    />}
    {screen === 'notifications' && <NotificationList notifications={context.notifications} language={context.language} onNavigate={context.navigateTo} onMarkRead={context.handleMarkNotificationRead} onOpenNotification={context.handleOpenNotification} onMarkAllRead={context.handleMarkAllNotificationsRead} onDeleteNotification={context.handleDeleteNotification} />}
    {screen === 'profile' && <UserProfileForm user={context.user} language={context.language} onNavigate={context.navigateTo} onUpdateProfile={context.handleUpdateProfile} onRequestPasswordChange={context.handleRequestPasswordChange} onChangePassword={context.handleChangePassword} onDeleteAccount={context.handleDeleteAccount} />}
    <CreateTaskModal isOpen={context.isCreateModalOpen} onClose={() => context.setIsCreateModalOpen(false)} onCreateIssue={context.handleCreateIssue} projects={context.projects} checklists={context.checklists} teamMembers={context.teamMembers} currentUser={context.user} language={context.language} defaultStatus={context.modalDefaultStatus} activeProject={context.activeProject} onSelectProject={context.setActiveProject} />
    <CreateProjectModal isOpen={context.isCreateProjectModalOpen} onClose={() => context.setIsCreateProjectModalOpen(false)} onCreateProject={context.handleCreateProject} language={context.language} />
  </AppLayout>
}

export function ProjectflowWorkspace() { return <AppProvider><ProjectflowShell /></AppProvider> }
