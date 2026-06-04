import express from "express";
import { defineSecret } from "firebase-functions/params";
import { onRequest } from "firebase-functions/v2/https";
import OpenAI from "openai";

const openAiKey = defineSecret("OPENAI_API_KEY");

const app = express();
app.use(express.json());

interface CalendarEvent {
  date?: string;
  startTime: string;
  endTime: string;
  title?: string;
  canBeInterrupted?: boolean;
}

interface Activity {
  id?: string;
  date: string;
  startTime: string;
  endTime: string;
  type: "work" | "break";
  breakType: BreakType;
  title?: string;
  description?: string;
  source?: "calendar" | "generated";
  isCompleted?: boolean;
  actualDuration?: number;
  completedAt?: Date;
  canBeInterrupted?: boolean;
  recurring?: boolean;
  dayOfWeek?: number;
}

interface GeneralBreakTemplate {
  title?: string;
  description?: string;
  breakType?: string;
  durationMinutes?: number;
}

type BreakType = "Yoga" | "Walk" | "Stretch" | "Social breaks";

interface BreakRequest {
  events: CalendarEvent[];
  preferences: {
    activities: string[];
    goals: string[];
    frequency: string;
  };
  workStart: string;
  workEnd: string;
}

interface TimeSlot {
  start: number;
  end: number;
}

interface SlimEventForLLM {
  startTime: string;
  endTime: string;
  canBeInterrupted: boolean;
}

const ALLOWED_BREAK_TYPES: BreakType[] = [
  "Yoga",
  "Walk",
  "Stretch",
  "Social breaks",
];

const BREAK_TYPE_ALIASES: Record<string, BreakType> = {
  yoga: "Yoga",
  "yoga break": "Yoga",
  "desk yoga": "Yoga",
  "chair yoga": "Yoga",
  walk: "Walk",
  "walk break": "Walk",
  walking: "Walk",
  "walking break": "Walk",
  stretch: "Stretch",
  stretching: "Stretch",
  "stretch break": "Stretch",
  "posture reset": "Stretch",
  "mobility break": "Stretch",
  "social break": "Social breaks",
  "social breaks": "Social breaks",
};

const BREAK_TYPE_KEYWORDS: { type: BreakType; keywords: string[] }[] = [
  {
    type: "Social breaks",
    keywords: [
      "social",
      "coffee chat",
      "coffee break",
      "tea break",
      "chat",
      "check in",
      "catch up",
      "colleague",
      "coworker",
      "classmate",
      "friend",
      "team break",
      "conversation",
    ],
  },
  {
    type: "Yoga",
    keywords: [
      "yoga",
      "chair yoga",
      "desk yoga",
      "sun salutation",
      "breathing flow",
    ],
  },
  {
    type: "Stretch",
    keywords: [
      "stretch",
      "stretching",
      "mobility",
      "posture",
      "desk reset",
      "shoulder roll",
      "neck roll",
      "wrist",
      "spine",
      "reset break",
    ],
  },
  {
    type: "Walk",
    keywords: [
      "walking",
      "walking break",
      "walk around",
      "pace",
      "paced",
      "steps",
      "walk",
      "stroll",
      "lap",
      "outside",
      "fresh air",
      "corridor",
    ],
  },
];

