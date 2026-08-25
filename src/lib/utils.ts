import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr?: string | null, options?: Intl.DateTimeFormatOptions): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...options,
  }).format(date);
}
export function getInitials(name?: string): string {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export const initials = getInitials;

export function statusLabel(status?: string | null): string {
  if (!status) return 'Không xác định';
  return {
    ACTIVE: 'Đang hoạt động',
    COMPLETED: 'Hoàn thành',
    ARCHIVED: 'Đã lưu trữ',
    OPEN: 'Mở',
    IN_PROGRESS: 'Đang thực hiện',
    DONE: 'Hoàn tất',
  }[status] ?? status;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}
