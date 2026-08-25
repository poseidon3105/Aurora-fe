export const PROJECT_ROLES = {
  PROJECT_MANAGER: {
    id: 1,
    name: 'PROJECT_MANAGER',
    labelVi: 'Quản lý dự án',
    labelEn: 'Project Manager',
    description: 'Toàn quyền cấu hình dự án, thành viên và công việc',
  },
  MEMBER: {
    id: 2,
    name: 'MEMBER',
    labelVi: 'Thành viên',
    labelEn: 'Member',
    description: 'Thực hiện công việc, checklist, trao đổi bình luận',
  },
} as const;

export const TASK_STATUSES = {
  TODO: { id: 1, code: 'todo', name: 'TODO', labelVi: 'Cần làm', labelEn: 'To Do', color: '#64748b', bg: '#f1f5f9' },
  IN_PROGRESS: { id: 2, code: 'in-progress', name: 'IN_PROGRESS', labelVi: 'Đang làm', labelEn: 'In Progress', color: '#0052cc', bg: '#e9edff' },
  REVIEW: { id: 3, code: 'review', name: 'REVIEW', labelVi: 'Chờ duyệt', labelEn: 'In Review', color: '#d97706', bg: '#fef3c7' },
  DONE: { id: 4, code: 'done', name: 'DONE', labelVi: 'Hoàn thành', labelEn: 'Done', color: '#16a34a', bg: '#dcfce7' },
} as const;
