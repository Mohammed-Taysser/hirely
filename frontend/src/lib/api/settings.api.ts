import { getCurrentUserApi, updateUserApi } from "@/lib/api/users.api";
import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type UserSettingsDto = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  notifications?: Record<string, boolean | number>;
};

export const settingsApi = {
  getCurrentUser: getCurrentUserApi,
  updateUser: updateUserApi,
  getNotificationSettings: () => throwFeatureNotSupported("settings.notifications.get"),
  updateNotificationSettings: (_input: UserSettingsDto) =>
    throwFeatureNotSupported("settings.notifications.update"),
};