const normalizeBreakType = (value?: string): BreakType => {
  if (!value) return "Stretch";

  const cleanedValue = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (BREAK_TYPE_ALIASES[cleanedValue]) {
    return BREAK_TYPE_ALIASES[cleanedValue];
  }

  const found = ALLOWED_BREAK_TYPES.find(
    (type) => type.toLowerCase() === cleanedValue,
  );

  if (found) return found;

  const keywordMatch = BREAK_TYPE_KEYWORDS.find(({ keywords }) =>
    keywords.some((keyword) => cleanedValue.includes(keyword)),
  );

  return keywordMatch?.type || "Stretch";
};

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getCurrentWeekMonday = (date: Date) => {
  const dayOfWeek = date.getDay();
  const mondayOffset = dayOfWeek === 0 ? 1 : 1 - dayOfWeek;
  const monday = new Date(date);
  monday.setDate(date.getDate() + mondayOffset);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const getThreeWeekdayDates = (date: Date) => {
  const monday = getCurrentWeekMonday(date);
  const dates: string[] = [];

  for (let week = 0; week < 3; week++) {
    for (let day = 0; day < 5; day++) {
      const currentDate = new Date(monday);
      currentDate.setDate(monday.getDate() + week * 7 + day);
      dates.push(formatDate(currentDate));
    }
  }

  return dates;
};

const getMinutes = (timeStr: string) => {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + (m || 0);
};

const toIsoForLocalDateTime = (date: string, minutes: number) => {
  const hours = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const mins = (minutes % 60).toString().padStart(2, "0");
  return `${date}T${hours}:${mins}:00`;
};

const getTimeParts = (isoString: string) => {
  const match = isoString.match(/T(\d{2}):(\d{2})/);
  if (!match) {
    return null;
  }

  return {
    hours: Number(match[1]),
    minutes: Number(match[2]),
  };
};

const getDateFromEvent = (event: CalendarEvent) => {
  if (event.date) {
    return event.date;
  }

  const isoDateMatch = event.startTime.match(/^(\d{4}-\d{2}-\d{2})T/);
  return isoDateMatch?.[1];
};

const isEventInterruptible = (event: CalendarEvent) =>
  event.canBeInterrupted === true;

const getClockTimeForPrompt = (value: string) => {
  const parts = getTimeParts(value);
  if (parts) {
    const hh = parts.hours.toString().padStart(2, "0");
    const mm = parts.minutes.toString().padStart(2, "0");
    return `${hh}:${mm}`;
  }

  const clockMatch = value.match(/\b(\d{2}:\d{2})\b/);
  return clockMatch?.[1] || value;
};

const parseDailyBreakCount = (frequency?: string) => {
  const parsed = parseInt((frequency || "").replace(/\D/g, ""), 10);
  return parsed === 1 || parsed === 2 || parsed === 3 ? parsed : 2;
};

const getTargetOffsets = (workDuration: number, count: number) => {
  const maxStart = Math.max(workDuration - 15, 30);
  const offsets: number[] = [];

  while (offsets.length < count) {
    const evenlySpaced = Math.round(
      ((offsets.length + 1) * workDuration) / (count + 1),
    );
    const bounded = Math.max(30, Math.min(evenlySpaced, maxStart));

    if (!offsets.includes(bounded)) {
      offsets.push(bounded);
    } else {
      offsets.push(Math.min(bounded + offsets.length * 10, maxStart));
    }
  }

  return offsets.slice(0, count).sort((a, b) => a - b);
};

const getActivityPool = (preferredActivities: string[], dateIndex: number) => {
  const baseActivities = preferredActivities.length > 0
    ? preferredActivities
    : ["Stretch", "Walk", "Yoga", "Social breaks"];
  const withFallbacks = [
    ...baseActivities,
    "Stretch",
    "Walk",
    "Yoga",
    "Social breaks",
  ];
  const uniqueActivities = withFallbacks.filter((activity, index, array) => {
    const type = normalizeBreakType(activity);
    return index === array.findIndex((item) => normalizeBreakType(item) === type);
  });

  if (uniqueActivities.length === 0) {
    return ["Stretch", "Walk", "Yoga", "Social breaks"];
  }

  const rotation = dateIndex % uniqueActivities.length;
  return [
    ...uniqueActivities.slice(rotation),
    ...uniqueActivities.slice(0, rotation),
  ];
};

const overlapsExistingBreak = (
  startMins: number,
  duration: number,
  existingSlots: TimeSlot[],
) =>
  existingSlots.some(
    (slot) => startMins < slot.end && startMins + duration > slot.start,
  );

const roundToFiveMinutes = (minutes: number) =>
  Math.round(minutes / 5) * 5;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const mergeTimeSlots = (slots: TimeSlot[]) => {
  if (slots.length === 0) {
    return [];
  }

  const sorted = [...slots].sort((a, b) => a.start - b.start);
  const merged: TimeSlot[] = [sorted[0]];

  for (let index = 1; index < sorted.length; index++) {
    const current = sorted[index];
    const last = merged[merged.length - 1];

    if (current.start <= last.end) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push({ ...current });
    }
  }

  return merged;
};

const getBlockedEventSlotsForDate = (events: CalendarEvent[], date: string): TimeSlot[] =>
  events
    .filter((event) => getDateFromEvent(event) === date && !isEventInterruptible(event))
    .map((event) => {
      const start = getTimeParts(event.startTime);
      const end = getTimeParts(event.endTime);

      if (!start || !end) {
        return null;
      }

      return {
        start: start.hours * 60 + start.minutes,
        end: end.hours * 60 + end.minutes,
      };
    })
    .filter((slot): slot is TimeSlot => slot !== null && slot.end > slot.start);

