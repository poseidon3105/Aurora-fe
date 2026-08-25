import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AppNotification,
  Checklist,
  Issue,
  IssuePriority,
  IssueStatus,
  Language,
  Project,
  ProjectMember,
  ProjectRole,
  ScreenType,
  Tag,
  User,
} from '../shared/types';
import { api } from '../shared/services/api';
import { formatDate } from '../lib/utils';
import { tokenStore } from '../lib/axios';
import { useToast } from '../shared/hooks/useToast';
import { screenToPath } from './navigation';
import {
} from './store';

interface AppContextValue {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
  language: Language;
  toggleLanguage: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  projects: Project[];
  activeProject: Project;
  setActiveProject: (p: Project) => void;
  checklists: Checklist[];
  selectedChecklistId: number | null;
  setSelectedChecklistId: (id: number | null) => void;
  members: ProjectMember[];
  projectRoles: ProjectRole[];
  projectTags: Tag[];
  issues: Issue[];
  activities: Activity[];
  notifications: AppNotification[];
  selectedIssueId: string;
  setSelectedIssueId: (id: string) => void;
  activeIssue: Issue | undefined;
  teamMembers: User[];
  pendingOtpEmail: string;
  setPendingOtpEmail: (email: string) => void;
  otpFlowType: 'register' | 'forgot_password';
  setOtpFlowType: (type: 'register' | 'forgot_password') => void;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  isCreateProjectModalOpen: boolean;
  setIsCreateProjectModalOpen: (open: boolean) => void;
  modalDefaultStatus: IssueStatus;
  setModalDefaultStatus: (status: IssueStatus) => void;
  navigateTo: (screen: ScreenType, issueId?: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  toasts: ReturnType<typeof useToast>['toasts'];
  removeToast: (id: string) => void;
  refreshBackendData: () => Promise<void>;
  handleUpdateIssue: (updated: Issue) => Promise<void>;
  handleUpdateIssueStatus: (issueId: string, newStatus: IssueStatus) => Promise<void>;
  handleCreateIssue: (newIssueData: Partial<Issue>) => Promise<void>;
  handleQuickCreateTask: (title: string, status: IssueStatus) => void;
  handleDeleteTask: (taskId: number) => Promise<void>;
  handleCreateProject: (data: {
    name: string;
    description?: string;
    startDate?: string;
    endDate?: string;
  }) => Promise<void>;
  handleUpdateProject: (projectId: number, data: { name: string; description?: string; endDate?: string; status?: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED' }) => Promise<boolean>;
  handleArchiveProject: (projectId: number) => Promise<void>;
  handleCompleteProject: (projectId: number) => Promise<void>;
  handleDeleteProject: (projectId: number) => Promise<void>;
  handleCreateChecklist: (data: {
    title: string;
    description?: string;
    dueDate?: string;
  }) => Promise<void>;
  handleUpdateChecklist: (
    checklistId: number,
    data: { title?: string; description?: string; dueDate?: string }
  ) => Promise<void>;
  handleChangeChecklistStatus: (
    checklistId: number,
    status: 'OPEN' | 'IN_PROGRESS' | 'DONE'
  ) => Promise<void>;
  handleDeleteChecklist: (checklistId: number) => Promise<void>;
  handleInviteMember: (email: string, roleId: number) => Promise<boolean>;
  handleUpdateMemberRole: (memberId: number, roleId: number) => Promise<boolean>;
  handleRemoveMember: (memberId: number) => Promise<boolean>;
  handleLeaveProject: () => Promise<void>;
  handleMarkNotificationRead: (id: number) => Promise<void>;
  handleOpenNotification: (notification: AppNotification) => Promise<void>;
  handleMarkAllNotificationsRead: () => Promise<void>;
  handleDeleteNotification: (id: number) => Promise<void>;
  handleUpdateProfile: (data: { fullName?: string; avatar?: File }) => Promise<void>;
  handleRequestPasswordChange: () => Promise<void>;
  handleChangePassword: (otp: string, newPass: string) => Promise<void>;
  handleDeleteAccount: () => Promise<void>;
  handleLogout: () => Promise<void>;
  handleLoginSuccess: (email: string) => Promise<void>;
  handleCreateTag: (name: string, color: string) => Promise<void>;
  handleAssignTag: (taskId: number, tagId: number) => Promise<void>;
  handleRemoveTag: (taskId: number, tagId: number) => Promise<void>;
  handleUploadAttachment: (taskId: number, file: File) => Promise<void>;
  handleDeleteAttachment: (attachmentId: number) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STATUS_MAP: Record<IssueStatus, number> = {
  todo: 1,
  'in-progress': 2,
  review: 3,
  done: 4,
};

function mapApiStatus(statusName?: string): IssueStatus {
  const name = statusName?.toUpperCase() || 'TODO';
  if (name === 'DONE') return 'done';
  if (name === 'REVIEW') return 'review';
  if (name === 'IN_PROGRESS') return 'in-progress';
  return 'todo';
}

function mapProjectStatus(status?: string): Project['status'] {
  if (status === 'COMPLETED') return 'completed';
  if (status === 'ARCHIVED') return 'archived';
  return 'active';
}

function activityTargetName(activity: any, fallback?: string): string | undefined {
  return activity.targetName || fallback;
}

function localizeApiError(error: any, isVi: boolean, fallback: string): string {
  const rawMessage = error?.response?.data?.message;
  const message = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;
  const httpStatus = error?.response?.status;
  if (!message) {
    if (httpStatus === 401) return isVi ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' : 'Your session has expired. Please sign in again.';
    if (httpStatus === 403) return isVi ? 'Bạn không có quyền thực hiện thao tác này trong dự án.' : 'You do not have permission to perform this action in this project.';
    if (httpStatus === 404) return isVi ? 'Dự án, checklist hoặc công việc này không còn tồn tại.' : 'This project, checklist, or task no longer exists.';
    return fallback;
  }  if (!isVi) return String(message);

  const value = String(message);
  if (/Only a project manager, super admin, or admin can update this project/i.test(value)) return 'Không thể chỉnh sửa dự án: chỉ Quản lý dự án, Quản trị viên hoặc Siêu quản trị viên có quyền này.';
  if (/Only a project manager, super admin, or admin can delete this project/i.test(value)) return 'Không thể xóa dự án: chỉ Quản lý dự án, Quản trị viên hoặc Siêu quản trị viên có quyền này.';
  if (/Only a project manager can archive this project/i.test(value)) return 'Không thể lưu trữ dự án: chỉ Quản lý dự án có quyền này.';
  if (/Only a project manager can complete this project/i.test(value)) return 'Không thể hoàn thành dự án: chỉ Quản lý dự án có quyền này.';
  if (/Only active projects can be completed/i.test(value)) return 'Không thể hoàn thành: dự án phải đang ở trạng thái Đang hoạt động.';
  if (/All project checklists must be completed before completing the project/i.test(value)) return 'Không thể hoàn thành dự án: vẫn còn checklist chưa hoàn thành.';
  if (/All project tasks must be completed before completing the project/i.test(value)) return 'Không thể hoàn thành dự án: vẫn còn công việc chưa hoàn thành.';
  if (/Only an active project manager or the active checklist creator can delete this checklist/i.test(value)) return 'Không thể xóa checklist: chỉ Quản lý dự án hoặc người tạo checklist còn là thành viên dự án mới có quyền xóa.';
  if (/Cannot delete checklist with incomplete tasks/i.test(value)) return 'Không thể xóa checklist: vẫn còn công việc chưa hoàn thành.';
  if (/Only a project manager or the assigned user can delete this task/i.test(value)) return 'Không thể xóa công việc: chỉ Quản lý dự án hoặc người được giao công việc mới có quyền xóa.';
  if (/Only a project manager or the task assignee can update this task/i.test(value)) return 'Không thể chỉnh sửa công việc: chỉ Quản lý dự án hoặc người được giao công việc mới có quyền này.';
  if (/Only a project manager can invite members/i.test(value)) return 'Không thể gửi lời mời: chỉ Quản lý dự án mới có quyền mời thành viên.';
  if (/An active invitation has already been sent to this email address/i.test(value)) return 'Email này đã có lời mời còn hiệu lực trong dự án.';
  if (/User is already a member of this project/i.test(value)) return 'Người dùng này đã là thành viên của dự án.';
  if (/Cannot invite the project owner/i.test(value)) return 'Không thể mời chủ sở hữu của chính dự án này.';
  if (/Invitation not found or has expired/i.test(value)) return 'Lời mời không tồn tại hoặc đã hết hạn.';
  if (/This invitation was sent to a different email address/i.test(value)) return 'Lời mời này chỉ có thể được chấp nhận bằng đúng email nhận lời mời.';
  if (/Project is not active/i.test(value)) return 'Không thể gửi hoặc nhận lời mời vì dự án không còn ở trạng thái hoạt động.';
  if (/You are not a member of this project/i.test(value)) return 'Bạn không thể thực hiện thao tác vì không còn là thành viên của dự án này.';
  if (/Cannot modify a deleted project|Project has been deleted/i.test(value)) return 'Không thể thực hiện thao tác vì dự án đã bị xóa.';
  if (/Checklist has been deleted/i.test(value)) return 'Không thể thực hiện thao tác vì checklist đã bị xóa.';
  if (/Cannot update a deleted task|Cannot change the status of a deleted task/i.test(value)) return 'Không thể thực hiện thao tác vì công việc đã bị xóa.';
  if (/Project must be ACTIVE to (modify checklists|create tasks|access tasks|change task status)/i.test(value)) return 'Không thể thực hiện thao tác vì dự án không ở trạng thái Đang hoạt động.';
  if (/Project must be ACTIVE to create checklists/i.test(value)) return 'Không thể tạo checklist vì dự án không ở trạng thái Đang hoạt động.';
  if (/All tasks must be DONE before completing a checklist/i.test(value)) return 'Không thể hoàn thành checklist: tất cả công việc phải ở trạng thái Hoàn thành.';
  if (/A checklist must contain at least one DONE task before completion/i.test(value)) return 'Không thể hoàn thành checklist: checklist phải có ít nhất một công việc đã hoàn thành.';
  if (/Task due date must be on or before the checklist due date/i.test(value)) return 'Hạn công việc không được muộn hơn hạn checklist.';
  if (/Task due date must be on or before the project deadline/i.test(value)) return 'Hạn công việc không được vượt quá hạn dự án.';
  if (/Due date must be before the project end date/i.test(value)) return 'Hạn checklist phải trước hạn kết thúc dự án.';
  if (/Only active projects can be archived/i.test(value)) return 'Không thể lưu trữ: dự án phải đang ở trạng thái Đang hoạt động.';
  if (/Cannot delete project with incomplete checklists/i.test(value)) return 'Không thể xóa dự án: vẫn còn checklist chưa hoàn thành.';
  if (/Cannot delete project with incomplete tasks/i.test(value)) return 'Không thể xóa dự án: vẫn còn công việc chưa hoàn thành.';
  if (/Only TODO tasks can be deleted/i.test(value)) return 'Không thể xóa công việc: chỉ công việc ở trạng thái Cần làm mới được xóa.';
  if (/Cannot delete task with comments or attachments/i.test(value)) return 'Không thể xóa công việc: hãy xóa toàn bộ bình luận và tệp đính kèm trước.';
  return fallback;
}
const ACTIVE_PROJECT_STORAGE_KEY = 'aurora.active-project-id';
const SELECTED_CHECKLIST_STORAGE_PREFIX = 'aurora.selected-checklist:';

const emptyProject: Project = {
  id: 'empty-project',
  name: '',
  code: '',
  status: 'active',
  progress: 0,
  updatedAt: '',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const { toasts, showToast, removeToast } = useToast();

  const [language, setLanguage] = useState<Language>('vi');
  const [user, setUser] = useState<User>({ name: '', email: '' });
  const [searchQuery, setSearchQuery] = useState('');

  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project>(emptyProject);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [selectedChecklistId, setSelectedChecklistId] = useState<number | null>(null);
  const lastProjectIdRef = useRef<number | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [projectRoles, setProjectRoles] = useState<ProjectRole[]>([]);
  const [projectTags, setProjectTags] = useState<Tag[]>([]);

  const [issues, setIssues] = useState<Issue[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [selectedIssueId, setSelectedIssueId] = useState<string>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<IssueStatus>('todo');
  const [pendingOtpEmail, setPendingOtpEmail] = useState('');
  const [otpFlowType, setOtpFlowType] = useState<'register' | 'forgot_password'>('register');

  useEffect(() => {
    if (activeProject.numericId) window.localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, String(activeProject.numericId));
  }, [activeProject.numericId]);

  // Preserve the exact project/checklist context across a browser refresh.
  useEffect(() => {
    const projectId = activeProject.numericId;
    if (!projectId || lastProjectIdRef.current === projectId) return;
    lastProjectIdRef.current = projectId;
    setSelectedChecklistId(null);
  }, [activeProject.numericId]);

  useEffect(() => {
    const projectId = activeProject.numericId;
    if (!projectId || !selectedChecklistId) return;
    if (!checklists.some((checklist) => Number(checklist.id) === selectedChecklistId)) return;
    window.localStorage.setItem(`${SELECTED_CHECKLIST_STORAGE_PREFIX}${projectId}`, String(selectedChecklistId));
  }, [activeProject.numericId, selectedChecklistId, checklists]);
  const isVi = language === 'vi';

  const navigateTo = useCallback(
    (screen: ScreenType, issueId?: string) => {
      navigate(screenToPath(screen, issueId));
    },
    [navigate]
  );

  const toggleLanguage = useCallback(() => {
    setLanguage((l) => (l === 'vi' ? 'en' : 'vi'));
  }, []);

  const refreshBackendData = useCallback(async () => {
    if (!tokenStore.hasSession()) return;
    try {
      const prof = await api.profile();
      if (prof) {
        setUser({
          id: prof.id,
          name: prof.fullName,
          email: prof.email,
          avatar: prof.avatarUrl,
        });
      }

      const apiProjects = await api.projects();
      if (Array.isArray(apiProjects)) {
        const mapped: Project[] = apiProjects.map((p: any) => ({
          id: p.id,
          numericId: p.id,
          name: p.name,
          code: p.name.slice(0, 3).toUpperCase(),
          description: p.description,
          lead: { name: p.owner?.fullName || '', email: p.owner?.email || '' },
          status: mapProjectStatus(p.status),
          progress: p.status === 'COMPLETED' ? 100 : 0,
          updatedAt: p.updatedAt ? formatDate(p.updatedAt) : isVi ? 'Hôm nay' : 'Today',
          startDate: p.startDate,
          endDate: p.endDate,
          membersCount: p._count?.members,
          checklistsCount: p._count?.checklists,
          bgColor: '#0052cc',
        }));
        const projectsWithProgress = await Promise.all(mapped.map(async (project) => {
          const projectId = Number(project.numericId || project.id);
          if (!projectId || project.status === 'completed') return project;
          const summaryResponse = await api.projectTaskSummary(projectId).catch(() => null);
          const summary = summaryResponse?.data || summaryResponse;
          const totalTasks = Number(summary?.totalTasks || 0);
          const completedTasks = Number(summary?.done || summary?.DONE || 0);
          return { ...project, progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0 };
        }));
        setProjects(projectsWithProgress);
        const savedProjectId = Number(window.localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY));
        setActiveProject((prev) =>
          projectsWithProgress.find((project) => project.numericId === prev.numericId)
          || projectsWithProgress.find((project) => project.numericId === savedProjectId)
          || projectsWithProgress[0]
          || emptyProject
        );
        if (mapped.length === 0) {
          setChecklists([]);
          setMembers([]);
          setProjectTags([]);
          setIssues([]);
        }
      }

      const roles = await api.projectRoles();
      if (Array.isArray(roles)) setProjectRoles(roles);

      const notifs = await api.notifications();
      const notifList = Array.isArray(notifs) ? notifs : notifs?.data;
      if (Array.isArray(notifList)) {
        setNotifications(
          notifList.map((n: any) => ({
            id: n.id,
            title: n.title || (isVi ? 'Thông báo' : 'Notification'),
            content: n.content || '',
            isRead: n.isRead,
            targetType: n.targetType,
            targetId: n.targetId,
            targetName: n.targetName || undefined,
            targetProjectId: n.targetProjectId || undefined,
            targetChecklistId: n.targetChecklistId || undefined,
            createdAt: n.createdAt,
          }))
        );
      }

      const personalActivities = await api.myActivities().catch(() => []);
      if (Array.isArray(personalActivities)) {
        setActivities(personalActivities.map((activity: any) => ({
          id: String(activity.id),
          user: activity.user ? {
            id: activity.user.id,
            name: activity.user.fullName || (activity.user.id === prof?.id ? (isVi ? 'Bạn' : 'You') : (isVi ? 'Người tham gia' : 'Project member')),
            email: activity.user.email || '',
            avatar: activity.user.avatarUrl,
          } : { name: isVi ? 'Người tham gia' : 'Project member', email: '' },
          action: activity.action || '',
          target: activityTargetName(activity),
          targetId: activity.entityId ? String(activity.entityId) : undefined,
          time: activity.createdAt || '',
        })));
      }
    } catch {
      // offline-first fallback
    }
  }, [isVi]);

  // Keep notifications live without requiring the user to reload the page.
  useEffect(() => {
    if (!tokenStore.hasSession()) return;
    let cancelled = false;
    const refreshNotifications = async () => {
      try {
        const response = await api.notifications();
        const items = Array.isArray(response) ? response : response?.data;
        if (cancelled || !Array.isArray(items)) return;
        setNotifications(items.map((n: any) => ({
          id: n.id,
          title: n.title || (isVi ? 'Thông báo' : 'Notification'),
          content: n.content || '',
          isRead: n.isRead,
          targetType: n.targetType,
          targetId: n.targetId,
          targetName: n.targetName || undefined,
          targetProjectId: n.targetProjectId || undefined,
          targetChecklistId: n.targetChecklistId || undefined,
          createdAt: n.createdAt,
        })));
      } catch {
        // A transient notification request must not interrupt the current page.
      }
    };
    const intervalId = window.setInterval(refreshNotifications, 5000);
    const onFocus = () => { void refreshNotifications(); };
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [isVi]);
useEffect(() => {
    refreshBackendData();
  }, [refreshBackendData]);

  useEffect(() => {
    const projId = activeProject?.numericId;
    if (!projId || !tokenStore.hasSession()) return;
    // Preserve the narrowed value for the async loader.
    const projectId = projId;
    const selectedProject = activeProject;

    async function loadProjectDetails() {
      setChecklists([]);
      setMembers([]);
      setProjectTags([]);

      try {
        const projectRes = await api.projectDetail(projectId);
        const projectData = projectRes?.data || projectRes;
        if (projectData?.id) {
          const projectFromApi: Project = {
            ...selectedProject,
            id: projectData.id,
            numericId: projectData.id,
            name: projectData.name,
            code: projectData.name.slice(0, 3).toUpperCase(),
            description: projectData.description,
            lead: projectData.owner
              ? {
                  id: projectData.owner.id,
                  name: projectData.owner.fullName,
                  email: projectData.owner.email,
                  avatar: projectData.owner.avatarUrl,
                }
              : selectedProject.lead,
            status: mapProjectStatus(projectData.status),
            progress: projectData.status === 'COMPLETED' ? 100 : 0,
            updatedAt: projectData.updatedAt
              ? formatDate(projectData.updatedAt)
              : selectedProject.updatedAt,
            startDate: projectData.startDate,
            endDate: projectData.endDate,
            membersCount: projectData._count?.members,
            checklistsCount: projectData._count?.checklists,
          };
          setActiveProject((current) =>
            current.numericId === projectFromApi.numericId ? projectFromApi : current
          );
          setProjects((prev) =>
            prev.map((project) =>
              project.numericId === projectId ? projectFromApi : project
            )
          );
        }

        const summaryRes = await api.projectTaskSummary(projectId).catch(() => null);
        const summary = summaryRes?.data || summaryRes;
        const totalTasks = Number(summary?.totalTasks || 0);
        const completedTasks = Number(summary?.done || summary?.DONE || 0);
        if (projectData?.id) {
          const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
          setActiveProject((current) =>
            current.numericId === projectId ? { ...current, progress } : current
          );
          setProjects((prev) =>
            prev.map((project) =>
              project.numericId === projectId ? { ...project, progress } : project
            )
          );
        }

        let loadedTasks: Issue[] = [];
        const checkListRes = await api.checklists(projectId).catch(() => []);
        if (Array.isArray(checkListRes)) {
          const persistedChecklistId = Number(window.localStorage.getItem(`${SELECTED_CHECKLIST_STORAGE_PREFIX}${projectId}`));
          setSelectedChecklistId(checkListRes.some((checklist: any) => Number(checklist.id) === persistedChecklistId) ? persistedChecklistId : null);
          setChecklists(
            checkListRes.map((c: any) => ({
              id: c.id,
              projectId: c.projectId,
              title: c.title,
              description: c.description,
              dueDate: c.dueDate,
              status: c.status,
              totalTasks: c._count?.items || c.items?.length || 0,
              completedTasks: 0,
            }))
          );

          const allTasks: Issue[] = [];
          for (const c of checkListRes) {
            const tasksRes = await api.tasks(c.id).catch(() => []);
            if (Array.isArray(tasksRes)) {
              for (const t of tasksRes) {
                allTasks.push({
                  id: `${projectData?.name?.slice(0, 3).toUpperCase() || selectedProject.code || 'TASK'}-${t.id}`,
                  numericId: t.id,
                  checklistId: t.checklistId,
                  title: t.title,
                  description: t.description || '',
                  status: mapApiStatus(t.status?.name),
                  statusId: t.statusId,
                  priority: String(t.priority || 'MEDIUM').toLowerCase() as IssuePriority,
                  type: 'task',
                  assignee: t.assignee
                    ? {
                        id: t.assignee.id,
                        name: t.assignee.fullName,
                        email: t.assignee.email,
                        avatar: t.assignee.avatarUrl,
                      }
                    : undefined,
                  reporter: undefined,
                  labels: t.tags?.map((x: Tag) => x.name) || [],
                  tags: t.tags?.map((x: Tag) => ({ id: x.id, name: x.name, color: x.color })) || [],
                  dueDate: t.dueDate,
                  createdAt: isVi ? 'Hôm nay' : 'Today',
                  updatedAt: isVi ? 'Vừa xong' : 'Just now',
                  project: projectData?.name || selectedProject.name,
                  projectId,
                  comments: [],
                });
              }
            }
          }
          loadedTasks = allTasks;
          setIssues((previous) => allTasks.map((task) => ({ ...task, priority: previous.find((issue) => issue.numericId === task.numericId)?.priority || task.priority })));
          setChecklists((previous) => previous.map((checklist) => {
            const tasks = allTasks.filter((task) => task.checklistId === checklist.id);
            return { ...checklist, totalTasks: tasks.length, completedTasks: tasks.filter((task) => task.status === 'done').length };
          }));
        }

        const membersRes = await api.members(projectId).catch(() => []);
        if (Array.isArray(membersRes)) {
          setMembers(
            membersRes.map((m: any) => ({
              id: m.id,
              userId: m.userId,
              fullName: m.fullName,
              email: m.email,
              avatarUrl: m.avatarUrl,
              role: m.role,
              roleId: m.roleId,
              isOwner: m.isOwner,
              joinedAt: m.joinedAt,
            }))
          );
        }

        const tagsRes = await api.tags(projectId).catch(() => []);
        if (Array.isArray(tagsRes)) setProjectTags(tagsRes);

        const activitiesRes = await api.projectActivities(projectId).catch(() => []);
        const activityList = Array.isArray(activitiesRes)
          ? activitiesRes
          : activitiesRes?.data || activitiesRes?.items;
        if (Array.isArray(activityList) && activityList.length > 0) {
          setActivities(
            activityList.map((activity: any) => ({
              id: String(activity.id),
              user: activity.user
                ? {
                    id: activity.user.id,
                    name: activity.user.fullName,
                    email: activity.user.email,
                    avatar: activity.user.avatarUrl,
                  }
                : { name: '', email: '' },
              action: activity.action || '',
              target: activityTargetName(
                activity,
                activity.entityType === 'TASK'
                  ? loadedTasks.find((task) => task.numericId === activity.entityId)?.title
                  : activity.entityType === 'CHECKLIST'
                    ? checkListRes.find((checklist: any) => checklist.id === activity.entityId)?.title
                    : activity.entityType === 'PROJECT'
                      ? projectData?.name || selectedProject.name
                      : undefined,
              ),
              targetId: activity.entityId ? String(activity.entityId) : undefined,
              time: activity.createdAt
                ? activity.createdAt
                : '',
              project: projectData?.name || selectedProject.name,
            }))
          );
        }
      } catch {
        setChecklists([]);
        setMembers([]);
        setProjectTags([]);
        setIssues([]);
      }
    }

    loadProjectDetails();
  }, [activeProject?.numericId]);

  const activeIssue = issues.find((i) => i.id === selectedIssueId) || issues[0];
  const teamMembers = useMemo(
    () =>
      members.map((m) => ({
        id: m.userId,
        name: m.fullName,
        email: m.email,
        avatar: m.avatarUrl,
      })),
    [members]
  );

  const handleUpdateIssue = async (updated: Issue) => {
    if (!updated.numericId || !tokenStore.hasSession()) return;
    const current = issues.find((issue) => issue.id === updated.id || issue.numericId === updated.numericId);
    const payload: { title?: string; description?: string; dueDate?: string | null; priority?: string; assigneeId?: number | null } = {};
    if (!current || updated.title !== current.title) payload.title = updated.title;
    if (!current || updated.description !== current.description) payload.description = updated.description;
    if (!current || updated.dueDate !== current.dueDate) payload.dueDate = updated.dueDate || null;
    if (!current || updated.priority !== current.priority) payload.priority = updated.priority?.toUpperCase();
    if (!current || String(updated.assignee?.id || '') !== String(current.assignee?.id || '')) {
      payload.assigneeId = typeof updated.assignee?.id === 'number' ? updated.assignee.id : null;
    }
    if (Object.keys(payload).length === 0) return;

    try {
      const saved = await api.updateTask(updated.numericId, payload);
      setIssues((prev) => prev.map((issue) => issue.id === updated.id ? { ...issue, ...updated, id: issue.id, numericId: issue.numericId, status: issue.status, statusId: issue.statusId, title: saved?.title ?? updated.title, description: saved?.description ?? updated.description, dueDate: saved?.dueDate ?? updated.dueDate, priority: saved?.priority ? String(saved.priority).toLowerCase() as IssuePriority : updated.priority } : issue));
      showToast(isVi ? `Đã cập nhật ${updated.id}` : `Updated ${updated.id}`);
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể cập nhật công việc.' : 'Task could not be updated'), 'error');
    }
  };

  const handleUpdateIssueStatus = async (issueId: string, newStatus: IssueStatus) => {
    const targetIssue = issues.find((i) => i.id === issueId);
    if (!targetIssue?.numericId || !tokenStore.hasSession()) return;
    try {
      const saved = await api.changeTaskStatus(targetIssue.numericId, STATUS_MAP[newStatus]);
      setIssues((prev) => prev.map((i) =>
        i.id === issueId ? { ...i, status: newStatus, statusId: saved?.statusId || STATUS_MAP[newStatus] } : i
      ));
      if (targetIssue.checklistId) {
        const completedDelta = (newStatus === 'done' ? 1 : 0) - (targetIssue.status === 'done' ? 1 : 0);
        if (completedDelta !== 0) {
          setChecklists((previous) => previous.map((checklist) => checklist.id === targetIssue.checklistId ? {
            ...checklist,
            completedTasks: Math.max(0, Math.min(checklist.totalTasks || 0, (checklist.completedTasks || 0) + completedDelta)),
          } : checklist));
        }
      }
      showToast(isVi ? 'Đã cập nhật trạng thái' : 'Status updated');
    } catch {
      showToast(isVi ? 'Không thể cập nhật trạng thái' : 'Status could not be updated', 'error');
    }
  };

  const handleCreateIssue = async (newIssueData: Partial<Issue>) => {
    const targetChecklist = newIssueData.checklistId || checklists[0]?.id;
    if (!targetChecklist || !tokenStore.hasSession() || !activeProject.numericId) return;

    try {
      const created = await api.createTask(targetChecklist, {
        title: newIssueData.title || '',
        description: newIssueData.description || undefined,
        assigneeId: typeof newIssueData.assignee?.id === 'number' ? newIssueData.assignee.id : undefined,
        dueDate: newIssueData.dueDate || undefined,
      });
      if (!created?.id) return;
      const createdStatus = mapApiStatus(created.status?.name);
      const createdIssue: Issue = {
        id: `${activeProject.code || 'TASK'}-${created.id}`,
        numericId: created.id,
        checklistId: created.checklistId || targetChecklist,
        projectId: activeProject.numericId,
        title: created.title,
        description: created.description || '',
        status: createdStatus,
        statusId: created.statusId,
        priority: newIssueData.priority || 'medium',
        type: newIssueData.type || 'task',
        tags: created.tags || [],
        assignee: created.assignee
          ? { id: created.assignee.id, name: created.assignee.fullName, email: created.assignee.email, avatar: created.assignee.avatarUrl }
          : undefined,
        dueDate: created.dueDate,
        createdAt: created.createdAt || '',
        updatedAt: '',
        project: activeProject.name,
        comments: [],
      };
      setIssues((prev) => [createdIssue, ...prev]);
      showToast(isVi ? `Đã tạo công việc ${createdIssue.id}` : `Created ${createdIssue.id}`);
    } catch {
      showToast(isVi ? 'Không thể tạo công việc' : 'Task could not be created', 'error');
    }
  };

  const handleQuickCreateTask = (title: string, status: IssueStatus) => {
    handleCreateIssue({ title, status });
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!tokenStore.hasSession()) return;
    try {
      await api.deleteTask(taskId);
      setIssues((prev) => prev.filter((i) => i.numericId !== taskId));
      showToast(isVi ? 'Đã xóa công việc.' : 'Task deleted.');
      navigateTo('kanban');
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể xóa công việc.' : 'Task could not be deleted.'), 'error');
    }
  };
  const handleCreateProject = async (data: {
    name: string;
    description?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    if (!tokenStore.hasSession()) return;
    try {
      const res = await api.createProject(data);
      if (!res?.id) return;
      const createdProject: Project = {
        id: res.id,
        numericId: res.id,
        name: res.name,
        code: res.name.slice(0, 3).toUpperCase(),
        description: res.description,
        lead: res.owner ? { id: res.owner.id, name: res.owner.fullName, email: res.owner.email } : user,
        status: mapProjectStatus(res.status),
        progress: res.status === 'COMPLETED' ? 100 : 0,
        updatedAt: res.updatedAt || '',
        startDate: res.startDate,
        endDate: res.endDate,
        membersCount: res._count?.members,
        checklistsCount: res._count?.checklists,
        bgColor: '#0052cc',
      };
      setProjects((prev) => [createdProject, ...prev]);
      setActiveProject(createdProject);
      showToast(isVi ? `Đã tạo dự án "${createdProject.name}"!` : `Project "${createdProject.name}" created!`);
    } catch {
      showToast(isVi ? 'Không thể tạo dự án' : 'Project could not be created', 'error');
    }
  };

  const handleUpdateProject = async (projectId: number, data: { name: string; description?: string; endDate?: string; status?: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED' }): Promise<boolean> => {
    if (!tokenStore.hasSession()) return false;
    try {
      const saved = await api.updateProject(projectId, {
        name: data.name.trim(),
        description: data.description?.trim() || undefined,
        endDate: data.endDate || undefined,
        status: data.status,
      });
      const update = (project: Project): Project => project.numericId === projectId ? {
        ...project,
        name: saved?.name ?? data.name.trim(),
        code: (saved?.name ?? data.name.trim()).slice(0, 3).toUpperCase(),
        description: saved?.description ?? data.description,
        endDate: saved?.endDate ?? (data.endDate || undefined),
        status: mapProjectStatus(saved?.status ?? data.status),
        updatedAt: saved?.updatedAt ? formatDate(saved.updatedAt) : project.updatedAt,
      } : project;
      setProjects((previous) => previous.map(update));
      setActiveProject((current) => update(current));
      showToast(isVi ? 'Đã cập nhật dự án.' : 'Project updated.');
      return true;
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể cập nhật dự án.' : 'Project could not be updated.'), 'error');
      return false;
    }
  };
  const handleArchiveProject = async (projectId: number) => {
    if (!tokenStore.hasSession()) return;
    try {
      await api.archiveProject(projectId);
      setProjects((prev) => prev.map((p) => p.numericId === projectId ? { ...p, status: 'archived' } : p));
      setActiveProject((current) => current.numericId === projectId ? { ...current, status: 'archived' } : current);
      showToast(isVi ? 'Đã lưu trữ dự án.' : 'Project archived.');
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể lưu trữ dự án.' : 'Project could not be archived.'), 'error');
    }
  };

  const handleCompleteProject = async (projectId: number) => {
    if (!tokenStore.hasSession()) return;
    try {
      await api.completeProject(projectId);
      setProjects((prev) => prev.map((p) => p.numericId === projectId ? { ...p, status: 'completed', progress: 100 } : p));
      setActiveProject((current) => current.numericId === projectId ? { ...current, status: 'completed', progress: 100 } : current);
      showToast(isVi ? 'Đã đánh dấu hoàn thành dự án.' : 'Project marked as completed.');
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể hoàn thành dự án.' : 'Project could not be completed.'), 'error');
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (!tokenStore.hasSession()) return;
    try {
      await api.deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.numericId !== projectId));
      showToast(isVi ? 'Đã xóa dự án.' : 'Project deleted.');
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể xóa dự án.' : 'Project could not be deleted.'), 'error');
    }
  };
  const handleCreateChecklist = async (data: {
    title: string;
    description?: string;
    dueDate?: string;
  }) => {
    if (!activeProject.numericId || !tokenStore.hasSession()) return;
    try {
      const created = await api.createChecklist(activeProject.numericId, data);
      if (!created?.id) return;
      setChecklists((prev) => [...prev, {
        id: created.id,
        projectId: created.projectId,
        title: created.title,
        description: created.description,
        dueDate: created.dueDate,
        status: created.status,
        totalTasks: created._count?.items || 0,
        completedTasks: 0,
      }]);
      showToast(isVi ? `Đã tạo checklist "${created.title}"` : `Created checklist "${created.title}"`);
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể tạo checklist.' : 'Checklist could not be created.'), 'error');
    }
  };

  const handleUpdateChecklist = async (
    checklistId: number,
    data: { title?: string; description?: string; dueDate?: string }
  ) => {
    if (!tokenStore.hasSession()) return;
    try {
      const updated = await api.updateChecklist(checklistId, data);
      setChecklists((prev) => prev.map((checklist) => checklist.id === checklistId ? {
        ...checklist,
        title: updated.title ?? checklist.title,
        description: updated.description ?? checklist.description,
        dueDate: updated.dueDate ?? checklist.dueDate,
      } : checklist));
      showToast(isVi ? 'Đã cập nhật checklist' : 'Checklist updated');
    } catch (error: any) {
      const message = error?.response?.data?.message;
      showToast(typeof message === 'string' ? message : (isVi ? 'Không thể cập nhật checklist' : 'Checklist could not be updated'), 'error');
    }
  };

  const handleChangeChecklistStatus = async (
    checklistId: number,
    status: 'OPEN' | 'IN_PROGRESS' | 'DONE'
  ) => {
    if (!tokenStore.hasSession()) return;
    try {
      await api.changeChecklistStatus(checklistId, status);
      setChecklists((prev) => prev.map((c) => (c.id === checklistId ? { ...c, status } : c)));
      showToast(isVi ? `Đã đổi trạng thái checklist sang ${status}` : `Checklist status changed to ${status}`);
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể cập nhật trạng thái danh sách.' : 'A checklist status could not be updated.'), 'error');
    }
  };

  const handleDeleteChecklist = async (checklistId: number) => {
    if (!tokenStore.hasSession()) return;
    try {
      await api.deleteChecklist(checklistId);
      setChecklists((prev) => prev.filter((checklist) => checklist.id !== checklistId));
      showToast(isVi ? 'Đã xóa checklist.' : 'Checklist deleted.');
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể xóa checklist.' : 'Checklist could not be deleted.'), 'error');
    }
  };
  const handleInviteMember = async (email: string, roleId: number): Promise<boolean> => {
    if (!activeProject.numericId || !tokenStore.hasSession()) return false;
    try {
      await api.inviteMember(activeProject.numericId, { email, roleId });
      showToast(isVi ? `Đã gửi lời mời tới ${email}` : `Invitation sent to ${email}`);
      return true;
    } catch (error: any) {
      showToast(localizeApiError(error, isVi, isVi ? 'Không thể gửi lời mời.' : 'Invitation could not be sent.'), 'error');
      return false;
    }
  };

  const handleUpdateMemberRole = async (memberId: number, roleId: number): Promise<boolean> => {
    if (!activeProject.numericId || !tokenStore.hasSession()) return false;
    const role = projectRoles.find((item) => item.id === roleId);
    try {
      await api.updateMemberRole(activeProject.numericId, memberId, roleId);
      setMembers((prev) => prev.map((member) => member.id === memberId ? { ...member, roleId, role: role?.name || member.role } : member));
      showToast(isVi ? 'Đã cập nhật vai trò thành viên' : 'Member role updated');
      return true;
    } catch (error: any) {
      const message = error?.response?.data?.message;
      showToast(typeof message === 'string' ? message : (isVi ? 'Không thể cập nhật vai trò' : 'Unable to update member role'), 'error');
      return false;
    }
  };

  const handleRemoveMember = async (memberId: number): Promise<boolean> => {
    if (!activeProject.numericId || !tokenStore.hasSession()) return false;
    try {
      await api.removeMember(activeProject.numericId, memberId);
      setMembers((prev) => prev.filter((member) => member.id !== memberId));
      showToast(isVi ? 'Đã xóa thành viên khỏi dự án' : 'Member removed');
      return true;
    } catch (error: any) {
      const message = error?.response?.data?.message;
      showToast(typeof message === 'string' ? message : (isVi ? 'Không thể xóa thành viên' : 'Unable to remove member'), 'error');
      return false;
    }
  };

  const handleLeaveProject = async () => {
    showToast(isVi ? 'Bạn đã rời khỏi dự án' : 'You have left the project');
    if (activeProject.numericId && tokenStore.hasSession()) {
      try {
        await api.leaveProject(activeProject.numericId);
      } catch {
        /* fallback */
      }
    }
    navigateTo('dashboard');
  };

  const handleMarkNotificationRead = async (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    if (tokenStore.hasSession()) {
      try {
        await api.markNotificationRead(id);
      } catch {
        /* fallback */
      }
    }
  };

  const handleOpenNotification = async (notification: AppNotification) => {
    await handleMarkNotificationRead(notification.id);
    const targetType = notification.targetType?.toUpperCase();
    const targetProject = projects.find((project) => project.numericId === notification.targetProjectId || project.numericId === notification.targetId && targetType === 'PROJECT');
    if (targetProject) setActiveProject(targetProject);

    const legacyTaskTitle = notification.targetName || notification.content.match(/task\s+"([^"]+)"/i)?.[1];
    const legacyIssue = legacyTaskTitle ? issues.find((issue) => issue.title.trim().toLocaleLowerCase() === legacyTaskTitle.trim().toLocaleLowerCase()) : undefined;
    if (!notification.targetId && legacyIssue && notification.title?.toLocaleLowerCase() === 'new comment') {
      setSelectedIssueId(legacyIssue.id);
      navigateTo('issue-detail', legacyIssue.id);
      return;
    }
    if (targetType === 'TASK' && notification.targetId) {
      const loadedIssue = issues.find((issue) => issue.numericId === notification.targetId);
      if (loadedIssue) {
        setSelectedIssueId(loadedIssue.id);
        navigateTo('issue-detail', loadedIssue.id);
        return;
      }
      try {
        const response = await api.taskDetail(notification.targetId);
        const task = response?.data || response;
        const issueId = `TASK-${task.id}`;
        const loaded: Issue = {
          id: issueId, numericId: task.id, checklistId: task.checklistId || notification.targetChecklistId,
          projectId: task.checklist?.projectId || notification.targetProjectId, title: task.title || notification.targetName || `Task ${task.id}`,
          description: task.description || '', status: mapApiStatus(task.status?.name || task.statusName), statusId: task.statusId,
          priority: String(task.priority || 'MEDIUM').toLowerCase() as IssuePriority, type: 'task',
          assignee: task.assignee ? { id: task.assignee.id, name: task.assignee.fullName, email: task.assignee.email, avatar: task.assignee.avatarUrl } : undefined,
          createdAt: task.createdAt || '', updatedAt: task.updatedAt || '', project: targetProject?.name, comments: [], attachments: [],
        };
        setIssues((previous) => [...previous.filter((issue) => issue.numericId !== task.id), loaded]);
        setSelectedIssueId(issueId);
        navigateTo('issue-detail', issueId);
      } catch {
        showToast(isVi ? 'Không thể mở công việc từ thông báo.' : 'Unable to open the task from this notification.', 'error');
      }
      return;
    }

    if (targetType === 'CHECKLIST') {
      if (notification.targetId) setSelectedChecklistId(notification.targetId);
      navigateTo('kanban');
      return;
    }
    if (targetType === 'PROJECT') {
      navigateTo('checklists');
      return;
    }

    showToast(
      isVi
        ? 'Thông báo này không còn liên kết đến công việc, checklist hoặc dự án để mở.'
        : 'This notification is no longer linked to a task, checklist, or project to open.',
      'error',
    );
  };
  const handleMarkAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast(isVi ? 'Đã đánh dấu tất cả là đã đọc' : 'Marked all as read');
    if (tokenStore.hasSession()) {
      try {
        await api.markAllNotificationsRead();
      } catch {
        /* fallback */
      }
    }
  };

  const handleDeleteNotification = async (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (tokenStore.hasSession()) {
      try {
        await api.deleteNotification(id);
      } catch {
        /* fallback */
      }
    }
  };

  const handleUpdateProfile = async (data: { fullName?: string; avatar?: File }) => {
    if (!tokenStore.hasSession()) throw new Error(isVi ? 'Phiên đăng nhập đã hết hạn.' : 'Your session has expired.');
    const updated = await api.updateProfile(data);
    setUser((previous) => ({
      ...previous,
      id: updated.id ?? previous.id,
      name: updated.fullName ?? previous.name,
      email: updated.email ?? previous.email,
      avatar: updated.avatarUrl ?? previous.avatar,
    }));
  };

  const handleRequestPasswordChange = async () => {
    if (!tokenStore.hasSession()) throw new Error(isVi ? 'Phiên đăng nhập đã hết hạn.' : 'Your session has expired.');
    await api.requestPasswordChange();
  };

  const handleChangePassword = async (otp: string, newPass: string) => {
    if (!tokenStore.hasSession()) throw new Error(isVi ? 'Phiên đăng nhập đã hết hạn.' : 'Your session has expired.');
    await api.changePassword(otp, newPass);
  };

  const handleDeleteAccount = async () => {
    if (tokenStore.hasSession()) {
      try {
        await api.deleteAccount();
      } catch {
        /* fallback */
      }
    }
    tokenStore.clear();
    navigateTo('sign-in');
    showToast(isVi ? 'Tài khoản đã được xóa' : 'Account deleted');
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      tokenStore.clear();
    }
    navigateTo('sign-in');
    showToast(isVi ? 'Đã đăng xuất tài khoản' : 'Signed out');
  };

  const handleLoginSuccess = async (email: string) => {
    setUser((prev) => ({ ...prev, email }));
    await refreshBackendData();
    navigateTo('dashboard');
    showToast(isVi ? 'Chào mừng bạn trở lại!' : 'Welcome back!');
  };

  const handleCreateTag = async (name: string, color: string) => {
    if (activeProject.numericId && tokenStore.hasSession()) {
      try {
        const tag = await api.createTag(activeProject.numericId, { name, color });
        setProjectTags((prev) => [...prev, tag]);
      } catch {
        showToast(isVi ? 'Không thể tạo nhãn' : 'Tag could not be created', 'error');
      }
    }
  };

  const handleAssignTag = async (taskId: number, tagId: number) => {
    const tag = projectTags.find((t) => t.id === tagId);
    if (tag) {
      setIssues((prev) =>
        prev.map((i) => (i.numericId === taskId ? { ...i, tags: [...(i.tags || []), tag] } : i))
      );
    }
    if (tokenStore.hasSession()) {
      try {
        await api.assignTagToTask(taskId, tagId);
      } catch {
        /* fallback */
      }
    }
  };

  const handleRemoveTag = async (taskId: number, tagId: number) => {
    setIssues((prev) =>
      prev.map((i) =>
        i.numericId === taskId ? { ...i, tags: (i.tags || []).filter((t) => t.id !== tagId) } : i
      )
    );
    if (tokenStore.hasSession()) {
      try {
        await api.removeTagFromTask(taskId, tagId);
      } catch {
        /* fallback */
      }
    }
  };

  const handleUploadAttachment = async (taskId: number, file: File) => {
    if (tokenStore.hasSession()) {
      try {
        await api.uploadAttachment(taskId, file);
        showToast(isVi ? 'Đã tải lên tệp đính kèm' : 'Attachment uploaded');
      } catch {
        /* fallback */
      }
    }
  };

  const handleDeleteAttachment = async (attachmentId: number) => {
    if (tokenStore.hasSession()) {
      try {
        await api.deleteAttachment(attachmentId);
      } catch {
        /* fallback */
      }
    }
  };

  const value: AppContextValue = {
    user,
    setUser,
    language,
    toggleLanguage,
    searchQuery,
    setSearchQuery,
    projects,
    activeProject,
    setActiveProject,
    checklists,
    selectedChecklistId,
    setSelectedChecklistId,
    members,
    projectRoles,
    projectTags,
    issues,
    activities,
    notifications,
    selectedIssueId,
    setSelectedIssueId,
    activeIssue,
    teamMembers,
    pendingOtpEmail,
    setPendingOtpEmail,
    otpFlowType,
    setOtpFlowType,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isCreateProjectModalOpen,
    setIsCreateProjectModalOpen,
    modalDefaultStatus,
    setModalDefaultStatus,
    navigateTo,
    showToast,
    toasts,
    removeToast,
    refreshBackendData,
    handleUpdateIssue,
    handleUpdateIssueStatus,
    handleCreateIssue,
    handleQuickCreateTask,
    handleDeleteTask,
    handleCreateProject,
    handleUpdateProject,
    handleArchiveProject,
    handleCompleteProject,
    handleDeleteProject,
    handleCreateChecklist,
    handleUpdateChecklist,
    handleChangeChecklistStatus,
    handleDeleteChecklist,
    handleInviteMember,
    handleUpdateMemberRole,
    handleRemoveMember,
    handleLeaveProject,
    handleMarkNotificationRead,
    handleOpenNotification,
    handleMarkAllNotificationsRead,
    handleDeleteNotification,
    handleUpdateProfile,
    handleRequestPasswordChange,
    handleChangePassword,
    handleDeleteAccount,
    handleLogout,
    handleLoginSuccess,
    handleCreateTag,
    handleAssignTag,
    handleRemoveTag,
    handleUploadAttachment,
    handleDeleteAttachment,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}


