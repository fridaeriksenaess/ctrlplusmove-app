import * as Calendar from "expo-calendar";
import { useState } from "react";
import { Platform } from "react-native";

export type CalendarEvent = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  type: "work";
  source: "calendar";
  canBeInterrupted?: boolean;
};

export function useCalendarSync() {
  const [syncedEvents, setSyncedEvents] = useState<CalendarEvent[]>([]);
  const [isSynced, setIsSynced] = useState<boolean>(false);

  const updateEventInterrupted = (eventId: string, canBeInterrupted: boolean) => {
    setSyncedEvents((prev) =>
      prev.map((event) =>
        event.id === eventId ? { ...event, canBeInterrupted } : event
      )
    );
  };

  const syncCalendar = async (workStart: string, workEnd: string) => {
    if (Platform.OS === "web") return 0;

    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      if (status !== "granted") return 0;

      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const calendarIds = calendars.map((cal) => cal.id);
      if (calendarIds.length === 0) return 0;

      // 1. Calculate Date Range (Current Monday to Friday of +2 weeks)
      const now = new Date();
      const currentDay = now.getDay();

      // Get current week's Monday
      const diffToMonday = currentDay === 0 ? 1 : 1 - currentDay;
      const startDate = new Date(now);
      startDate.setDate(now.getDate() + diffToMonday);
      startDate.setHours(0, 0, 0, 0);

      // Get Friday of the week 3 weeks from now (+14 days from Monday)
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 14);
      // Move forward to the next Friday if not already Friday
      while (endDate.getDay() !== 5) {
        endDate.setDate(endDate.getDate() + 1);
      }
      endDate.setHours(23, 59, 59, 999);

      const events = await Calendar.getEventsAsync(calendarIds, startDate, endDate);

      // 2. Helper to convert "HH:mm" to a comparable integer (minutes from midnight)
      const getMinutes = (timeStr: string) => {
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + (m || 0);
      };

      const workStartMins = getMinutes(workStart);
      const workEndMins = getMinutes(workEnd);

      // 3. Filter by overlap with Work Hours AND Weekdays, clamp to work window
      const filtered: CalendarEvent[] = events
        .filter((e) => {
          // Skip all-day events
          if (e.allDay) return false;

          const eventStart = new Date(e.startDate);
          const eventEnd = new Date(typeof e.endDate === "string" ? e.endDate : e.endDate.toISOString());
          const day = eventStart.getDay();

          // Remove Weekends (0 = Sunday, 6 = Saturday)
          if (day === 0 || day === 6) return false;

          // Keep events that overlap with work hours
          const eventStartMins = eventStart.getHours() * 60 + eventStart.getMinutes();
          const eventEndMins = eventEnd.getHours() * 60 + eventEnd.getMinutes();
          return eventStartMins < workEndMins && eventEndMins > workStartMins;
        })
        .map((e) => {
          const eventStart = new Date(typeof e.startDate === "string" ? e.startDate : e.startDate.toISOString());
          const eventEnd = new Date(typeof e.endDate === "string" ? e.endDate : e.endDate.toISOString());
          const eventStartMins = eventStart.getHours() * 60 + eventStart.getMinutes();
          const eventEndMins = eventEnd.getHours() * 60 + eventEnd.getMinutes();

          // Clamp start time to workStart if it's earlier
          let clampedStart: string;
          if (eventStartMins < workStartMins) {
            const clamped = new Date(eventStart);
            clamped.setHours(Math.floor(workStartMins / 60), workStartMins % 60, 0, 0);
            clampedStart = clamped.toISOString();
          } else {
            clampedStart = typeof e.startDate === "string" ? e.startDate : e.startDate.toISOString();
          }

          // Clamp end time to workEnd if it exceeds it
          let clampedEnd: string;
          if (eventEndMins > workEndMins) {
            const clamped = new Date(eventEnd);
            clamped.setHours(Math.floor(workEndMins / 60), workEndMins % 60, 0, 0);
            clampedEnd = clamped.toISOString();
          } else {
            clampedEnd = typeof e.endDate === "string" ? e.endDate : e.endDate.toISOString();
          }

          // Preserve canBeInterrupted state from existing events
          const existingEvent = syncedEvents.find((se) => se.id === e.id);
          const canBeInterrupted = existingEvent?.canBeInterrupted ?? false;

          return {
            id: e.id,
            title: e.title || "Untitled",
            startDate: clampedStart,
            endDate: clampedEnd,
            type: "work" as const,
            source: "calendar" as const,
            canBeInterrupted,
          };
        });

      setSyncedEvents(filtered);
      setIsSynced(true);
      return filtered.length;
    } catch (error) {
      console.error("Calendar Sync Error:", error);
      return 0;
    }
  };

  return { syncedEvents, isSynced, syncCalendar, updateEventInterrupted };
}
