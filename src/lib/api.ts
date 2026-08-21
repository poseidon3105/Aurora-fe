import { session } from '@/lib/session'
import { env } from '@/lib/env'
import type {
  Activity,
  Attachment,
  Checklist,
  ChecklistStatus,
  Comment,
  Notification,
  Paginated,
  Profile,
  Project,
  ProjectMember,
  ProjectRole,
  Tag,
  Task,
  TaskSummary,
  TokenPair,
} from '@/types/models'

export const API_BASE_URL = env.apiBaseUrl

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown; skipAuth?: boolean }

async function refreshAccessToken(refreshToken: string) {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
  if (!response.ok) return null
  const payload = (await response.json()) as { accessToken: string; refreshToken?: string }
  const tokens = session.get()
  if (!tokens || !payload.accessToken) return null
  const next = { accessToken: payload.accessToken, refreshToken: payload.refreshToken ?? tokens.refreshToken }
  session.set(next)
  return next
}

export async function request<T>(path: string, options: RequestOptions = {}, retried = false): Promise<T> {
  const { body, headers, skipAuth, ...init } = options
  const token = session.get()?.accessToken
  const isFormData = body instanceof FormData
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  })

  if (response.status === 401 && !skipAuth && !retried) {
    const refreshToken = session.get()?.refreshToken
    if (refreshToken && (await refreshAccessToken(refreshToken))) {
      return request<T>(path, options, true)
    }
    session.clear()
    window.dispatchEvent(new Event('aurora:unauthenticated'))
  }

  if (!response.ok) {
    let message = 'Không thể hoàn tất yêu cầu. Vui lòng thử lại.'
    try {
      const data = (await response.json()) as { message?: string | string[] }
      message = Array.isArray(data.message) ? data.message.join(', ') : data.message ?? message
    } catch {
      // Response has no JSON body.
    }
    throw new ApiError(message, response.status)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

type ProjectInput = { name: string; description?: string; startDate?: string; endDate?: string; status?: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED' }
type ChecklistInput = { title: string; description?: string; dueDate?: string }
type TaskInput = { title: string; description?: string; assigneeId?: number; dueDate?: string }

export const api = {
  auth: {
    login: (input: { email: string; password: string }) => request<TokenPair>('/auth/login', { method: 'POST', body: input, skipAuth: true }),
    register: (input: { fullName: string; email: string; password: string }) => request<{ message: string }>('/auth/register', { method: 'POST', body: input, skipAuth: true }),
    verifyEmail: (input: { email: string; otp: string }) => request<{ message: string }>('/auth/verify-email', { method: 'POST', body: input, skipAuth: true }),
    resendOtp: (input: { email: string }) => request<{ message: string }>('/auth/resend-otp', { method: 'POST', body: input, skipAuth: true }),
    google: (idToken: string) => request<TokenPair>('/auth/google', { method: 'POST', body: { idToken }, skipAuth: true }),
    forgotPassword: (email: string) => request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: { email }, skipAuth: true }),
    verifyResetOtp: (input: { email: string; otp: string }) => request<{ message: string }>('/auth/verify-reset-otp', { method: 'POST', body: input, skipAuth: true }),
    resetPassword: (input: { email: string; otp: string; newPassword: string }) => request<{ message: string }>('/auth/reset-password', { method: 'POST', body: input, skipAuth: true }),
    logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),
  },
  profile: {
    get: () => request<Profile>('/profile'),
    update: (input: FormData) => request<Profile>('/profile', { method: 'PATCH', body: input }),
    requestPasswordChange: () => request<{ message: string }>('/profile/request-password-change', { method: 'POST' }),
    changePassword: (input: { otp: string; newPassword: string }) => request<{ message: string }>('/profile/change-password', { method: 'POST', body: input }),
    remove: () => request<{ message: string }>('/profile', { method: 'DELETE' }),
  },
  projects: {
    list: () => request<Project[]>('/projects'),
    get: (projectId: number) => request<Project>(`/projects/${projectId}`),
    create: (input: ProjectInput) => request<Project>('/projects', { method: 'POST', body: input }),
    update: (projectId: number, input: ProjectInput) => request<Project>(`/projects/${projectId}`, { method: 'PUT', body: input }),
    archive: (projectId: number) => request<Project>(`/projects/${projectId}/archive`, { method: 'PATCH' }),
    complete: (projectId: number) => request<Project>(`/projects/${projectId}/complete`, { method: 'PATCH' }),
    remove: (projectId: number) => request<{ message: string }>(`/projects/${projectId}`, { method: 'DELETE' }),
    summary: (projectId: number) => request<TaskSummary>(`/projects/${projectId}/task-summary`),
    members: (projectId: number) => request<ProjectMember[]>(`/projects/${projectId}/members`),
    roles: () => request<ProjectRole[]>('/project-roles'),
    invite: (projectId: number, input: { email: string; roleId: number }) => request<{ message: string }>(`/projects/${projectId}/invite`, { method: 'POST', body: input }),
    setMemberRole: (projectId: number, memberId: number, roleId: number) => request<ProjectMember>(`/projects/${projectId}/members/${memberId}/role`, { method: 'PATCH', body: { roleId } }),
    removeMember: (projectId: number, memberId: number) => request<{ message: string }>(`/projects/${projectId}/members/${memberId}`, { method: 'DELETE' }),
    leave: (projectId: number) => request<{ message: string }>(`/projects/${projectId}/leave`, { method: 'POST' }),
    acceptInvite: (token: string) => request<Project>('/projects/invitations/accept', { method: 'POST', body: { token } }),
  },
  checklists: {
    list: (projectId: number) => request<Checklist[]>(`/projects/${projectId}/checklists`),
    create: (projectId: number, input: ChecklistInput) => request<Checklist>(`/projects/${projectId}/checklists`, { method: 'POST', body: input }),
    update: (checklistId: number, input: ChecklistInput) => request<Checklist>(`/checklists/${checklistId}`, { method: 'PUT', body: input }),
    setStatus: (checklistId: number, status: ChecklistStatus) => request<Checklist>(`/checklists/${checklistId}/status`, { method: 'PATCH', body: { status } }),
    remove: (checklistId: number) => request<{ message: string }>(`/checklists/${checklistId}`, { method: 'DELETE' }),
  },
  tasks: {
    list: (checklistId: number) => request<Task[]>(`/checklists/${checklistId}/tasks`),
    get: (taskId: number) => request<Task>(`/tasks/${taskId}`),
    create: (checklistId: number, input: TaskInput) => request<Task>(`/checklists/${checklistId}/tasks`, { method: 'POST', body: input }),
    update: (taskId: number, input: TaskInput) => request<Task>(`/tasks/${taskId}`, { method: 'PUT', body: input }),
    assign: (taskId: number, assigneeId: number) => request<Task>(`/tasks/${taskId}/assign`, { method: 'PATCH', body: { assigneeId } }),
    setStatus: (taskId: number, statusId: number) => request<Task>(`/tasks/${taskId}/status`, { method: 'PATCH', body: { statusId } }),
    reorder: (taskId: number, newPosition: number) => request<Task[]>('/tasks/reorder', { method: 'PATCH', body: { taskId, newPosition } }),
    remove: (taskId: number) => request<{ message: string }>(`/tasks/${taskId}`, { method: 'DELETE' }),
    comments: (taskId: number) => request<Comment[]>(`/tasks/${taskId}/comments`),
    addComment: (taskId: number, content: string) => request<Comment>(`/tasks/${taskId}/comments`, { method: 'POST', body: { content } }),
    updateComment: (commentId: number, content: string) => request<Comment>(`/comments/${commentId}`, { method: 'PUT', body: { content } }),
    removeComment: (commentId: number) => request<{ message: string }>(`/comments/${commentId}`, { method: 'DELETE' }),
    attachments: (taskId: number) => request<Attachment[]>(`/tasks/${taskId}/attachments`),
    upload: (taskId: number, file: File) => { const form = new FormData(); form.append('file', file); return request<Attachment>(`/tasks/${taskId}/attachments`, { method: 'POST', body: form }) },
    download: (attachmentId: number) => request<{ fileUrl: string; fileName: string }>(`/attachments/${attachmentId}/download`),
    removeAttachment: (attachmentId: number) => request<{ message: string }>(`/attachments/${attachmentId}`, { method: 'DELETE' }),
  },
  tags: {
    list: (projectId: number) => request<Tag[]>(`/projects/${projectId}/tags`),
    create: (projectId: number, input: { name: string; color: string }) => request<Tag>(`/projects/${projectId}/tags`, { method: 'POST', body: input }),
    update: (tagId: number, input: { name?: string; color?: string }) => request<Tag>(`/tags/${tagId}`, { method: 'PUT', body: input }),
    remove: (tagId: number) => request<{ message: string }>(`/tags/${tagId}`, { method: 'DELETE' }),
    taskTags: (taskId: number) => request<Tag[]>(`/tasks/${taskId}/tags`),
    assign: (taskId: number, tagId: number) => request<Tag>(`/tasks/${taskId}/tags`, { method: 'POST', body: { tagId } }),
    unassign: (taskId: number, tagId: number) => request<{ message: string }>(`/tasks/${taskId}/tags/${tagId}`, { method: 'DELETE' }),
  },
  notifications: {
    list: (page = 1, limit = 20, isRead?: boolean) => request<Paginated<Notification>>(`/notifications?page=${page}&limit=${limit}${isRead === undefined ? '' : `&isRead=${isRead}`}`),
    unreadCount: () => request<{ count: number }>('/notifications/unread-count'),
    markRead: (notificationId: number) => request<Notification>(`/notifications/${notificationId}/read`, { method: 'PATCH' }),
    markAllRead: () => request<{ message: string }>('/notifications/read-all', { method: 'PATCH' }),
    remove: (notificationId: number) => request<{ message: string }>(`/notifications/${notificationId}`, { method: 'DELETE' }),
  },
  activities: {
    mine: (page = 1, limit = 20) => request<Paginated<Activity>>(`/activities/me?page=${page}&limit=${limit}`),
    project: (projectId: number, page = 1, limit = 20) => request<Paginated<Activity>>(`/projects/${projectId}/activities?page=${page}&limit=${limit}`),
    task: (taskId: number, page = 1, limit = 20) => request<Paginated<Activity>>(`/tasks/${taskId}/activities?page=${page}&limit=${limit}`),
  },
}
