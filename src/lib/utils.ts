import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(value?: string | null, options?: Intl.DateTimeFormatOptions) {
  if (!value) return 'Chưa đặt'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa đặt'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...options,
  }).format(date)
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function statusLabel(value?: string | null) {
  return (
    {
      ACTIVE: 'Đang hoạt động',
      ARCHIVED: 'Đã lưu trữ',
      COMPLETED: 'Hoàn thành',
      OPEN: 'Chưa bắt đầu',
      IN_PROGRESS: 'Đang thực hiện',
      REVIEW: 'Chờ duyệt',
      DONE: 'Hoàn thành',
      TODO: 'Cần làm',
    }[value ?? ''] ?? value ?? 'Chưa xác định'
  )
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  return 'Đã có lỗi không xác định. Vui lòng thử lại.'
}
