import React, { useState } from 'react';
import { Bell, Check, CheckCheck, ChevronRight } from 'lucide-react';
import { AppNotification, Language, ScreenType } from '../../../shared/types';

interface NotificationListProps {
  notifications: AppNotification[];
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onMarkRead: (id: number) => void;
  onOpenNotification: (notification: AppNotification) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: number) => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  language,
  onNavigate,
  onMarkRead,
  onOpenNotification,
  onMarkAllRead,
}) => {
  const isVi = language === 'vi';
  const [filterRead] = useState<'all' | 'unread'>('all');
  const filtered = notifications.filter((notification) => filterRead !== 'unread' || !notification.isRead);
  const notificationTitle = (notification: AppNotification) => {
    if (!isVi) return notification.title;
    const titles: Record<string, string> = {
      'Removed from Project': 'Đã bị xóa khỏi dự án',
      'Member Joined Project': 'Thành viên đã tham gia dự án',
      'Invitation Declined': 'Lời mời đã bị từ chối',
      'Added to Project': 'Đã được thêm vào dự án',
    };
    return notification.title ? (titles[notification.title] || notification.title) : (isVi ? 'Thông báo' : 'Notification');
  };
  const notificationContent = (notification: AppNotification) => {
    const content = notification.targetName
      ? notification.content.replace(/\b(?:task|checklist)\s+#?\d+\b/gi, notification.targetName).replace(/#\d+\b/g, notification.targetName)
      : notification.content;
    return isVi ? content.replace(/^You have been removed from project "(.+)"\.$/, 'Bạn đã bị xóa khỏi dự án "$1".') : content;
  };

  return (
    <div className="space-y-5 pb-24 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-[#003d9b] transition-colors cursor-pointer">
          {isVi ? 'Trang chủ' : 'Home'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Trung tâm Thông báo' : 'Notification Center'}</span>
      </div>

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-[#c3c6d6]/60 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#e9edff] text-[#0052cc]"><Bell className="w-5 h-5" /></div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#051a3e] tracking-tight">{isVi ? 'Thông báo của bạn' : 'Your Notifications'}</h1>
        </div>
        <button onClick={onMarkAllRead} className="p-2 bg-[#e9edff] hover:bg-[#d4e0f8] text-[#003d9b] rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5">
          <CheckCheck className="w-4 h-4" /><span>{isVi ? 'Đọc tất cả' : 'Mark all read'}</span>
        </button>
      </header>

      <div className="space-y-3">
        {filtered.map((notification) => (
          <div key={notification.id} role="button" tabIndex={0}
            onClick={() => onOpenNotification(notification)}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onOpenNotification(notification); }}
            className="p-4 rounded-2xl border bg-white border-[#c3c6d6]/60 flex items-start justify-between gap-4 cursor-pointer hover:border-[#0052cc]/50 hover:shadow-sm transition-all">
            <div className="space-y-1 min-w-0">
              <h4 className="text-xs font-bold text-[#051a3e]">{notificationTitle(notification)}</h4>
              <p className="text-xs text-[#434654]">{notificationContent(notification)}</p>
            </div>
            <button onClick={(event) => { event.stopPropagation(); onMarkRead(notification.id); }} aria-label={isVi ? 'Đánh dấu đã đọc' : 'Mark as read'} className="p-1 text-[#0052cc] hover:bg-blue-50 rounded-lg shrink-0">
              <Check className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};