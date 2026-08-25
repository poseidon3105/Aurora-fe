import React from 'react'
import { Activity as ActivityIcon } from 'lucide-react'
import { Activity, Language } from '../../../shared/types'
import { formatDate } from '../../../lib/utils'

interface ActivityFeedProps { activities: Activity[]; language: Language; currentUserId?: string | number }

const labels: Record<string, { vi: string; en: string }> = {
  PROJECT_CREATED: { vi: 'đã tạo dự án', en: 'created a project' }, PROJECT_UPDATED: { vi: 'đã cập nhật dự án', en: 'updated a project' }, PROJECT_ARCHIVED: { vi: 'đã lưu trữ dự án', en: 'archived a project' }, PROJECT_COMPLETED: { vi: 'đã hoàn thành dự án', en: 'completed a project' },
  CHECKLIST_CREATED: { vi: 'đã tạo checklist', en: 'created a checklist' }, CHECKLIST_UPDATED: { vi: 'đã cập nhật checklist', en: 'updated a checklist' }, CHECKLIST_DELETED: { vi: 'đã xóa checklist', en: 'deleted a checklist' }, CHECKLIST_STATUS_CHANGED: { vi: 'đã đổi trạng thái checklist', en: 'changed checklist status' },
  TASK_CREATED: { vi: 'đã tạo công việc', en: 'created a task' }, TASK_UPDATED: { vi: 'đã cập nhật công việc', en: 'updated a task' }, TASK_DELETED: { vi: 'đã xóa công việc', en: 'deleted a task' }, TASK_ASSIGNED: { vi: 'đã giao công việc', en: 'assigned a task' }, TASK_UNASSIGNED: { vi: 'đã bỏ giao công việc', en: 'unassigned a task' }, TASK_STATUS_CHANGED: { vi: 'đã đổi trạng thái công việc', en: 'changed task status' }, TASK_COMPLETED: { vi: 'đã hoàn thành công việc', en: 'completed a task' },
  TAG_CREATED: { vi: 'đã tạo nhãn', en: 'created a tag' }, TAG_ASSIGNED: { vi: 'đã gắn nhãn', en: 'assigned a tag' }, ATTACHMENT_UPLOADED: { vi: 'đã tải tệp lên', en: 'uploaded an attachment' }, ATTACHMENT_DELETED: { vi: 'đã xóa tệp', en: 'deleted an attachment' },
}
function time(value: string, _language: Language) { return formatDate(value) }

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, language, currentUserId }) => {
  const isVi = language === 'vi'
  return <section className="bg-white border border-[#c3c6d6]/60 rounded-3xl p-5 shadow-xs flex flex-col space-y-4">
    <div className="flex justify-between items-center pb-3 border-b border-slate-100"><h2 className="text-sm font-bold text-[#051a3e] flex items-center gap-2"><ActivityIcon className="w-4 h-4 text-[#0052cc]" />{isVi ? 'Nhật ký hoạt động' : 'Activity log'}</h2></div>
    <div className="space-y-3.5 overflow-y-auto max-h-[480px] pr-1">
      {activities.length === 0 ? <p className="text-xs text-[#737685] italic text-center py-6">{isVi ? 'Chưa có hoạt động nào được trả về từ hệ thống.' : 'No activity has been returned by the system.'}</p> : activities.map((activity) => {
        const actor = activity.user?.name?.trim() || (String(activity.user?.id) === String(currentUserId) ? (isVi ? 'Bạn' : 'You') : (isVi ? 'Người tham gia' : 'Project member'))
        const action = labels[activity.action]?.[isVi ? 'vi' : 'en'] || activity.action
        return <div key={activity.id} className="flex gap-3 text-xs"><div className="w-7 h-7 rounded-full bg-[#0052cc] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 shadow-2xs">{actor.slice(0, 1).toUpperCase()}</div><div className="space-y-0.5 flex-1 min-w-0"><p className="text-[#051a3e] leading-snug"><strong>{actor}</strong> <span className="text-[#576377]">{action}</span>{activity.target && <span className="font-mono font-bold text-[#0052cc]"> · {activity.target}</span>}</p><p className="text-[10px] text-[#737685]">{time(activity.time, language)}</p></div></div>
      })}
    </div>
  </section>
}