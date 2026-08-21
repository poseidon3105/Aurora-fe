import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Button, Card, EmptyState, ErrorBlock, LoadingBlock } from '@/components/ui'
import { formatDate, getErrorMessage } from '@/lib/utils'
import type { Notification } from '@/types/models'

function getNotificationTarget(notification: Notification) {
  if (notification.targetId && notification.targetId > 0 && (notification.targetType === 'TASK' || notification.targetType === 'PROJECT')) {
    return { type: notification.targetType, id: notification.targetId }
  }

  const taskId = /task\s*#(\d+)/i.exec(notification.content)?.[1]
  return taskId ? { type: 'TASK' as const, id: Number(taskId) } : null
}
export function NotificationsPage() {
  const navigate = useNavigate(); const client = useQueryClient(); const notifications = useQuery({ queryKey: ['notifications', 1], queryFn: () => api.notifications.list() })
  const markAll = useMutation({ mutationFn: api.notifications.markAllRead, onSuccess: () => { client.invalidateQueries({ queryKey: ['notifications'] }); toast.success('Đã đánh dấu tất cả là đã đọc') } })
  const markOne = useMutation({ mutationFn: api.notifications.markRead, onSuccess: () => client.invalidateQueries({ queryKey: ['notifications'] }) }); const remove = useMutation({ mutationFn: api.notifications.remove, onSuccess: () => client.invalidateQueries({ queryKey: ['notifications'] }) })
  const openNotification = async (notification: Notification) => { const target = getNotificationTarget(notification); if (!notification.isRead) markOne.mutate(notification.id); if (!target) return; if (target.type === 'PROJECT') { navigate(`/projects/${target.id}`); return }; try { const task = await api.tasks.get(target.id); const projectId = task.checklist?.projectId; if (!projectId) throw new Error('Không xác định được project của task.'); navigate(`/projects/${projectId}?task=${target.id}`) } catch (error) { toast.error(getErrorMessage(error)) } }
  return <div className="enter mx-auto max-w-4xl space-y-6"><section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold uppercase tracking-[.14em] text-primary">Inbox</p><h1 className="mt-1 text-3xl font-bold">Thông báo</h1><p className="mt-2 text-sm text-muted-foreground">Những cập nhật mới nhất từ project và công việc của bạn.</p></div><Button variant="secondary" onClick={() => markAll.mutate()} loading={markAll.isPending}><CheckCheck className="size-4" />Đọc tất cả</Button></section>{notifications.isPending ? <LoadingBlock /> : notifications.isError ? <ErrorBlock message={getErrorMessage(notifications.error)} retry={() => notifications.refetch()} /> : notifications.data.data.length === 0 ? <EmptyState icon={<Bell className="size-6" />} title="Bạn đã đọc hết thông báo" description="Các cập nhật về project và task sẽ xuất hiện tại đây." /> : <Card className="divide-y">{notifications.data.data.map((item) => <article key={item.id} className={`group flex gap-3 p-4 ${item.isRead ? 'opacity-75' : 'bg-primary/[.03]'}`}><span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.isRead ? 'bg-border' : 'bg-accent'}`} /><button className="min-w-0 flex-1 text-left" onClick={() => void openNotification(item)}><h2 className="font-semibold">{item.title}</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">{item.content}</p><p className="mt-2 text-xs text-muted-foreground">{formatDate(item.createdAt, { hour: '2-digit', minute: '2-digit' })}</p></button><Button variant="ghost" size="sm" className="size-9 p-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100" onClick={() => remove.mutate(item.id)} aria-label="Xóa thông báo"><Trash2 className="size-4" /></Button></article>)}</Card>}</div>
}
