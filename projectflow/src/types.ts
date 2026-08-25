export type ScreenType =
  | 'dashboard'
  | 'kanban'
  | 'checklists'
  | 'issue-detail'
  | 'project-members'
  | 'notifications'
  | 'profile'
  | 'sign-in'
  | 'sign-up'
  | 'forgot-password'
  | 'otp-verification'
  | 'reset-password'
  | 'accept-invite';

export type Language = 'vi' | 'en';

export type IssueStatus = 'todo' | 'in-progress' | 'review' | 'done';

export type BackendStatusName = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';

export type IssuePriority = 'highest' | 'high' | 'medium' | 'low' | 'lowest';

export type IssueCategory = 'task' | 'bug' | 'story' | 'epic';

export interface User {
  id?: number;
  name: string;
  avatar?: string | null;
  initials?: string;
  email: string;
  role?: string;
}

export interface Tag {
  id: number;
  name: string;
  color?: string | null;
  projectId?: number;
}

export interface Attachment {
  id: number;
  fileName: string;
  fileUrl?: string | null;
  downloadUrl?: string | null;
  uploadedBy?: User | null;
  createdAt?: string;
}

export interface Comment {
  id: string | number;
  author: User;
  content: string;
  createdAt: string;
  updatedAt?: string | null;
}

export interface Issue {
  id: string;
  numericId?: number;
  checklistId?: number;
  title: string;
  description: string;
  codeSnippet?: string;
  status: IssueStatus;
  statusId?: number;
  priority: IssuePriority;
  type: IssueCategory;
  tag?: string;
  tags?: Tag[];
  assignee: User;
  reporter: User;
  storyPoints?: number;
  labels: string[];
  dueDate?: string | null;
  updatedAt: string;
  createdAt: string;
  comments: Comment[];
  attachments?: Attachment[];
  project: string;
  projectId?: number;
}

export interface Checklist {
  id: number;
  projectId: number;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'DONE';
  createdBy?: User;
  totalTasks?: number;
  completedTasks?: number;
}

export interface Project {
  id: string | number;
  numericId?: number;
  name: string;
  code: string;
  description?: string | null;
  lead: User;
  status: 'active' | 'at-risk' | 'pending' | 'completed' | 'archived';
  progress: number;
  updatedAt: string;
  startDate?: string | null;
  endDate?: string | null;
  bgColor?: string;
  membersCount?: number;
  checklistsCount?: number;
}

export interface ProjectMember {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  role: string;
  roleId: number;
  joinedAt: string;
}

export interface ProjectRole {
  id: number;
  name: string;
  description?: string | null;
}

export interface Activity {
  id: string;
  user: User;
  action: string;
  target: string;
  targetId?: string;
  time: string;
  project: string;
  isComment?: boolean;
  entityType?: string;
  entityId?: number;
}

export interface AppNotification {
  id: number;
  title: string;
  content: string;
  isRead: boolean;
  targetType?: string | null;
  targetId?: number | null;
  createdAt: string;
}

export interface MetricCardData {
  titleVi: string;
  titleEn: string;
  value: string | number;
  subtextVi: string;
  subtextEn: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: string;
}
