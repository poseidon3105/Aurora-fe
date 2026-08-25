const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

type ApiErrorPayload = { message?: string | string[]; error?: string };

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

let accessToken = localStorage.getItem('aurora_access_token');
let refreshToken = localStorage.getItem('aurora_refresh_token');

export const tokenStore = {
  getAccessToken: () => accessToken,
  getRefreshToken: () => refreshToken,
  hasSession: () => Boolean(accessToken && refreshToken),
  set: (tokens: AuthTokens) => {
    accessToken = tokens.accessToken;
    if (tokens.refreshToken) refreshToken = tokens.refreshToken;
    localStorage.setItem('aurora_access_token', tokens.accessToken);
    if (tokens.refreshToken) localStorage.setItem('aurora_refresh_token', tokens.refreshToken);
  },
  clear: () => {
    accessToken = null;
    refreshToken = null;
    localStorage.removeItem('aurora_access_token');
    localStorage.removeItem('aurora_refresh_token');
  },
};

export async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(options.headers);
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 401 && retry && refreshToken && path !== '/auth/refresh') {
    try {
      const tokens = await request<AuthTokens>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      }, false);
      tokenStore.set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken || refreshToken });
      return request<T>(path, options, false);
    } catch {
      tokenStore.clear();
    }
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => ({} as ApiErrorPayload)) as ApiErrorPayload;
    const message = Array.isArray(payload.message) ? payload.message.join(', ') : payload.message;
    throw new ApiError(response.status, message || payload.error || `Request failed with status ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export type AuthTokens = { accessToken: string; refreshToken: string };
export type ApiUser = { id: number; fullName: string; email: string; avatarUrl?: string | null };
export type ApiProject = {
  id: number;
  name: string;
  description?: string | null;
  status: 'ACTIVE' | 'ARCHIVED' | 'COMPLETED';
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt: string;
  owner: ApiUser;
  _count?: { members: number; checklists: number };
};
export type ApiChecklist = {
  id: number;
  projectId: number;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'DONE';
  createdBy?: ApiUser;
  _count?: { items: number };
  items?: ApiTask[];
};
export type ApiTask = {
  id: number;
  checklistId: number;
  title: string;
  description?: string | null;
  assigneeId?: number | null;
  statusId: number;
  dueDate?: string | null;
  orderIndex?: number | null;
  completedAt?: string | null;
  checklist?: { projectId: number };
  assignee?: ApiUser | null;
  status: { id: number; name: string; color?: string | null };
  tags?: { id: number; name: string; color?: string | null }[];
  _count?: { comments: number; attachments: number };
};
export type ApiTag = { id: number; projectId?: number; name: string; color?: string | null };
export type ApiComment = { id: number; taskId: number; content: string; createdAt: string; updatedAt?: string | null; user: ApiUser };
export type ApiAttachment = {
  id: number;
  taskId: number;
  fileName?: string | null;
  fileUrl?: string | null;
  createdAt: string;
  uploadedBy?: ApiUser;
};
export type ApiMember = {
  id: number;
  projectId?: number;
  userId: number;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  role: string;
  roleId: number;
  joinedAt: string;
};
export type ApiProjectRole = { id: number; name: string; description?: string | null };
export type ApiNotification = {
  id: number;
  title?: string | null;
  content?: string | null;
  isRead: boolean;
  targetType?: string | null;
  targetId?: number | null;
  createdAt: string;
};
export type ApiActivityLog = {
  id: number;
  userId: number;
  action?: string | null;
  entityType?: string | null;
  entityId?: number | null;
  oldValue?: string | null;
  newValue?: string | null;
  createdAt: string;
  user?: ApiUser;
};
export type ApiTaskSummary = {
  totalTasks: number;
  todo?: number;
  inProgress?: number;
  review?: number;
  done?: number;
  [key: string]: number | undefined;
};

export const api = {
  // ── Auth ──
  login: (email: string, password: string) =>
    request<AuthTokens>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  googleLogin: (idToken: string) =>
    request<AuthTokens>('/auth/google', { method: 'POST', body: JSON.stringify({ idToken }) }),
  register: (fullName: string, email: string, password: string) =>
    request<{ message: string }>('/auth/register', { method: 'POST', body: JSON.stringify({ fullName, email, password }) }),
  verifyEmail: (email: string, otp: string) =>
    request<{ message: string }>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  resendOtp: (email: string) =>
    request<{ message: string }>('/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  forgotPassword: (email: string) =>
    request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyResetOtp: (email: string, otp: string) =>
    request<{ message: string }>('/auth/verify-reset-otp', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  resetPassword: (email: string, newPassword: string) =>
    request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, newPassword }) }),
  logout: () =>
    request<{ message: string }>('/auth/logout', { method: 'POST' }),

  // ── User Profile ──
  profile: () =>
    request<ApiUser>('/profile'),
  updateProfile: (data: { fullName?: string; avatar?: File }) => {
    const formData = new FormData();
    if (data.fullName) formData.append('fullName', data.fullName);
    if (data.avatar) formData.append('avatar', data.avatar);
    return request<ApiUser>('/profile', { method: 'PATCH', body: formData });
  },
  requestPasswordChange: () =>
    request<{ message: string }>('/profile/request-password-change', { method: 'POST' }),
  changePassword: (otp: string, newPassword: string) =>
    request<{ message: string }>('/profile/change-password', { method: 'POST', body: JSON.stringify({ otp, newPassword }) }),
  deleteAccount: () =>
    request<{ message: string }>('/profile', { method: 'DELETE' }),

  // ── Projects ──
  projects: () =>
    request<ApiProject[]>('/projects'),
  project: (projectId: number) =>
    request<ApiProject>(`/projects/${projectId}`),
  createProject: (body: { name: string; description?: string; startDate?: string; endDate?: string }) =>
    request<ApiProject>('/projects', { method: 'POST', body: JSON.stringify(body) }),
  updateProject: (projectId: number, body: { name?: string; description?: string; startDate?: string; endDate?: string }) =>
    request<ApiProject>(`/projects/${projectId}`, { method: 'PUT', body: JSON.stringify(body) }),
  archiveProject: (projectId: number) =>
    request<ApiProject>(`/projects/${projectId}/archive`, { method: 'PATCH' }),
  completeProject: (projectId: number) =>
    request<ApiProject>(`/projects/${projectId}/complete`, { method: 'PATCH' }),
  deleteProject: (projectId: number) =>
    request<{ message: string }>(`/projects/${projectId}`, { method: 'DELETE' }),
  projectSummary: (projectId: number) =>
    request<ApiTaskSummary>(`/projects/${projectId}/task-summary`),

  // ── Members & Invitations ──
  members: (projectId: number) =>
    request<ApiMember[]>(`/projects/${projectId}/members`),
  memberDetail: (projectId: number, memberId: number) =>
    request<ApiMember>(`/projects/${projectId}/members/${memberId}`),
  inviteMember: (projectId: number, body: { email: string; roleId: number }) =>
    request<{ message: string }>(`/projects/${projectId}/invite`, { method: 'POST', body: JSON.stringify(body) }),
  acceptInvitation: (token: string) =>
    request<{ message: string }>('/projects/invitations/accept', { method: 'POST', body: JSON.stringify({ token }) }),
  updateMemberRole: (projectId: number, memberId: number, roleId: number) =>
    request<ApiMember>(`/projects/${projectId}/members/${memberId}/role`, { method: 'PATCH', body: JSON.stringify({ roleId }) }),
  removeMember: (projectId: number, memberId: number) =>
    request<{ message: string }>(`/projects/${projectId}/members/${memberId}`, { method: 'DELETE' }),
  leaveProject: (projectId: number) =>
    request<{ message: string }>(`/projects/${projectId}/leave`, { method: 'POST' }),
  projectRoles: () =>
    request<ApiProjectRole[]>('/project-roles'),

  // ── Checklists ──
  checklists: (projectId: number) =>
    request<ApiChecklist[]>(`/projects/${projectId}/checklists`),
  checklist: (checklistId: number) =>
    request<ApiChecklist>(`/checklists/${checklistId}`),
  createChecklist: (projectId: number, body: { title: string; description?: string; dueDate?: string }) =>
    request<ApiChecklist>(`/projects/${projectId}/checklists`, { method: 'POST', body: JSON.stringify(body) }),
  updateChecklist: (checklistId: number, body: { title?: string; description?: string; dueDate?: string }) =>
    request<ApiChecklist>(`/checklists/${checklistId}`, { method: 'PUT', body: JSON.stringify(body) }),
  changeChecklistStatus: (checklistId: number, status: 'OPEN' | 'IN_PROGRESS' | 'DONE') =>
    request<ApiChecklist>(`/checklists/${checklistId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteChecklist: (checklistId: number) =>
    request<{ message: string }>(`/checklists/${checklistId}`, { method: 'DELETE' }),

  // ── Tasks ──
  tasks: (checklistId: number) =>
    request<ApiTask[]>(`/checklists/${checklistId}/tasks`),
  task: (taskId: number) =>
    request<ApiTask>(`/tasks/${taskId}`),
  createTask: (checklistId: number, body: { title: string; description?: string; assigneeId?: number; dueDate?: string }) =>
    request<ApiTask>(`/checklists/${checklistId}/tasks`, { method: 'POST', body: JSON.stringify(body) }),
  updateTask: (taskId: number, body: { title?: string; description?: string; assigneeId?: number; dueDate?: string }) =>
    request<ApiTask>(`/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(body) }),
  assignTask: (taskId: number, assigneeId: number) =>
    request<ApiTask>(`/tasks/${taskId}/assign`, { method: 'PATCH', body: JSON.stringify({ assigneeId }) }),
  changeTaskStatus: (taskId: number, statusId: number) =>
    request<ApiTask>(`/tasks/${taskId}/status`, { method: 'PATCH', body: JSON.stringify({ statusId }) }),
  reorderTasks: (body: { taskId: number; targetChecklistId: number; newOrderIndex: number }) =>
    request<{ message: string }>('/tasks/reorder', { method: 'PATCH', body: JSON.stringify(body) }),
  deleteTask: (taskId: number) =>
    request<{ message: string }>(`/tasks/${taskId}`, { method: 'DELETE' }),

  // ── Comments ──
  comments: (taskId: number) =>
    request<ApiComment[]>(`/tasks/${taskId}/comments`),
  createComment: (taskId: number, content: string) =>
    request<ApiComment>(`/tasks/${taskId}/comments`, { method: 'POST', body: JSON.stringify({ content }) }),
  updateComment: (commentId: number, content: string) =>
    request<ApiComment>(`/comments/${commentId}`, { method: 'PUT', body: JSON.stringify({ content }) }),
  deleteComment: (commentId: number) =>
    request<{ message: string }>(`/comments/${commentId}`, { method: 'DELETE' }),

  // ── Attachments ──
  attachments: (taskId: number) =>
    request<ApiAttachment[]>(`/tasks/${taskId}/attachments`),
  uploadAttachment: (taskId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<ApiAttachment>(`/tasks/${taskId}/attachments`, { method: 'POST', body: formData });
  },
  downloadAttachment: (attachmentId: number) =>
    request<{ downloadUrl: string }>(`/attachments/${attachmentId}/download`),
  deleteAttachment: (attachmentId: number) =>
    request<{ message: string }>(`/attachments/${attachmentId}`, { method: 'DELETE' }),

  // ── Tags ──
  tags: (projectId: number) =>
    request<ApiTag[]>(`/projects/${projectId}/tags`),
  createTag: (projectId: number, body: { name: string; color?: string }) =>
    request<ApiTag>(`/projects/${projectId}/tags`, { method: 'POST', body: JSON.stringify(body) }),
  updateTag: (tagId: number, body: { name?: string; color?: string }) =>
    request<ApiTag>(`/tags/${tagId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTag: (tagId: number) =>
    request<{ message: string }>(`/tags/${tagId}`, { method: 'DELETE' }),
  assignTagToTask: (taskId: number, tagId: number) =>
    request<{ message: string }>(`/tasks/${taskId}/tags`, { method: 'POST', body: JSON.stringify({ tagId }) }),
  removeTagFromTask: (taskId: number, tagId: number) =>
    request<{ message: string }>(`/tasks/${taskId}/tags/${tagId}`, { method: 'DELETE' }),
  taskTags: (taskId: number) =>
    request<ApiTag[]>(`/tasks/${taskId}/tags`),

  // ── Notifications ──
  notifications: (params?: { page?: number; limit?: number; isRead?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.isRead !== undefined) query.set('isRead', String(params.isRead));
    const qs = query.toString();
    return request<ApiNotification[] | { data: ApiNotification[]; total: number }>(`/notifications${qs ? `?${qs}` : ''}`);
  },
  unreadNotificationCount: () =>
    request<{ count: number }>('/notifications/unread-count'),
  markNotificationRead: (notificationId: number) =>
    request<{ message: string }>(`/notifications/${notificationId}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    request<{ message: string }>('/notifications/read-all', { method: 'PATCH' }),
  deleteNotification: (notificationId: number) =>
    request<{ message: string }>(`/notifications/${notificationId}`, { method: 'DELETE' }),

  // ── Activities ──
  myActivities: (params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request<ApiActivityLog[] | { data: ApiActivityLog[]; total: number }>(`/activities/me${qs ? `?${qs}` : ''}`);
  },
  projectActivities: (projectId: number, params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request<ApiActivityLog[] | { data: ApiActivityLog[]; total: number }>(`/projects/${projectId}/activities${qs ? `?${qs}` : ''}`);
  },
  taskActivities: (taskId: number, params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request<ApiActivityLog[] | { data: ApiActivityLog[]; total: number }>(`/tasks/${taskId}/activities${qs ? `?${qs}` : ''}`);
  },
};