const getAvailableGaps = (
  workStartMins: number,
  workEndMins: number,
  blockedSlots: TimeSlot[],
) => {
  const mergedBlocked = mergeTimeSlots(
    blockedSlots
      .map((slot) => ({
        start: clamp(slot.start, workStartMins, workEndMins),
        end: clamp(slot.end, workStartMins, workEndMins),
      }))
      .filter((slot) => slot.end > slot.start),
  );

  const gaps: TimeSlot[] = [];
  let cursor = workStartMins;

  mergedBlocked.forEach((slot) => {
    if (slot.start > cursor) {
      gaps.push({ start: cursor, end: slot.start });
    }
    cursor = Math.max(cursor, slot.end);
  });

  if (cursor < workEndMins) {
    gaps.push({ start: cursor, end: workEndMins });
  }

  return gaps;
};

const findStartForBreak = (
  targetStart: number,
  gaps: TimeSlot[],
  existingBreakSlots: TimeSlot[],
  duration: number,
) => {
  const roundedTarget = roundToFiveMinutes(targetStart);

  for (let shift = 0; shift <= 120; shift += 5) {
    const candidates = shift === 0
      ? [roundedTarget]
      : [roundedTarget + shift, roundedTarget - shift];

    for (const candidate of candidates) {
      const fitsGap = gaps.some(
        (gap) => candidate >= gap.start && candidate + duration <= gap.end,
      );

      if (!fitsGap) {
        continue;
      }

      if (!overlapsExistingBreak(candidate, duration, existingBreakSlots)) {
        return candidate;
      }
    }
  }

  return null;
};

const buildBreakDescription = (activityName: string, goals: string[]) => {
  const goalsText =
    goals.length > 0
      ? goals.join(", ").toLowerCase()
      : "general wellness";

  return `Take a short ${activityName.toLowerCase()} break to support ${goalsText}.`;
};

const buildFallbackGeneralBreaks = (
  preferences: BreakRequest["preferences"],
): GeneralBreakTemplate[] => {
  const activityPool = getActivityPool(preferences.activities, 0).slice(0, 4);

  return activityPool.map((activityName) => ({
    breakType: normalizeBreakType(activityName),
    title: `${activityName} Break`,
    description: buildBreakDescription(activityName, preferences.goals),
    durationMinutes: 10,
  }));
};

const parseLLMBreakTemplateArray = (content: string): GeneralBreakTemplate[] => {
  const trimmed = content.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) {
    throw new Error("LLM output is not a raw JSON array");
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) {
      throw new Error("LLM output JSON is not an array");
    }

    return parsed as GeneralBreakTemplate[];
  } catch {
    throw new Error("Failed to parse LLM JSON output");
  }
};

const normalizeGeneralBreakTemplates = (
  templates: GeneralBreakTemplate[] | undefined,
  preferences: BreakRequest["preferences"],
) => {
  const normalized = (templates || [])
    .map((template) => {
      const breakType = normalizeBreakType(
        [template.breakType, template.title, template.description]
          .filter(Boolean)
          .join(" "),
      );
      const duration = clamp(
        Number.isFinite(template.durationMinutes)
          ? Number(template.durationMinutes)
          : 10,
        5,
        15,
      );
      const activityName = breakType === "Social breaks" ? "Social" : breakType;

      return {
        breakType,
        title: template.title?.trim() || `${activityName} Break`,
        description:
          template.description?.trim() ||
          buildBreakDescription(activityName, preferences.goals),
        durationMinutes: roundToFiveMinutes(duration),
      };
    })
    .filter((template) => template.durationMinutes >= 5);

  if (normalized.length > 0) {
    return normalized;
  }

  return normalizeGeneralBreakTemplates(
    buildFallbackGeneralBreaks(preferences),
    preferences,
  );
};

