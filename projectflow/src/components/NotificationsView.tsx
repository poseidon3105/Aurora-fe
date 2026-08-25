import React, { useState } from 'react';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Trash2, 
  ChevronRight, 
  Clock, 
  Layers, 
  MessageSquare, 
  UserCheck 
} from 'lucide-react';
import { AppNotification, Language, ScreenType } from '../types';

interface NotificationsViewProps {
  notifications: AppNotification[];
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: number) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  language,
  onNavigate,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
}) => {
  const isVi = language === 'vi';
  const [filterRead, setFilterRead] = useState<'all' | 'unread'>('all');

  const filtered = notifications.filter((n) => {
    if (filterRead === 'unread') return !n.isRead;
    return true;
  });

  return (
    <div className="space-y-6 pb-24 max-w-4xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button 
          onClick={() => onNavigate('dashboard')} 
          className="hover:text-[#003d9b] transition-colors cursor-pointer"
        >
          {isVi ? 'Trang chủ' : 'Home'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Trung tâm Thông báo' : 'Notification Center'}</span>
      </div>

      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-[#c3c6d6]/60 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#e9edff] text-[#0052cc]">
              <Bell className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#051a3e] tracking-tight">
              {isVi ? 'Thông báo của bạn' : 'Your Notifications'}
            </h1>
          </div>
          <p className="text-xs text-[#576377] mt-1">
            {isVi 
              ? 'Theo dõi phân công công việc, cập nhật tiến độ, bình luận và hoạt động dự án.' 
              : 'Track task assignments, milestone updates, mentions and project activity.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#f1f3ff] p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setFilterRead('all')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${filterRead === 'all' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73]'}`}
            >
              {isVi ? 'Tất cả' : 'All'}
            </button>
            <button
              onClick={() => setFilterRead('unread')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${filterRead === 'unread' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73]'}`}
            >
              {isVi ? 'Chưa đọc' : 'Unread'}
            </button>
          </div>

          <button
            onClick={onMarkAllRead}
            className="p-2 bg-[#e9edff] hover:bg-[#d4e0f8] text-[#003d9b] rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
            title={isVi ? 'Đánh dấu tất cả là đã đọc' : 'Mark all as read'}
          >
            <CheckCheck className="w-4 h-4" />
            <span className="hidden sm:inline">{isVi ? 'Đọc tất cả' : 'Mark all read'}</span>
          </button>
        </div>
      </header>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-[#c3c6d6] p-12 text-center space-y-2">
            <Bell className="w-8 h-8 text-[#737685] mx-auto opacity-50" />
            <h3 className="text-sm font-bold text-[#051a3e]">
              {isVi ? 'Không có thông báo nào' : 'No notifications'}
            </h3>
            <p className="text-xs text-[#737685]">
              {isVi ? 'Bạn đã xem hết tất cả thông báo mới.' : 'You are all caught up!'}
            </p>
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                n.isRead 
                  ? 'bg-white border-[#c3c6d6]/60' 
                  : 'bg-blue-50/50 border-blue-200 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3 flex-1">
                <div className={`p-2 rounded-xl shrink-0 ${n.isRead ? 'bg-[#f1f3ff] text-[#535f73]' : 'bg-[#0052cc] text-white'}`}>
                  <Bell className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-[#051a3e]">{n.title || 'Thông báo'}</h4>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#0052cc]" />
                    )}
                  </div>
                  <p className="text-xs text-[#434654] leading-relaxed">{n.content}</p>
                  <p className="text-[10px] text-[#737685]">
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Vừa xong'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!n.isRead && (
                  <button
                    onClick={() => onMarkRead(n.id)}
                    className="p-1.5 text-[#0052cc] hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                    title={isVi ? 'Đánh dấu đã đọc' : 'Mark as read'}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => onDeleteNotification(n.id)}
                  className="p-1.5 text-[#ba1a1a] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  title={isVi ? 'Xóa thông báo' : 'Delete'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
