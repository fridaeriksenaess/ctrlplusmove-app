import { Activity } from "../types/schedule";

const parseLocalWallClockDateTime = (dateStr: string, timeStr: string): Date => {
  // Extract hours and minutes from strings like "12:05" or "2026-03-24T12:05:00"
  const timeMatch = timeStr.match(/(\d{2}):(\d{2})/);
  if (!timeMatch) return new Date();

  const [, hours, minutes] = timeMatch;
  const [year, month, day] = dateStr.split("-").map(Number);

  // Creates a Date object in the user's local timezone (Month is 0-indexed)
  return new Date(year, month - 1, day, Number(hours), Number(minutes), 0, 0);
};

export function parseTime(timeStr: string, date: string): Date {
  if (!timeStr) return new Date();

  // If it's a full ISO string with UTC 'Z', use standard constructor
  if (timeStr.endsWith("Z")) {
    return new Date(timeStr);
  }

  // Otherwise, manually construct to ensure local time accuracy
  return parseLocalWallClockDateTime(date, timeStr);
}

export function parseActivityStart(activity: Activity): Date {
  return parseTime(activity.startTime, activity.date);
}

export function parseActivityEnd(activity: Activity): Date {
  return parseTime(activity.endTime, activity.date);
}

export function getDurationSeconds(activity: Activity): number {
  const start = parseActivityStart(activity);
  const end = parseActivityEnd(activity);
  const diffMs = end.getTime() - start.getTime();
  return Math.max(diffMs / 1000, 60);
}

export function formatActivityTime(value: string, date: string): string {
  const parsed = parseTime(value, date);
  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatActivityTimeRange(activity: Activity): string {
  return `${formatActivityTime(activity.startTime, activity.date)} - ${formatActivityTime(
    activity.endTime,
    activity.date,
  )}`;
}

export function formatActivityDate(activity: Activity): string {
  const parsed = parseActivityStart(activity);
  return parsed.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
