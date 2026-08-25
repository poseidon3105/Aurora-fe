import { api } from '../../../shared/services/api';
export const notificationService = {
  list: api.notifications,
  unreadCount: api.unreadNotificationsCount,
  markRead: api.markNotificationRead,
  markAllRead: api.markAllNotificationsRead,
  delete: api.deleteNotification,
};
