import { apiClient, tokenStore } from '../../lib/axios';
import { 
  Checklist, 
  Project, 
  Tag, 
  Attachment, 
  ProjectMember, 
  ProjectRole, 
  AppNotification, 
  Activity 
} from '../types';

export const api = {
  // 1. Auth
  register: async (data: { fullName: string; email: string; password: string }) => {
    const res = await apiClient.post('/auth/register', data);
    return res.data;
  },
  verifyEmail: async (data: { email: string; otp: string }) => {
    const res = await apiClient.post('/auth/verify-email', data);
    const body = res.data?.data || res.data;
    if (body?.accessToken) {
      tokenStore.setTokens(body.accessToken, body.refreshToken || '');
    }
    return body;
  },
  resendOtp: async (data: { email: string }) => {
    const res = await apiClient.post('/auth/resend-otp', data);
    return res.data;
  },
  login: async (data: { email: string; password: string }) => {
    const res = await apiClient.post('/auth/login', data);
    const body = res.data?.data || res.data;
    if (body?.accessToken) {
      tokenStore.setTokens(body.accessToken, body.refreshToken || '');
    }
    return body;
  },
  googleLogin: async (data: { idToken: string }) => {
    const res = await apiClient.post('/auth/google', data);
    const body = res.data?.data || res.data;
    if (body?.accessToken) {
      tokenStore.setTokens(body.accessToken, body.refreshToken || '');
    }
    return body;
  },
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      tokenStore.clear();
    }
  },
  forgotPassword: async (data: { email: string }) => {
    const res = await apiClient.post('/auth/forgot-password', data);
    return res.data;
  },
  verifyResetOtp: async (data: { email: string; otp: string }) => {
    const res = await apiClient.post('/auth/verify-reset-otp', data);
    return res.data;
  },
  resetPassword: async (data: { email: string; newPassword: string }) => {
    const res = await apiClient.post('/auth/reset-password', data);
    return res.data;
  },

  // 2. Profile & Account
  profile: async () => {
    const res = await apiClient.get('/profile');
    return res.data?.data || res.data;
  },
  updateProfile: async (data: { fullName?: string; avatar?: File }) => {
    const formData = new FormData();
    if (data.fullName) formData.append('fullName', data.fullName);
    if (data.avatar) formData.append('avatar', data.avatar);
    const res = await apiClient.patch('/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data?.data || res.data;
  },
  requestPasswordChange: async () => {
    const res = await apiClient.post('/profile/request-password-change');
    return res.data;
  },
  changePassword: async (otp: string, newPassword: string) => {
    const res = await apiClient.post('/profile/change-password', { otp, newPassword });
    return res.data;
  },
  deleteAccount: async () => {
    const res = await apiClient.delete('/profile');
    return res.data;
  },

  // 3. Projects
  projects: async () => {
    const res = await apiClient.get('/projects');
    return res.data?.data || res.data;
  },
  projectDetail: async (projectId: number) => {
    const res = await apiClient.get(`/projects/${projectId}`);
    return res.data?.data || res.data;
  },
  createProject: async (data: { name: string; description?: string; startDate?: string; endDate?: string }) => {
    const res = await apiClient.post('/projects', data);
    return res.data?.data || res.data;
  },
  updateProject: async (projectId: number, data: { name?: string; description?: string; startDate?: string; endDate?: string; status?: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED' }) => {
    const res = await apiClient.put(`/projects/${projectId}`, data);
    return res.data?.data || res.data;
  },
  archiveProject: async (projectId: number) => {
    const res = await apiClient.patch(`/projects/${projectId}/archive`);
    return res.data;
  },
  completeProject: async (projectId: number) => {
    const res = await apiClient.patch(`/projects/${projectId}/complete`);
    return res.data;
  },
  deleteProject: async (projectId: number) => {
    const res = await apiClient.delete(`/projects/${projectId}`);
    return res.data;
  },
  projectTaskSummary: async (projectId: number) => {
    const res = await apiClient.get(`/projects/${projectId}/task-summary`);
    return res.data?.data || res.data;
  },
  projectActivities: async (projectId: number) => {
    const res = await apiClient.get(`/projects/${projectId}/activities`);
    return res.data?.data || res.data;
  },

  // 4. Project Members & Invitations
  members: async (projectId: number) => {
    const res = await apiClient.get(`/projects/${projectId}/members`);
    return res.data?.data || res.data;
  },
  memberDetail: async (projectId: number, memberId: number) => {
    const res = await apiClient.get('/projects/' + projectId + '/members/' + memberId);
    return res.data?.data || res.data;
  },
  inviteMember: async (projectId: number, data: { email: string; roleId: number }) => {
    const res = await apiClient.post(`/projects/${projectId}/invite`, data);
    return res.data;
  },
  acceptInvitation: async (token: string) => {
    const res = await apiClient.post('/projects/invitations/accept', { token });
    return res.data;
  },
  declineInvitation: async (token: string) => {
    const res = await apiClient.post('/projects/invitations/decline', { token });
    return res.data;
  },
  updateMemberRole: async (projectId: number, memberId: number, roleId: number) => {
    const res = await apiClient.patch(`/projects/${projectId}/members/${memberId}/role`, { roleId });
    return res.data;
  },
  removeMember: async (projectId: number, memberId: number) => {
    const res = await apiClient.delete(`/projects/${projectId}/members/${memberId}`);
    return res.data;
  },
  leaveProject: async (projectId: number) => {
    const res = await apiClient.post(`/projects/${projectId}/leave`);
    return res.data;
  },
  projectRoles: async () => {
    const res = await apiClient.get('/project-roles');
    return res.data?.data || res.data;
  },

  // 5. Checklists
  checklists: async (projectId: number) => {
    const res = await apiClient.get(`/projects/${projectId}/checklists`);
    return res.data?.data || res.data;
  },
  checklistDetail: async (checklistId: number) => {
    const res = await apiClient.get(`/checklists/${checklistId}`);
    return res.data?.data || res.data;
  },
  createChecklist: async (projectId: number, data: { title: string; description?: string; dueDate?: string }) => {
    const res = await apiClient.post(`/projects/${projectId}/checklists`, data);
    return res.data?.data || res.data;
  },
  updateChecklist: async (checklistId: number, data: { title?: string; description?: string; dueDate?: string; priority?: string }) => {
    const res = await apiClient.put(`/checklists/${checklistId}`, data);
    return res.data?.data || res.data;
  },
  changeChecklistStatus: async (checklistId: number, status: 'OPEN' | 'IN_PROGRESS' | 'DONE') => {
    const res = await apiClient.patch(`/checklists/${checklistId}/status`, { status });
    return res.data;
  },
  deleteChecklist: async (checklistId: number) => {
    const res = await apiClient.delete(`/checklists/${checklistId}`);
    return res.data;
  },

  // 6. Tasks (Checklist Items)
  tasks: async (checklistId: number) => {
    const res = await apiClient.get(`/checklists/${checklistId}/tasks`);
    return res.data?.data || res.data;
  },
  taskDetail: async (taskId: number) => {
    const res = await apiClient.get(`/tasks/${taskId}`);
    return res.data?.data || res.data;
  },
  createTask: async (checklistId: number, data: { title: string; description?: string; assigneeId?: number; dueDate?: string; priority?: string }) => {
    const res = await apiClient.post(`/checklists/${checklistId}/tasks`, data);
    return res.data?.data || res.data;
  },
  updateTask: async (taskId: number, data: { title?: string; description?: string; dueDate?: string | null; priority?: string; assigneeId?: number | null }) => {
    const res = await apiClient.put(`/tasks/${taskId}`, data);
    return res.data?.data || res.data;
  },
  assignTask: async (taskId: number, assigneeId: number) => {
    const res = await apiClient.patch(`/tasks/${taskId}/assign`, { assigneeId });
    return res.data;
  },
  changeTaskStatus: async (taskId: number, statusId: number) => {
    const res = await apiClient.patch(`/tasks/${taskId}/status`, { statusId });
    return res.data;
  },
  reorderTasks: async (data: { taskId: number; targetChecklistId?: number; newOrderIndex: number }) => {
    const { newOrderIndex, ...rest } = data;
    const res = await apiClient.patch('/tasks/reorder', { ...rest, newPosition: newOrderIndex });
    return res.data;
  },
  deleteTask: async (taskId: number) => {
    const res = await apiClient.delete(`/tasks/${taskId}`);
    return res.data;
  },
  taskActivities: async (taskId: number) => {
    const res = await apiClient.get(`/tasks/${taskId}/activities`);
    return res.data?.data || res.data;
  },

  // 7. Comments
  comments: async (taskId: number) => {
    const res = await apiClient.get(`/tasks/${taskId}/comments`);
    return res.data?.data || res.data;
  },
  createComment: async (taskId: number, content: string) => {
    const res = await apiClient.post(`/tasks/${taskId}/comments`, { content });
    return res.data?.data || res.data;
  },
  updateComment: async (commentId: number, content: string) => {
    const res = await apiClient.put(`/comments/${commentId}`, { content });
    return res.data;
  },
  deleteComment: async (commentId: number) => {
    const res = await apiClient.delete(`/comments/${commentId}`);
    return res.data;
  },

  // 8. Attachments
  attachments: async (taskId: number) => {
    const res = await apiClient.get(`/tasks/${taskId}/attachments`);
    return res.data?.data || res.data;
  },
  uploadAttachment: async (taskId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post(`/tasks/${taskId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data?.data || res.data;
  },
  downloadAttachment: async (attachmentId: number) => {
    const res = await apiClient.get(`/attachments/${attachmentId}/download`);
    return res.data?.data || res.data;
  },
  deleteAttachment: async (attachmentId: number) => {
    const res = await apiClient.delete(`/attachments/${attachmentId}`);
    return res.data;
  },

  // 9. Tags
  tags: async (projectId: number) => {
    const res = await apiClient.get(`/projects/${projectId}/tags`);
    return res.data?.data || res.data;
  },
  createTag: async (projectId: number, data: { name: string; color: string }) => {
    const res = await apiClient.post(`/projects/${projectId}/tags`, data);
    return res.data?.data || res.data;
  },
  updateTag: async (tagId: number, data: { name?: string; color?: string }) => {
    const res = await apiClient.put(`/tags/${tagId}`, data);
    return res.data;
  },
  deleteTag: async (tagId: number) => {
    const res = await apiClient.delete(`/tags/${tagId}`);
    return res.data;
  },
  taskTags: async (taskId: number) => {
    const res = await apiClient.get('/tasks/' + taskId + '/tags');
    return res.data?.data || res.data;
  },
  assignTagToTask: async (taskId: number, tagId: number) => {
    const res = await apiClient.post(`/tasks/${taskId}/tags`, { tagId });
    return res.data;
  },
  removeTagFromTask: async (taskId: number, tagId: number) => {
    const res = await apiClient.delete(`/tasks/${taskId}/tags/${tagId}`);
    return res.data;
  },

  // 10. Notifications
  notifications: async (page = 1, limit = 20, isRead?: boolean) => {
    const filter = isRead === undefined ? '' : `&isRead=${isRead}`;
    const res = await apiClient.get(`/notifications?page=${page}&limit=${limit}${filter}`);
    return res.data?.data || res.data;
  },
  unreadNotificationsCount: async () => {
    const res = await apiClient.get('/notifications/unread-count');
    return res.data?.data || res.data;
  },
  markNotificationRead: async (notificationId: number) => {
    const res = await apiClient.patch(`/notifications/${notificationId}/read`);
    return res.data;
  },
  markAllNotificationsRead: async () => {
    const res = await apiClient.patch('/notifications/read-all');
    return res.data;
  },
  deleteNotification: async (notificationId: number) => {
    const res = await apiClient.delete(`/notifications/${notificationId}`);
    return res.data;
  },

  // 11. Activity Logs
  myActivities: async (page = 1, limit = 20) => {
    const res = await apiClient.get(`/activities/me?page=${page}&limit=${limit}`);
    return res.data?.data || res.data;
  },
};
