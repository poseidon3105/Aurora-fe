import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ScreenType, 
  Language, 
  Issue, 
  IssueStatus, 
  User, 
  Project, 
  Activity, 
  Checklist, 
  ProjectMember, 
  ProjectRole, 
  AppNotification, 
  Tag 
} from './types';
import { 
  initialIssues, 
  initialProjects, 
  initialActivities, 
  currentUser as mockCurrentUser, 
  teamMembers as mockTeamMembers 
} from './data/mockData';
import { api, tokenStore, ApiError } from './lib/api';

import { TopNavbar } from './components/TopNavbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { KanbanBoardView } from './components/KanbanBoardView';
import { IssueDetailView } from './components/IssueDetailView';
import { ChecklistsView } from './components/ChecklistsView';
import { ProjectMembersView } from './components/ProjectMembersView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { CreateIssueModal } from './components/CreateIssueModal';
import { CreateProjectModal } from './components/CreateProjectModal';
import { SignInView } from './components/auth/SignInView';
import { SignUpView } from './components/auth/SignUpView';
import { ForgotPasswordView } from './components/auth/ForgotPasswordView';
import { OtpVerificationView } from './components/auth/OtpVerificationView';
import { ResetPasswordView } from './components/auth/ResetPasswordView';
import { AcceptInviteView } from './components/auth/AcceptInviteView';
import { ScreenSwitcher } from './components/ScreenSwitcher';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  // Navigation & Preferences State
  const [currentScreen, setCurrentScreen] = useState<ScreenType>(() => {
    return tokenStore.hasSession() ? 'dashboard' : 'dashboard';
  });
  const [language, setLanguage] = useState<Language>('vi');
  const [user, setUser] = useState<User>(mockCurrentUser);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data State
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('projectflow_projects');
    return saved ? JSON.parse(saved) : initialProjects;
  });
  const [activeProject, setActiveProject] = useState<Project>(projects[0] || initialProjects[0]);
  
  const [checklists, setChecklists] = useState<Checklist[]>([
    { id: 1, projectId: 1, title: 'Sprint #4 - Auth & UI Refinement', status: 'IN_PROGRESS', totalTasks: 4, completedTasks: 1, dueDate: '2026-09-15' },
    { id: 2, projectId: 1, title: 'Sprint #5 - API & Cloud Storage', status: 'OPEN', totalTasks: 3, completedTasks: 0, dueDate: '2026-09-30' },
  ]);
  const [selectedChecklistId, setSelectedChecklistId] = useState<number | null>(null);

  const [members, setMembers] = useState<ProjectMember[]>([
    { id: 1, userId: 1, fullName: 'Alex Chen', email: 'alex.chen@projectflow.io', role: 'PROJECT_MANAGER', roleId: 1, joinedAt: '2026-08-01' },
    { id: 2, userId: 2, fullName: 'Sarah Jenkins', email: 'sarah.j@projectflow.io', role: 'MEMBER', roleId: 2, joinedAt: '2026-08-05' },
    { id: 3, userId: 3, fullName: 'Nguyễn A', email: 'nguyen.a@projectflow.io', role: 'MEMBER', roleId: 2, joinedAt: '2026-08-10' },
  ]);

  const [projectRoles] = useState<ProjectRole[]>([
    { id: 1, name: 'PROJECT_MANAGER', description: 'Can manage project settings, members and tasks' },
    { id: 2, name: 'MEMBER', description: 'Can work on project tasks and checklists' },
  ]);

  const [projectTags, setProjectTags] = useState<Tag[]>([
    { id: 1, name: 'Frontend', color: '#0052cc', projectId: 1 },
    { id: 2, name: 'Backend', color: '#16a34a', projectId: 1 },
    { id: 3, name: 'Security', color: '#ba1a1a', projectId: 1 },
    { id: 4, name: 'UI/UX', color: '#d97706', projectId: 1 },
    { id: 5, name: 'DevOps', color: '#7c3aed', projectId: 1 },
  ]);

  const [issues, setIssues] = useState<Issue[]>(() => {
    const saved = localStorage.getItem('projectflow_issues');
    return saved ? JSON.parse(saved) : initialIssues;
  });

  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [notifications, setNotifications] = useState<AppNotification[]>([
    { id: 1, title: 'Task Phân công', content: 'Sarah Jenkins đã phân công bạn vào task PROJ-123', isRead: false, targetType: 'TASK', targetId: 123, createdAt: new Date().toISOString() },
    { id: 2, title: 'Sprint Hoàn tất', content: 'Sprint #3 đã hoàn thành với 42 story points đạt được.', isRead: true, targetType: 'PROJECT', targetId: 1, createdAt: new Date(Date.now() - 3600000).toISOString() },
  ]);

  // Selected Issue for Detail View
  const [selectedIssueId, setSelectedIssueId] = useState<string>('PROJ-123');

  // Modals State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<IssueStatus>('todo');

  // Auth Flow Temp State
  const [pendingOtpEmail, setPendingOtpEmail] = useState<string>('alex.chen@projectflow.io');
  const [otpFlowType, setOtpFlowType] = useState<'register' | 'forgot_password'>('register');
  
  // Toast Alert Notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('projectflow_issues', JSON.stringify(issues));
  }, [issues]);

  useEffect(() => {
    localStorage.setItem('projectflow_projects', JSON.stringify(projects));
  }, [projects]);

  // Try to load real data from backend on mount or login
  const refreshBackendData = useCallback(async () => {
    if (!tokenStore.hasSession()) return;
    try {
      // 1. Fetch Profile
      const prof = await api.profile();
      if (prof) {
        setUser({
          id: prof.id,
          name: prof.fullName,
          email: prof.email,
          avatar: prof.avatarUrl,
        });
      }

      // 2. Fetch Projects
      const apiProjects = await api.projects();
      if (Array.isArray(apiProjects) && apiProjects.length > 0) {
        const mapped: Project[] = apiProjects.map((p) => ({
          id: p.id,
          numericId: p.id,
          name: p.name,
          code: p.name.slice(0, 3).toUpperCase(),
          description: p.description,
          lead: { name: p.owner?.fullName || 'Owner', email: p.owner?.email || '' },
          status: p.status === 'ACTIVE' ? 'active' : p.status === 'COMPLETED' ? 'completed' : 'at-risk',
          progress: p.status === 'COMPLETED' ? 100 : 65,
          updatedAt: p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : 'Hôm nay',
          startDate: p.startDate,
          endDate: p.endDate,
          membersCount: p._count?.members,
          checklistsCount: p._count?.checklists,
        }));
        setProjects(mapped);
        if (!activeProject || !mapped.find(x => x.id === activeProject.id)) {
          setActiveProject(mapped[0]);
        }
      }

      // 3. Fetch Notifications
      const notifs = await api.notifications();
      if (Array.isArray(notifs)) {
        setNotifications(notifs.map(n => ({
          id: n.id,
          title: n.title || 'Thông báo',
          content: n.content || '',
          isRead: n.isRead,
          targetType: n.targetType,
          targetId: n.targetId,
          createdAt: n.createdAt,
        })));
      }
    } catch (e) {
      // Fallback mode: backend is starting or offline
      console.log('Running in local offline-first mode.');
    }
  }, [activeProject]);

  useEffect(() => {
    refreshBackendData();
  }, []);

  // Fetch project-specific data (checklists, members, tasks, tags) when active project changes
  useEffect(() => {
    if (!activeProject?.numericId || !tokenStore.hasSession()) return;
    const projId = activeProject.numericId;

    async function loadProjectDetails() {
      try {
        // Load Checklists
        const checkListRes = await api.checklists(projId);
        if (Array.isArray(checkListRes)) {
          setChecklists(checkListRes.map(c => ({
            id: c.id,
            projectId: c.projectId,
            title: c.title,
            description: c.description,
            dueDate: c.dueDate,
            status: c.status,
            totalTasks: c._count?.items || (c.items ? c.items.length : 0),
          })));

          // Load tasks for all checklists
          const allTasks: Issue[] = [];
          for (const c of checkListRes) {
            const tasksRes = await api.tasks(c.id);
            if (Array.isArray(tasksRes)) {
              for (const t of tasksRes) {
                const statusName = t.status?.name?.toUpperCase() || 'TODO';
                const mappedStatus: IssueStatus = 
                  statusName === 'DONE' ? 'done' : 
                  statusName === 'REVIEW' ? 'review' : 
                  statusName === 'IN_PROGRESS' ? 'in-progress' : 'todo';

                allTasks.push({
                  id: `${activeProject.code || 'TASK'}-${t.id}`,
                  numericId: t.id,
                  checklistId: t.checklistId,
                  title: t.title,
                  description: t.description || '',
                  status: mappedStatus,
                  statusId: t.statusId,
                  priority: 'medium',
                  type: 'task',
                  assignee: t.assignee ? { id: t.assignee.id, name: t.assignee.fullName, email: t.assignee.email, avatar: t.assignee.avatarUrl } : mockCurrentUser,
                  reporter: mockCurrentUser,
                  labels: t.tags ? t.tags.map(x => x.name) : [],
                  tags: t.tags ? t.tags.map(x => ({ id: x.id, name: x.name, color: x.color })) : [],
                  dueDate: t.dueDate,
                  createdAt: 'Hôm nay',
                  updatedAt: 'Vừa xong',
                  project: activeProject.name,
                  projectId: activeProject.numericId,
                  comments: [],
                });
              }
            }
          }
          if (allTasks.length > 0) {
            setIssues(allTasks);
          }
        }

        // Load Members
        const membersRes = await api.members(projId);
        if (Array.isArray(membersRes)) {
          setMembers(membersRes.map(m => ({
            id: m.id,
            userId: m.userId,
            fullName: m.fullName,
            email: m.email,
            avatarUrl: m.avatarUrl,
            role: m.role,
            roleId: m.roleId,
            joinedAt: m.joinedAt,
          })));
        }

        // Load Tags
        const tagsRes = await api.tags(projId);
        if (Array.isArray(tagsRes)) {
          setProjectTags(tagsRes);
        }
      } catch (err) {
        // Keep in-memory mock data
      }
    }

    loadProjectDetails();
  }, [activeProject]);

  const activeIssue = issues.find((i) => i.id === selectedIssueId) || issues[0];

  // ═══════════════════════════════════════
  //  Task Handlers
  // ═══════════════════════════════════════

  const handleUpdateIssue = async (updated: Issue) => {
    setIssues((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    showToast(language === 'vi' ? `Đã cập nhật ${updated.id}` : `Updated ${updated.id}`);

    if (updated.numericId && tokenStore.hasSession()) {
      try {
        await api.updateTask(updated.numericId, {
          title: updated.title,
          description: updated.description,
          dueDate: updated.dueDate || undefined,
        });
      } catch (e) {
        // Fallback handled
      }
    }
  };

  const handleUpdateIssueStatus = async (issueId: string, newStatus: IssueStatus) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id === issueId) {
          return { ...i, status: newStatus, updatedAt: language === 'vi' ? 'Vừa xong' : 'Just now' };
        }
        return i;
      })
    );

    const targetIssue = issues.find((i) => i.id === issueId);
    if (targetIssue) {
      const statusLabel =
        newStatus === 'done'
          ? (language === 'vi' ? 'hoàn thành' : 'completed')
          : newStatus === 'in-progress'
          ? (language === 'vi' ? 'bắt đầu thực hiện' : 'started')
          : newStatus === 'review'
          ? (language === 'vi' ? 'gửi duyệt (review)' : 'sent for review')
          : (language === 'vi' ? 'chuyển sang To Do' : 'moved to To Do');

      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          user,
          action: statusLabel,
          target: targetIssue.id,
          targetId: targetIssue.id,
          time: language === 'vi' ? 'Vừa xong' : 'Just now',
          project: targetIssue.project || activeProject.name,
        },
        ...prev,
      ]);

      // Sync with backend API
      if (targetIssue.numericId && tokenStore.hasSession()) {
        const statusMap: Record<IssueStatus, number> = {
          todo: 1,
          'in-progress': 2,
          review: 3,
          done: 4,
        };
        try {
          await api.changeTaskStatus(targetIssue.numericId, statusMap[newStatus]);
        } catch (e) {
          // Handled
        }
      }
    }
  };

  const handleCreateIssue = async (newIssueData: Partial<Issue>) => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    const fullIssue: Issue = {
      id: newIssueData.id || `${activeProject.code || 'PROJ'}-${randomNum}`,
      title: newIssueData.title || 'Untitled Task',
      description: newIssueData.description || '',
      status: newIssueData.status || 'todo',
      priority: newIssueData.priority || 'medium',
      type: newIssueData.type || 'task',
      tag: newIssueData.tag || 'General',
      tags: newIssueData.tags || [],
      assignee: newIssueData.assignee || user,
      reporter: user,
      storyPoints: newIssueData.storyPoints || 3,
      labels: newIssueData.labels || [],
      dueDate: newIssueData.dueDate,
      checklistId: newIssueData.checklistId,
      projectId: activeProject.numericId,
      createdAt: language === 'vi' ? 'Vừa xong' : 'Just now',
      updatedAt: language === 'vi' ? 'Vừa xong' : 'Just now',
      project: activeProject.name,
      comments: [],
    };

    setIssues((prev) => [fullIssue, ...prev]);

    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        user,
        action: language === 'vi' ? 'đã tạo công việc mới' : 'created new task',
        target: fullIssue.id,
        targetId: fullIssue.id,
        time: language === 'vi' ? 'Vừa xong' : 'Just now',
        project: fullIssue.project,
      },
      ...prev,
    ]);

    showToast(language === 'vi' ? `Đã tạo công việc ${fullIssue.id} thành công!` : `Created ${fullIssue.id} successfully!`);

    // Backend sync
    const targetChecklist = checklists[0]?.id || 1;
    if (tokenStore.hasSession()) {
      try {
        const created = await api.createTask(targetChecklist, {
          title: fullIssue.title,
          description: fullIssue.description,
          dueDate: fullIssue.dueDate || undefined,
        });
        if (created) {
          fullIssue.numericId = created.id;
        }
      } catch (e) {
        // Fallback handled
      }
    }
  };

  const handleQuickCreateTask = (title: string, status: IssueStatus) => {
    handleCreateIssue({ title, status });
  };

  const handleDeleteTask = async (taskId: number) => {
    setIssues((prev) => prev.filter((i) => i.numericId !== taskId));
    showToast(language === 'vi' ? 'Đã xóa công việc' : 'Task deleted');
    if (tokenStore.hasSession()) {
      try {
        await api.deleteTask(taskId);
      } catch (e) {}
    }
  };

  // ═══════════════════════════════════════
  //  Project Handlers
  // ═══════════════════════════════════════

  const handleCreateProject = async (data: { name: string; description?: string; startDate?: string; endDate?: string }) => {
    const code = data.name.slice(0, 3).toUpperCase();
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      name: data.name,
      code,
      description: data.description,
      lead: user,
      status: 'active',
      progress: 0,
      updatedAt: language === 'vi' ? 'Vừa xong' : 'Just now',
      startDate: data.startDate,
      endDate: data.endDate,
      bgColor: '#0052cc',
    };

    setProjects((prev) => [newProj, ...prev]);
    setActiveProject(newProj);
    showToast(language === 'vi' ? `Đã tạo dự án "${data.name}"!` : `Project "${data.name}" created!`);

    if (tokenStore.hasSession()) {
      try {
        const res = await api.createProject(data);
        if (res) {
          newProj.numericId = res.id;
        }
      } catch (e) {}
    }
  };

  const handleArchiveProject = async (projectId: number) => {
    setProjects((prev) => prev.map(p => p.numericId === projectId ? { ...p, status: 'at-risk' } : p));
    showToast(language === 'vi' ? 'Đã lưu trữ dự án' : 'Project archived');
    if (tokenStore.hasSession()) {
      try {
        await api.archiveProject(projectId);
      } catch (e) {}
    }
  };

  const handleCompleteProject = async (projectId: number) => {
    setProjects((prev) => prev.map(p => p.numericId === projectId ? { ...p, status: 'completed', progress: 100 } : p));
    showToast(language === 'vi' ? 'Đã đánh dấu hoàn thành dự án' : 'Project marked as completed');
    if (tokenStore.hasSession()) {
      try {
        await api.completeProject(projectId);
      } catch (e) {}
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    setProjects((prev) => prev.filter(p => p.numericId !== projectId));
    showToast(language === 'vi' ? 'Đã xóa dự án' : 'Project deleted');
    if (tokenStore.hasSession()) {
      try {
        await api.deleteProject(projectId);
      } catch (e) {}
    }
  };

  // ═══════════════════════════════════════
  //  Checklist Handlers
  // ═══════════════════════════════════════

  const handleCreateChecklist = async (data: { title: string; description?: string; dueDate?: string }) => {
    const newChecklist: Checklist = {
      id: Date.now(),
      projectId: typeof activeProject.id === 'number' ? activeProject.id : 1,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      status: 'OPEN',
      totalTasks: 0,
      completedTasks: 0,
    };
    setChecklists((prev) => [...prev, newChecklist]);
    showToast(language === 'vi' ? `Đã tạo checklist "${data.title}"` : `Created checklist "${data.title}"`);

    if (activeProject.numericId && tokenStore.hasSession()) {
      try {
        await api.createChecklist(activeProject.numericId, data);
      } catch (e) {}
    }
  };

  const handleUpdateChecklist = async (checklistId: number, data: { title?: string; description?: string; dueDate?: string }) => {
    setChecklists((prev) => prev.map(c => c.id === checklistId ? { ...c, ...data } : c));
    showToast(language === 'vi' ? 'Đã cập nhật checklist' : 'Checklist updated');
    if (tokenStore.hasSession()) {
      try {
        await api.updateChecklist(checklistId, data);
      } catch (e) {}
    }
  };

  const handleChangeChecklistStatus = async (checklistId: number, status: 'OPEN' | 'IN_PROGRESS' | 'DONE') => {
    setChecklists((prev) => prev.map(c => c.id === checklistId ? { ...c, status } : c));
    showToast(language === 'vi' ? `Đã đổi trạng thái checklist sang ${status}` : `Checklist status changed to ${status}`);
    if (tokenStore.hasSession()) {
      try {
        await api.changeChecklistStatus(checklistId, status);
      } catch (e) {}
    }
  };

  const handleDeleteChecklist = async (checklistId: number) => {
    setChecklists((prev) => prev.filter(c => c.id !== checklistId));
    showToast(language === 'vi' ? 'Đã xóa checklist' : 'Checklist deleted');
    if (tokenStore.hasSession()) {
      try {
        await api.deleteChecklist(checklistId);
      } catch (e) {}
    }
  };

  // ═══════════════════════════════════════
  //  Member & Role Handlers
  // ═══════════════════════════════════════

  const handleInviteMember = async (email: string, roleId: number) => {
    const roleName = roleId === 1 ? 'PROJECT_MANAGER' : 'MEMBER';
    const newMember: ProjectMember = {
      id: Date.now(),
      userId: Date.now(),
      fullName: email.split('@')[0],
      email,
      role: roleName,
      roleId,
      joinedAt: new Date().toISOString(),
    };
    setMembers((prev) => [...prev, newMember]);
    showToast(language === 'vi' ? `Đã gửi lời mời tới ${email}` : `Invitation sent to ${email}`);

    if (activeProject.numericId && tokenStore.hasSession()) {
      try {
        await api.inviteMember(activeProject.numericId, { email, roleId });
      } catch (e) {}
    }
  };

  const handleUpdateMemberRole = async (memberId: number, roleId: number) => {
    const roleName = roleId === 1 ? 'PROJECT_MANAGER' : 'MEMBER';
    setMembers((prev) => prev.map(m => m.id === memberId ? { ...m, roleId, role: roleName } : m));
    showToast(language === 'vi' ? 'Đã cập nhật vai trò thành viên' : 'Member role updated');

    if (activeProject.numericId && tokenStore.hasSession()) {
      try {
        await api.updateMemberRole(activeProject.numericId, memberId, roleId);
      } catch (e) {}
    }
  };

  const handleRemoveMember = async (memberId: number) => {
    setMembers((prev) => prev.filter(m => m.id !== memberId));
    showToast(language === 'vi' ? 'Đã xóa thành viên khỏi dự án' : 'Member removed');

    if (activeProject.numericId && tokenStore.hasSession()) {
      try {
        await api.removeMember(activeProject.numericId, memberId);
      } catch (e) {}
    }
  };

  const handleLeaveProject = async () => {
    showToast(language === 'vi' ? 'Bạn đã rời khỏi dự án' : 'You have left the project');
    if (activeProject.numericId && tokenStore.hasSession()) {
      try {
        await api.leaveProject(activeProject.numericId);
      } catch (e) {}
    }
    setCurrentScreen('dashboard');
  };

  // ═══════════════════════════════════════
  //  Notifications Handlers
  // ═══════════════════════════════════════

  const handleMarkNotificationRead = async (id: number) => {
    setNotifications((prev) => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    if (tokenStore.hasSession()) {
      try {
        await api.markNotificationRead(id);
      } catch (e) {}
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map(n => ({ ...n, isRead: true })));
    showToast(language === 'vi' ? 'Đã đánh dấu tất cả là đã đọc' : 'Marked all as read');
    if (tokenStore.hasSession()) {
      try {
        await api.markAllNotificationsRead();
      } catch (e) {}
    }
  };

  const handleDeleteNotification = async (id: number) => {
    setNotifications((prev) => prev.filter(n => n.id !== id));
    if (tokenStore.hasSession()) {
      try {
        await api.deleteNotification(id);
      } catch (e) {}
    }
  };

  // ═══════════════════════════════════════
  //  Profile Handlers
  // ═══════════════════════════════════════

  const handleUpdateProfile = async (data: { fullName?: string; avatar?: File }) => {
    if (data.fullName) {
      setUser((prev) => ({ ...prev, name: data.fullName! }));
    }
    if (data.avatar) {
      setUser((prev) => ({ ...prev, avatar: URL.createObjectURL(data.avatar!) }));
    }
    if (tokenStore.hasSession()) {
      await api.updateProfile(data);
    }
  };

  const handleRequestPasswordChange = async () => {
    if (tokenStore.hasSession()) {
      await api.requestPasswordChange();
    }
  };

  const handleChangePassword = async (otp: string, newPass: string) => {
    if (tokenStore.hasSession()) {
      await api.changePassword(otp, newPass);
    }
  };

  const handleDeleteAccount = async () => {
    if (tokenStore.hasSession()) {
      await api.deleteAccount();
    }
    tokenStore.clear();
    setCurrentScreen('sign-in');
    showToast(language === 'vi' ? 'Tài khoản đã được xóa' : 'Account deleted');
  };

  // Check if screen is an auth screen
  const isAuthScreen =
    currentScreen === 'sign-in' ||
    currentScreen === 'sign-up' ||
    currentScreen === 'forgot-password' ||
    currentScreen === 'otp-verification' ||
    currentScreen === 'reset-password' ||
    currentScreen === 'accept-invite';

  return (
    <div className="min-h-screen bg-[#faf9ff] text-[#051a3e] flex flex-col font-sans selection:bg-[#0052cc] selection:text-white">
      {/* Toast notification banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#051a3e] text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-2.5 text-xs font-bold"
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Top Navigation */}
      {!isAuthScreen && (
        <TopNavbar
          user={user}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          language={language}
          onToggleLanguage={() => setLanguage((l) => (l === 'vi' ? 'en' : 'vi'))}
          onNavigate={setCurrentScreen}
          onLogout={() => {
            tokenStore.clear();
            setCurrentScreen('sign-in');
            showToast(language === 'vi' ? 'Đã đăng xuất tài khoản' : 'Signed out');
          }}
          currentScreen={currentScreen}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          activeProject={activeProject}
          projects={projects}
          onSelectProject={(p) => setActiveProject(p)}
        />
      )}

      {/* App Layout: Sidebar + Main Stage */}
      <div className={`flex-1 flex ${!isAuthScreen ? 'pt-16' : ''}`}>
        {/* Sidebar */}
        {!isAuthScreen && (
          <Sidebar
            currentScreen={currentScreen}
            onNavigate={setCurrentScreen}
            onOpenCreateModal={() => {
              setModalDefaultStatus('todo');
              setIsCreateModalOpen(true);
            }}
            language={language}
            activeProject={activeProject}
          />
        )}

        {/* Main Content Area */}
        <main
          className={`flex-1 overflow-x-hidden ${
            !isAuthScreen ? 'md:pl-64 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full' : 'w-full'
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScreen}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {/* 1. Projects Dashboard */}
              {currentScreen === 'dashboard' && (
                <DashboardView
                  projects={projects}
                  activities={activities}
                  language={language}
                  onNavigate={setCurrentScreen}
                  onOpenCreateModal={() => {
                    setModalDefaultStatus('todo');
                    setIsCreateModalOpen(true);
                  }}
                  onOpenCreateProjectModal={() => setIsCreateProjectModalOpen(true)}
                  onSelectProject={(p) => setActiveProject(p)}
                  onArchiveProject={handleArchiveProject}
                  onCompleteProject={handleCompleteProject}
                  onDeleteProject={handleDeleteProject}
                />
              )}

              {/* 2. Kanban Board */}
              {currentScreen === 'kanban' && (
                <KanbanBoardView
                  issues={issues}
                  onSelectIssue={(issue) => {
                    setSelectedIssueId(issue.id);
                    setCurrentScreen('issue-detail');
                  }}
                  onUpdateIssueStatus={handleUpdateIssueStatus}
                  onOpenCreateModal={(status) => {
                    setModalDefaultStatus(status || 'todo');
                    setIsCreateModalOpen(true);
                  }}
                  onQuickCreateTask={handleQuickCreateTask}
                  language={language}
                  onNavigate={setCurrentScreen}
                  currentUser={user}
                  teamMembers={members.map(m => ({ id: m.userId, name: m.fullName, email: m.email, avatar: m.avatarUrl }))}
                  projects={projects}
                  activeProject={activeProject}
                  onSelectProject={(p) => setActiveProject(p)}
                  checklists={checklists}
                  selectedChecklistId={selectedChecklistId}
                  onSelectChecklist={setSelectedChecklistId}
                />
              )}

              {/* 3. Checklists & Milestones View */}
              {currentScreen === 'checklists' && (
                <ChecklistsView
                  project={activeProject}
                  checklists={checklists}
                  language={language}
                  onNavigate={setCurrentScreen}
                  onCreateChecklist={handleCreateChecklist}
                  onUpdateChecklist={handleUpdateChecklist}
                  onChangeChecklistStatus={handleChangeChecklistStatus}
                  onDeleteChecklist={handleDeleteChecklist}
                  onOpenKanbanWithChecklist={(cId) => {
                    setSelectedChecklistId(cId);
                    setCurrentScreen('kanban');
                  }}
                  currentUser={user}
                />
              )}

              {/* 4. Project Members & Roles View */}
              {currentScreen === 'project-members' && (
                <ProjectMembersView
                  project={activeProject}
                  members={members}
                  roles={projectRoles}
                  language={language}
                  onNavigate={setCurrentScreen}
                  onInviteMember={handleInviteMember}
                  onUpdateMemberRole={handleUpdateMemberRole}
                  onRemoveMember={handleRemoveMember}
                  onLeaveProject={handleLeaveProject}
                  currentUser={user}
                />
              )}

              {/* 5. Issue Detail View */}
              {currentScreen === 'issue-detail' && activeIssue && (
                <IssueDetailView
                  issue={activeIssue}
                  onUpdateIssue={handleUpdateIssue}
                  onNavigate={setCurrentScreen}
                  language={language}
                  currentUser={user}
                  teamMembers={members.map(m => ({ id: m.userId, name: m.fullName, email: m.email, avatar: m.avatarUrl }))}
                  projectTags={projectTags}
                  onCreateTag={async (name, color) => {
                    if (activeProject.numericId && tokenStore.hasSession()) {
                      try {
                        const tag = await api.createTag(activeProject.numericId, { name, color });
                        setProjectTags((prev) => [...prev, tag]);
                      } catch (e) {}
                    }
                  }}
                  onAssignTag={async (taskId, tagId) => {
                    const tag = projectTags.find(t => t.id === tagId);
                    if (tag) {
                      setIssues((prev) => prev.map(i => i.numericId === taskId ? { ...i, tags: [...(i.tags || []), tag] } : i));
                    }
                    if (tokenStore.hasSession()) {
                      try {
                        await api.assignTagToTask(taskId, tagId);
                      } catch (e) {}
                    }
                  }}
                  onRemoveTag={async (taskId, tagId) => {
                    setIssues((prev) => prev.map(i => i.numericId === taskId ? { ...i, tags: (i.tags || []).filter(t => t.id !== tagId) } : i));
                    if (tokenStore.hasSession()) {
                      try {
                        await api.removeTagFromTask(taskId, tagId);
                      } catch (e) {}
                    }
                  }}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {/* 6. Notifications View */}
              {currentScreen === 'notifications' && (
                <NotificationsView
                  notifications={notifications}
                  language={language}
                  onNavigate={setCurrentScreen}
                  onMarkRead={handleMarkNotificationRead}
                  onMarkAllRead={handleMarkAllNotificationsRead}
                  onDeleteNotification={handleDeleteNotification}
                />
              )}

              {/* 7. Profile & Account Settings */}
              {currentScreen === 'profile' && (
                <ProfileView
                  user={user}
                  language={language}
                  onNavigate={setCurrentScreen}
                  onUpdateProfile={handleUpdateProfile}
                  onRequestPasswordChange={handleRequestPasswordChange}
                  onChangePassword={handleChangePassword}
                  onDeleteAccount={handleDeleteAccount}
                />
              )}

              {/* 8. Sign In View */}
              {currentScreen === 'sign-in' && (
                <SignInView
                  onNavigate={setCurrentScreen}
                  onLoginSuccess={async (email) => {
                    setUser((prev) => ({ ...prev, email }));
                    setCurrentScreen('dashboard');
                    refreshBackendData();
                    showToast(language === 'vi' ? `Chào mừng bạn trở lại!` : `Welcome back!`);
                  }}
                  language={language}
                />
              )}

              {/* 9. Sign Up View */}
              {currentScreen === 'sign-up' && (
                <SignUpView
                  onNavigate={setCurrentScreen}
                  onSignUpSuccess={(name, email) => {
                    setUser((prev) => ({ ...prev, name, email }));
                    setPendingOtpEmail(email);
                    setOtpFlowType('register');
                    setCurrentScreen('otp-verification');
                    showToast(language === 'vi' ? 'Vui lòng kiểm tra mã xác thực OTP gửi qua email' : 'Please check your email for OTP verification');
                  }}
                  language={language}
                />
              )}

              {/* 10. Forgot Password View */}
              {currentScreen === 'forgot-password' && (
                <ForgotPasswordView
                  onNavigate={setCurrentScreen}
                  onSendCode={(email) => {
                    setPendingOtpEmail(email);
                    setOtpFlowType('forgot_password');
                    setCurrentScreen('otp-verification');
                    showToast(language === 'vi' ? `Đã gửi mã OTP tới ${email}` : `OTP sent to ${email}`);
                  }}
                  language={language}
                />
              )}

              {/* 11. OTP Verification */}
              {currentScreen === 'otp-verification' && (
                <OtpVerificationView
                  email={pendingOtpEmail}
                  onNavigate={setCurrentScreen}
                  onVerifySuccess={() => {
                    if (otpFlowType === 'register') {
                      setCurrentScreen('dashboard');
                      showToast(language === 'vi' ? 'Xác thực tài khoản thành công!' : 'Account verified successfully!');
                    } else {
                      setCurrentScreen('reset-password');
                      showToast(language === 'vi' ? 'Xác thực thành công! Vui lòng đặt mật khẩu mới.' : 'OTP verified! Set new password.');
                    }
                  }}
                  language={language}
                />
              )}

              {/* 12. Reset Password */}
              {currentScreen === 'reset-password' && (
                <ResetPasswordView
                  onNavigate={setCurrentScreen}
                  onResetSuccess={() => {
                    setCurrentScreen('sign-in');
                    showToast(language === 'vi' ? 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập.' : 'Password reset! Please sign in.');
                  }}
                  language={language}
                />
              )}

              {/* 13. Accept Invitation */}
              {currentScreen === 'accept-invite' && (
                <AcceptInviteView
                  onNavigate={setCurrentScreen}
                  onAcceptSuccess={() => {
                    setCurrentScreen('dashboard');
                    refreshBackendData();
                    showToast(language === 'vi' ? 'Đã tham gia dự án thành công!' : 'Joined project successfully!');
                  }}
                  language={language}
                  onAcceptToken={async (token) => {
                    if (tokenStore.hasSession()) {
                      await api.acceptInvitation(token);
                    }
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Create Issue Modal */}
      <CreateIssueModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateIssue={handleCreateIssue}
        projects={projects}
        checklists={checklists}
        teamMembers={members.map(m => ({ id: m.userId, name: m.fullName, email: m.email, avatar: m.avatarUrl }))}
        currentUser={user}
        language={language}
        defaultStatus={modalDefaultStatus}
        activeProject={activeProject}
      />

      {/* Global Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateProjectModalOpen}
        onClose={() => setIsCreateProjectModalOpen(false)}
        onCreateProject={handleCreateProject}
        language={language}
      />

      {/* Quick Screen Switcher Dock */}
      <ScreenSwitcher
        currentScreen={currentScreen}
        onSelectScreen={setCurrentScreen}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'vi' ? 'en' : 'vi'))}
        onOpenCreateModal={() => {
          setModalDefaultStatus('todo');
          setIsCreateModalOpen(true);
        }}
      />
    </div>
  );
}
