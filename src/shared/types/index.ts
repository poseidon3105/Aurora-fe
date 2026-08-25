export type ScreenType =
  | 'dashboard'
  | 'project-picker'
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
export type IssuePriority = 'highest' | 'high' | 'medium' | 'low' | 'lowest';
export type IssueCategory = 'task' | 'bug' | 'story' | 'epic';

export interface User {
  id?: number | string;
  name: string;
  email: string;
  avatar?: string | null;
  initials?: string;
  role?: string;
}

export interface Project {
  id: string | number;
  numericId?: number;
  name: string;
  code: string;
  description?: string;
  lead?: User;
  status: 'active' | 'completed' | 'archived';
  progress: number;
  updatedAt: string;
  startDate?: string;
  endDate?: string;
  bgColor?: string;
  membersCount?: number;
  checklistsCount?: number;
}

export interface Checklist {
  id: number;
  projectId: number;
  title: string;
  description?: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'DONE';
  dueDate?: string;
  totalTasks?: number;
  completedTasks?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
  projectId?: number;
}

export interface Attachment {
  id: number;
  taskId: number;
  fileName: string;
  fileUrl: string;
  fileSize?: number;
  fileType?: string;
  downloadUrl?: string;
  createdAt?: string;
  uploadedBy?: {
    id: number;
    fullName: string;
  };
}

export interface Comment {
  id: string | number;
  author: User;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Issue {
  id: string;
  numericId?: number;
  checklistId?: number;
  projectId?: number;
  title: string;
  description: string;
  status: IssueStatus;
  statusId?: number;
  priority: IssuePriority;
  type: IssueCategory;
  tag?: string;
  tags?: Tag[];
  assignee?: User;
  reporter?: User;
  storyPoints?: number;
  labels?: string[];
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
  project?: string;
  comments?: Comment[];
  attachments?: Attachment[];
}

export interface Activity {
  id: string;
  user: User;
  action: string;
  target?: string;
  targetId?: string;
  time: string;
  project?: string;
}

export interface AppNotification {
  id: number;
  title?: string;
  content: string;
  isRead: boolean;
  targetType?: string;
  targetId?: number;
  targetName?: string;
  targetProjectId?: number;
  targetChecklistId?: number;
  createdAt?: string;
}

export interface ProjectMember {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  role: 'PROJECT_MANAGER' | 'MEMBER' | string;
  roleId: number;
  isOwner?: boolean;
  joinedAt?: string;
}

export interface ProjectRole {
  id: number;
  name: string;
  description?: string;
}