const injectGeneralBreaksIntoSchedule = (
  templates: GeneralBreakTemplate[],
  events: CalendarEvent[],
  scheduleDates: string[],
  preferences: BreakRequest["preferences"],
  workStart: string,
  workEnd: string,
): Activity[] => {
  const dailyBreakCount = parseDailyBreakCount(preferences.frequency);
  const workStartMins = getMinutes(workStart);
  const workEndMins = getMinutes(workEnd);
  const workDuration = workEndMins - workStartMins;

  if (workDuration <= 0 || templates.length === 0) {
    return [];
  }

  const scheduledBreaks: Activity[] = [];

  scheduleDates.forEach((date, dateIndex) => {
    const blockedSlots = getBlockedEventSlotsForDate(events, date);
    const gaps = getAvailableGaps(workStartMins, workEndMins, blockedSlots);

    if (gaps.length === 0) {
      // No room inside work hours: schedule exactly one after-work break.
      const chosenTemplate = templates[dateIndex % templates.length];
      if (!chosenTemplate) {
        return;
      }

      const duration = clamp(
        Number(chosenTemplate.durationMinutes) || 10,
        5,
        15,
      );
      const latestStartInDay = Math.max(0, 24 * 60 - duration);
      const defaultAfterWorkStart = roundToFiveMinutes(workEndMins + 15);
      const slotStart = clamp(
        defaultAfterWorkStart,
        workEndMins,
        latestStartInDay,
      );

      // If workEnd is already at the end of day, skip impossible after-work slot.
      if (slotStart + duration > 24 * 60) {
        return;
      }

      const slotEnd = slotStart + duration;
      const breakType = normalizeBreakType(chosenTemplate.breakType);

      scheduledBreaks.push({
        date,
        startTime: toIsoForLocalDateTime(date, slotStart),
        endTime: toIsoForLocalDateTime(date, slotEnd),
        breakType,
        title: chosenTemplate.title || `${breakType} Break`,
        description:
          chosenTemplate.description ||
          buildBreakDescription(breakType, preferences.goals),
        type: "break",
        source: "generated",
        isCompleted: false,
      });
      return;
    }

    const offsets = getTargetOffsets(workDuration, dailyBreakCount);
    const usedTypes = new Set<BreakType>();
    const existingBreakSlots: TimeSlot[] = [];

    for (let breakIndex = 0; breakIndex < dailyBreakCount; breakIndex++) {
      const targetStart = workStartMins + offsets[breakIndex];
      const dayTemplateRotation = templates
        .slice((dateIndex + breakIndex) % templates.length)
        .concat(templates.slice(0, (dateIndex + breakIndex) % templates.length));

      const chosenTemplate =
        dayTemplateRotation.find(
          (template) => !usedTypes.has(normalizeBreakType(template.breakType)),
        ) || dayTemplateRotation[0];

      if (!chosenTemplate) {
        continue;
      }

      const duration = clamp(
        Number(chosenTemplate.durationMinutes) || 10,
        5,
        15,
      );
      const slotStart = findStartForBreak(
        targetStart,
        gaps,
        existingBreakSlots,
        duration,
      );

      if (slotStart === null) {
        continue;
      }

      const slotEnd = slotStart + duration;
      const breakType = normalizeBreakType(chosenTemplate.breakType);

      existingBreakSlots.push({ start: slotStart, end: slotEnd });
      usedTypes.add(breakType);

      scheduledBreaks.push({
        date,
        startTime: toIsoForLocalDateTime(date, slotStart),
        endTime: toIsoForLocalDateTime(date, slotEnd),
        breakType,
        title: chosenTemplate.title || `${breakType} Break`,
        description:
          chosenTemplate.description ||
          buildBreakDescription(breakType, preferences.goals),
        type: "break",
        source: "generated",
        isCompleted: false,
      });
    }
  });

  return scheduledBreaks.sort((a, b) =>
    `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`),
  );
};

const createLLMTimeoutError = (timeoutMs: number) => {
  const timeoutError = new Error(`LLM request timed out after ${timeoutMs}ms`);
  timeoutError.name = "LLMTimeoutError";
  return timeoutError;
};

const withTimeout = async <T>(
  promise: Promise<T>,
  timeoutMs: number,
): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(createLLMTimeoutError(timeoutMs)), timeoutMs);
    });

    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};

