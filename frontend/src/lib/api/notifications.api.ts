import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type NotificationChannel = "in-app" | "email" | "push";

export type NotificationDto = {
  id: string;
  title: string;
  message: string;
  type: string;
  channel: NotificationChannel;
  isRead: boolean;
  createdAt: string;
};

export type NotificationPreferenceDto = {
  channel: NotificationChannel;
  enabled: boolean;
  categories?: Record<string, boolean>;
};

export const notificationsApi = {
  listNotifications: () => throwFeatureNotSupported("notifications.list"),
  markAsRead: (_notificationId: string) => throwFeatureNotSupported("notifications.markAsRead"),
  markAllAsRead: () => throwFeatureNotSupported("notifications.markAllAsRead"),
  deleteNotification: (_notificationId: string) =>
    throwFeatureNotSupported("notifications.delete"),
  getPreferences: () => throwFeatureNotSupported("notifications.preferences.get"),
  updatePreferences: (_input: NotificationPreferenceDto[]) =>
    throwFeatureNotSupported("notifications.preferences.update"),
};
