import { apiClient } from './axios'

export type ProjectStatus = string
export type ChecklistStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE'

export interface Profile {
  id: number
  fullName: string
  email: string
  avatarUrl?: string | null
  status?: string
}

export interface Project {
  id: number
  name: string
  description?: string | null
  ownerId: number
  status: ProjectStatus
  startDate?: string | null
  endDate?: string | null
  createdAt?: string
  updatedAt?: string
  owner?: Pick<Profile, 'id' | 'fullName' | 'email' | 'avatarUrl'>
}

export interface Checklist {
  id: number
  projectId: number
  title: string
  description?: string | null
  dueDate?: string | null
  status: ChecklistStatus
  createdById?: number
}

export interface ProjectMember {
  id: number
  userId: number
  projectId?: number
  joinedAt?: string
  user?: Pick<Profile, 'id' | 'fullName' | 'email' | 'avatarUrl'>
  fullName?: string
  email?: string
  avatarUrl?: string | null
  role: { id?: number; name?: string } | string
  roleId?: number
}

export interface Task {
  id: number
  checklistId: number
  title: string
  description?: string | null
  assigneeId?: number | null
  dueDate?: string | null
  statusId: number
  orderIndex?: number | null
  completedAt?: string | null
  assignee?: Pick<Profile, 'id' | 'fullName' | 'email' | 'avatarUrl'> | null
  status?: { id: number; name: string } | null
}

export interface TaskSummary {
  totalTasks?: number
  todo?: number
  inProgress?: number
  review?: number
  done?: number
}

export type ProjectInput = {
  name: string
  description?: string
  startDate?: string
  endDate?: string
}

export type ChecklistInput = { title: string; description?: string; dueDate?: string }
export type TaskInput = { title: string; description?: string; assigneeId?: number; dueDate?: string }

function body<T>(value: { data: T } | T): T {
  if (value && typeof value === 'object' && 'data' in value) return (value as { data: T }).data
  return value as T
}

// Mutation bodies are deliberately ignored. Each caller refetches canonical GET data.
export const auroraApi = {
  profile: async () => body<Profile>((await apiClient.get('/profile')).data),
  updateProfile: async (input: { fullName?: string; avatar?: File }) => {
    const form = new FormData()
    if (input.fullName !== undefined) form.append('fullName', input.fullName)
    if (input.avatar) form.append('avatar', input.avatar)
    await apiClient.patch('/profile', form)
  },
  requestPasswordChange: async () => { await apiClient.post('/profile/request-password-change') },
  changePassword: async (otp: string, newPassword: string) => { await apiClient.post('/profile/change-password', { otp, newPassword }) },
  deleteAccount: async () => { await apiClient.delete('/profile') },

  projects: async () => body<Project[]>((await apiClient.get('/projects')).data),
  project: async (id: number) => body<Project>((await apiClient.get(`/projects/${id}`)).data),
  createProject: async (input: ProjectInput) => { await apiClient.post('/projects', input) },
  updateProject: async (id: number, input: Partial<ProjectInput>) => { await apiClient.put(`/projects/${id}`, input) },
  archiveProject: async (id: number) => { await apiClient.patch(`/projects/${id}/archive`) },
  completeProject: async (id: number) => { await apiClient.patch(`/projects/${id}/complete`) },
  deleteProject: async (id: number) => { await apiClient.delete(`/projects/${id}`) },
  summary: async (id: number) => body<TaskSummary>((await apiClient.get(`/projects/${id}/task-summary`)).data),

  members: async (projectId: number) => body<ProjectMember[]>((await apiClient.get(`/projects/${projectId}/members`)).data),
  inviteMember: async (projectId: number, email: string, roleId: number) => { await apiClient.post(`/projects/${projectId}/invite`, { email, roleId }) },
  updateMemberRole: async (projectId: number, memberId: number, roleId: number) => { await apiClient.patch(`/projects/${projectId}/members/${memberId}/role`, { roleId }) },
  removeMember: async (projectId: number, memberId: number) => { await apiClient.delete(`/projects/${projectId}/members/${memberId}`) },
  leaveProject: async (projectId: number) => { await apiClient.post(`/projects/${projectId}/leave`) },
  acceptInvite: async (token: string) => { await apiClient.post('/projects/invitations/accept', { token }) },

  checklists: async (projectId: number) => body<Checklist[]>((await apiClient.get(`/projects/${projectId}/checklists`)).data),
  checklist: async (id: number) => body<Checklist>((await apiClient.get(`/checklists/${id}`)).data),
  createChecklist: async (projectId: number, input: ChecklistInput) => { await apiClient.post(`/projects/${projectId}/checklists`, input) },
  updateChecklist: async (id: number, input: Partial<ChecklistInput>) => { await apiClient.put(`/checklists/${id}`, input) },
  changeChecklistStatus: async (id: number, status: ChecklistStatus) => { await apiClient.patch(`/checklists/${id}/status`, { status }) },
  deleteChecklist: async (id: number) => { await apiClient.delete(`/checklists/${id}`) },

  tasks: async (checklistId: number) => body<Task[]>((await apiClient.get(`/checklists/${checklistId}/tasks`)).data),
  task: async (id: number) => body<Task>((await apiClient.get(`/tasks/${id}`)).data),
  createTask: async (checklistId: number, input: TaskInput) => { await apiClient.post(`/checklists/${checklistId}/tasks`, input) },
  updateTask: async (id: number, input: Partial<TaskInput>) => { await apiClient.put(`/tasks/${id}`, input) },
  assignTask: async (id: number, assigneeId: number) => { await apiClient.patch(`/tasks/${id}/assign`, { assigneeId }) },
  changeTaskStatus: async (id: number, statusId: number) => { await apiClient.patch(`/tasks/${id}/status`, { statusId }) },
  reorderTask: async (taskId: number, newPosition: number) => { await apiClient.patch('/tasks/reorder', { taskId, newPosition }) },
  deleteTask: async (id: number) => { await apiClient.delete(`/tasks/${id}`) },
}