app.post("/generateBreaks", async (req, res) => {
  try {
    const { events, preferences, workStart, workEnd } = req.body as BreakRequest;

    if (!preferences || !workStart || !workEnd) {
      res.status(400).json({
        error: "Missing required fields",
      });
      return;
    }

    const safeEvents = Array.isArray(events) ? events : [];
    const normalizedEvents: CalendarEvent[] = safeEvents.map((event) => ({
      ...event,
      canBeInterrupted: event.canBeInterrupted === true,
    }));
    const today = new Date();
    const scheduleDates = getThreeWeekdayDates(today);
    const dailyBreakCount = parseDailyBreakCount(preferences.frequency);

    const activitiesStr =
      preferences.activities.length > 0
        ? preferences.activities.join(", ")
        : "Any";
    const goalsStr =
      preferences.goals.length > 0
        ? preferences.goals.join(", ")
        : "General wellness";
    const slimEventsForLLM: SlimEventForLLM[] = normalizedEvents
      .slice(0, 40)
      .map((event) => ({
        startTime: getClockTimeForPrompt(event.startTime),
        endTime: getClockTimeForPrompt(event.endTime),
        canBeInterrupted: event.canBeInterrupted === true,
      }));

    const openai = new OpenAI({
      apiKey: openAiKey.value(),
    });

    const llmTimeoutMs = 18000;
    let generalBreakTemplates: GeneralBreakTemplate[] = [];
    let warning: string | undefined;
    let partial = false;

    try {
      const completion = await withTimeout(
        openai.chat.completions.create({
          model: "gpt-4.1-mini",
          temperature: 0.2,
          max_tokens: 220,
          messages: [
            {
              role: "system",
              content:
                "You generate concise active-break templates. Return only a raw JSON array. No markdown or extra text.",
            },
            {
              role: "user",
              content:
                `Return 3-5 optimal break templates based on available time gaps.\n` +
                `Output final result only.\n\n` +
                `workStart=${workStart}, workEnd=${workEnd}, desiredBreaksPerDay=${dailyBreakCount}\n` +
                `preferredActivities=${activitiesStr}\n` +
                `goals=${goalsStr}\n` +
                `events=${JSON.stringify(slimEventsForLLM)}\n\n` +
                "Output format:\n" +
                '[{"title":"...","description":"...","breakType":"Yoga|Walk|Stretch|Social breaks","durationMinutes":10}]\n' +
                "Rules:\n" +
                "1) No preamble, no postamble, no markdown\n" +
                "2) breakType must be exactly one of: Yoga, Walk, Stretch, Social breaks\n" +
                "3) durationMinutes must be 5-15\n" +
                "4) Keep titles/descriptions brief\n" +
                "5) Strict interruptibility rule: only calendar events with canBeInterrupted=true are interruptible\n" +
                "6) If canBeInterrupted is false or missing, treat the event as non-interruptible and do not place a break inside that event window\n",
            },
          ],
        }),
        llmTimeoutMs,
      );

      const content = completion.choices[0].message.content || "[]";
      const parsed = parseLLMBreakTemplateArray(content);
      generalBreakTemplates = normalizeGeneralBreakTemplates(
        parsed,
        preferences,
      );
    } catch (llmError: unknown) {
      partial = true;
      warning =
        llmError instanceof Error && llmError.name === "LLMTimeoutError"
          ? "LLM timed out. Returned schedule generated from fallback templates."
          : "LLM failed. Returned schedule generated from fallback templates.";
      generalBreakTemplates = normalizeGeneralBreakTemplates(undefined, preferences);
    }

    const scheduledBreaks = injectGeneralBreaksIntoSchedule(
      generalBreakTemplates,
      normalizedEvents,
      scheduleDates,
      preferences,
      workStart,
      workEnd,
    );

    if (scheduledBreaks.length === 0) {
      const details = warning
        ? `${warning} No valid break slots found between ${workStart} and ${workEnd}.`
        : `No valid break slots found between ${workStart} and ${workEnd}.`;

      res.status(504).json({
        error: "Unable to generate scheduled breaks",
        details,
        partial: true,
        breaks: [],
      });
      return;
    }

    res.json({
      breaks: scheduledBreaks,
      partial,
      warning,
    });
  } catch (error: unknown) {
    console.error("Error generating breaks:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      error: "Failed to generate breaks",
      details: message,
    });
  }
});

app.post("/generateSchedule", async (req, res) => {
  try {
    const { goal, daysPerWeek, level } = req.body;

    const openai = new OpenAI({
      apiKey: openAiKey.value(),
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.5,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are a professional " + "fitness coach. Return JSON.",
        },
        {
          role: "user",
          content:
            `Plan for: ${goal}, ` + `${daysPerWeek} days, ${level} level.`,
        },
      ],
    });

    const body = completion.choices[0].message.content || "{}";
    res.json(JSON.parse(body));
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({
      error: "Failed to generate schedule",
    });
  }
});

export const api = onRequest({ secrets: [openAiKey], timeoutSeconds: 120 }, app);
