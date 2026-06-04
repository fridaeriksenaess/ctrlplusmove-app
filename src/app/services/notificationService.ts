import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { Activity } from "../types/schedule";
import { parseActivityStart } from "../utils/activityTimeUtils";

const BREAK_REMINDER_TYPE = "break-reminder";
const BREAK_REMINDER_CHANNEL_ID = "break-reminders";

export const DEFAULT_REMINDER_MINUTES = 5;

let notificationHandlerConfigured = false;

const isNotificationPermissionGranted = (
  permissions: Notifications.NotificationPermissionsStatus,
) => {
  const iosStatus = permissions.ios?.status;

  return (
    permissions.granted ||
    iosStatus === Notifications.IosAuthorizationStatus.AUTHORIZED ||
    iosStatus === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
};

const getScheduledBreakReminders = async () => {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  return scheduledNotifications.filter(
    (notification) => notification.content.data?.type === BREAK_REMINDER_TYPE,
  );
};

export const configureNotifications = () => {
  if (notificationHandlerConfigured) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  notificationHandlerConfigured = true;
};

export const registerForBreakNotifications = async () => {
  configureNotifications();

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(BREAK_REMINDER_CHANNEL_ID, {
      name: "Break reminders",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
    });
  }

  const currentPermissions = await Notifications.getPermissionsAsync();
  if (isNotificationPermissionGranted(currentPermissions)) {
    return true;
  }

  const requestedPermissions = await Notifications.requestPermissionsAsync();
  return isNotificationPermissionGranted(requestedPermissions);
};

export const cancelAllBreakReminders = async () => {
  const scheduledBreakReminders = await getScheduledBreakReminders();

  await Promise.all(
    scheduledBreakReminders.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(notification.identifier),
    ),
  );
};

export const cancelBreakReminder = async (activityId: string) => {
  const scheduledBreakReminders = await getScheduledBreakReminders();

  await Promise.all(
    scheduledBreakReminders
      .filter((notification) => notification.content.data?.activityId === activityId)
      .map((notification) =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier),
      ),
  );
};

export const scheduleBreakReminders = async (
  activities: Activity[],
  reminderMinutes = DEFAULT_REMINDER_MINUTES,
) => {
  const notificationsAllowed = await registerForBreakNotifications();
  if (!notificationsAllowed) return;

  await cancelAllBreakReminders();

  const now = new Date();
  const futureBreaks = activities
    .filter((activity) => activity.type === "break" && !activity.isCompleted)
    .filter((activity) => {
      const breakStart = parseActivityStart(activity);
      return !Number.isNaN(breakStart.getTime()) && breakStart.getTime() > now.getTime();
    })
    .sort(
      (a, b) => parseActivityStart(a).getTime() - parseActivityStart(b).getTime(),
    );

  await Promise.all(
    futureBreaks.map(async (activity) => {
      const breakStart = parseActivityStart(activity);
      const reminderAt = new Date(
        breakStart.getTime() - reminderMinutes * 60 * 1000,
      );
      const triggerDate =
        reminderAt.getTime() > now.getTime()
          ? reminderAt
          : new Date(now.getTime() + 5000);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: activity.title || "Upcoming break",
          body: activity.description || "Your next active break is starting soon.",
          sound: "default",
          data: {
            type: BREAK_REMINDER_TYPE,
            activityId: activity.id || "",
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId:
            Platform.OS === "android" ? BREAK_REMINDER_CHANNEL_ID : undefined,
        },
      });
    }),
  );
};
