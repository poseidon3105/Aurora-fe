export type ProjectStatus = 'ACTIVE' | 'ARCHIVED' | 'COMPLETED'
export type ChecklistStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE'

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface Profile {
  id: number
  fullName: string
  email: string
  avatarUrl: string | null
  status: string
  createdAt: string
  updatedAt: string
  roles?: string[]
}

export interface ProjectRole {
  id: number
  name: string
  description?: string | null
}

export interface ProjectMember {
  id: number
  userId: number
  projectId: number
  status: string
  joinedAt: string
  user: Pick<Profile, 'id' | 'fullName' | 'email' | 'avatarUrl'>
  role: ProjectRole
}

export interface Project {
  id: number
  name: string
  description: string | null
  ownerId: number
  status: ProjectStatus
  startDate: string | null
  endDate: string | null
  createdAt?: string
  updatedAt?: string
  owner?: Pick<Profile, 'id' | 'fullName' | 'email' | 'avatarUrl'>
  members?: ProjectMember[]
  _count?: { checklists?: number; members?: number }
}

export interface TaskStatus {
  id: number
  name: string
  color: string | null
  orderIndex?: number | null
}

export interface Tag {
  id: number
  projectId?: number
  name: string
  color: string | null
  createdAt?: string
}

export interface Task {
  id: number
  checklistId: number
  title: string
  description: string | null
  assigneeId: number | null
  statusId: number
  dueDate: string | null
  orderIndex: number | null
  completedAt: string | null
  checklist?: { projectId: number; title?: string }
  assignee?: Pick<Profile, 'id' | 'fullName' | 'email' | 'avatarUrl'> | null
  status: TaskStatus
  tags: Tag[]
  _count?: { comments: number; attachments: number }
}

export interface Checklist {
  id: number
  projectId: number
  title: string
  description: string | null
  dueDate: string | null
  status: ChecklistStatus
  createdById: number
  items?: Task[]
}

export interface Comment {
  id: number
  content: string
  user: Pick<Profile, 'id' | 'fullName' | 'avatarUrl'>
  createdAt: string
  updatedAt?: string
}

export interface Attachment {
  id: number
  fileName: string
  fileUrl?: string
  uploadedBy: Pick<Profile, 'id' | 'fullName'>
  createdAt: string
}

export interface Notification {
  id: number
  title: string
  content: string
  targetType?: 'TASK' | 'PROJECT' | null
  targetId?: number | null
  isRead: boolean
  createdAt: string
}

export interface Activity {
  id: number
  action: string
  entityType: string
  entityId: number | null
  createdAt: string
  user: Pick<Profile, 'id' | 'fullName' | 'avatarUrl'>
}

export interface Paginated<T> {
  data: T[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export interface TaskSummary {
  total?: number
  completed?: number
  byStatus?: Array<{ status: string; count: number; color?: string }>
  [key: string]: unknown
}

export const FALLBACK_TASK_STATUSES: TaskStatus[] = [
  { id: 1, name: 'TODO', color: '#64748b', orderIndex: 1 },
  { id: 2, name: 'IN_PROGRESS', color: '#f59e0b', orderIndex: 2 },
  { id: 3, name: 'REVIEW', color: '#8b5cf6', orderIndex: 3 },
  { id: 4, name: 'DONE', color: '#16a34a', orderIndex: 4 },
]
