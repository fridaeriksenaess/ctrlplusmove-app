import { CalendarEvent } from "../hooks/useCalendarSync";
import { Activity, BreakType, Preferences } from "../types/schedule";

type ManualSessionInput = {
    title: string;
    startTime: string;
    endTime: string;
    day: string;
};

type ValidationInput = {
    syncedEvents: CalendarEvent[];
    manualSessions: CalendarEvent[];
    preferences: Preferences;
    workStart: string;
    workEnd: string;
};

type TimeSlot = {
    start: number;
    end: number;
};

const isStrictlyInterruptible = (value: unknown) => value === true;

const ALLOWED_BREAK_TYPES: BreakType[] = [
    "Yoga",
    "Walk",
    "Stretch",
    "Social breaks",
];

const DEFAULT_BREAK_ACTIVITY_POOL = [
    "Stretch",
    "Walk",
    "Yoga",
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
    socialbreaks: "Social breaks",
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
            "walking meeting",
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

export const normalizeBreakType = (value?: string): BreakType => {
    if (!value) return "Stretch";

    const trimmed = value.trim();
    if (ALLOWED_BREAK_TYPES.includes(trimmed as BreakType)) {
        return trimmed as BreakType;
    }

    const normalized = trimmed
        .toLowerCase()
        .replace(/[^a-z\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    if (BREAK_TYPE_ALIASES[normalized]) {
        return BREAK_TYPE_ALIASES[normalized];
    }

    const keywordMatch = BREAK_TYPE_KEYWORDS.find(({ keywords }) =>
        keywords.some((keyword) => normalized.includes(keyword))
    );

    return keywordMatch?.type || "Stretch";
};

export const isValidTime = (value: string) => {
    if (!/^\d{2}:\d{2}$/.test(value)) return false;
    const [hours, minutes] = value.split(":").map(Number);
    return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
};

export const toMinutes = (value: string) => {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
};

const toLocalDateTimeString = (date: string, minutes: number) => {
    const hours = Math.floor(minutes / 60)
        .toString()
        .padStart(2, "0");
    const mins = (minutes % 60)
        .toString()
        .padStart(2, "0");
    return `${date}T${hours}:${mins}:00`;
};

export const extractTimeFromISO = (timeStr: string): string => {
    if (timeStr.includes('T')) {
        const match = timeStr.match(/T(\d{2}:\d{2})/);
        return match ? match[1] : '09:00';
    }
    return timeStr;
};

const formatDate = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const getCurrentWeekMonday = (now = new Date()) => {
    const monday = new Date(now);
    const diffToMonday = now.getDay() === 0 ? 1 : 1 - now.getDay();
    monday.setDate(now.getDate() + diffToMonday);
    monday.setHours(0, 0, 0, 0);
    return monday;
};

const toIsoForLocalDateTime = (date: string, minutes: number) =>
    toLocalDateTimeString(date, minutes);

export const getThreeWeekdayDates = (now = new Date()) => {
    const monday = getCurrentWeekMonday(now);
    const dates: string[] = [];

    for (let week = 0; week < 3; week++) {
        for (let day = 0; day < 5; day++) {
            const currentDate = new Date(monday);
            currentDate.setDate(monday.getDate() + (week * 7) + day);
            dates.push(formatDate(currentDate));
        }
    }

    return dates;
};

const getBreakDedupKey = (activity: Activity) =>
    [
        activity.date,
        activity.startTime,
        activity.endTime,
        normalizeBreakType(
            [activity.breakType, activity.title, activity.description]
                .filter(Boolean)
                .join(" ")
        ),
    ].join("|");

const getBreakUniquenessKey = (activity: Activity) =>
    normalizeBreakType(
        [activity.breakType, activity.title, activity.description]
            .filter(Boolean)
            .join(" ")
    );

const getActivityPool = (preferredActivities: string[], dateIndex: number) => {
    const baseActivities = preferredActivities.length > 0
        ? preferredActivities
        : DEFAULT_BREAK_ACTIVITY_POOL;
    const withFallbacks = [...baseActivities, ...DEFAULT_BREAK_ACTIVITY_POOL];
    const uniqueActivities = withFallbacks.filter((activity, index, array) => {
        const type = normalizeBreakType(activity);
        return index === array.findIndex((item) => normalizeBreakType(item) === type);
    });

    if (uniqueActivities.length === 0) {
        return DEFAULT_BREAK_ACTIVITY_POOL;
    }

    const rotation = dateIndex % uniqueActivities.length;
    return [
        ...uniqueActivities.slice(rotation),
        ...uniqueActivities.slice(0, rotation),
    ];
};

export const dedupeBreaksWithinDay = (breaks: Activity[]): Activity[] => {
    const seenByDate = new Map<string, { entries: Set<string>; types: Set<string> }>();

    return breaks.filter((breakItem) => {
        if (!breakItem.date) return false;

        const entryKey = getBreakDedupKey(breakItem);
        const typeKey = getBreakUniquenessKey(breakItem);
        const seen = seenByDate.get(breakItem.date) || {
            entries: new Set<string>(),
            types: new Set<string>(),
        };

        if (seen.entries.has(entryKey) || seen.types.has(typeKey)) {
            return false;
        }

        seen.entries.add(entryKey);
        seen.types.add(typeKey);
        seenByDate.set(breakItem.date, seen);
        return true;
    });
};

export const canGeneratePlan = ({
    preferences,
    workStart,
    workEnd,
}: ValidationInput) => {
    if (preferences.activities.length === 0) return false;
    if (preferences.goals.length === 0) return false;
    if (!preferences.frequency) return false;
    if (!isValidTime(workStart) || !isValidTime(workEnd)) return false;
    if (toMinutes(workStart) >= toMinutes(workEnd)) return false;

    return true;
};

export const createManualSessionEvent = (
    session: ManualSessionInput,
    now = new Date()
): CalendarEvent | null => {
    const dayIndex = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].indexOf(session.day);
    if (dayIndex === -1) return null;

    const monday = getCurrentWeekMonday(now);

    const eventDate = new Date(monday);
    eventDate.setDate(monday.getDate() + dayIndex);

    const [sh, sm] = session.startTime.split(":").map(Number);
    const start = new Date(eventDate);
    start.setHours(sh, sm, 0, 0);

    const [eh, em] = session.endTime.split(":").map(Number);
    const end = new Date(eventDate);
    end.setHours(eh, em, 0, 0);

    return {
        id: `manual-${session.day}-${session.title}-${start.getTime()}`,
        title: session.title,
        startDate: toLocalDateTimeString(formatDate(eventDate), sh * 60 + sm),
        endDate: toLocalDateTimeString(formatDate(eventDate), eh * 60 + em),
        type: "work",
        source: "calendar",
        canBeInterrupted: false
    };
};

export const createManualSessionActivity = (
    session: ManualSessionInput,
    date: string
): Activity | null => {
    if (!isValidTime(session.startTime) || !isValidTime(session.endTime)) return null;
    if (toMinutes(session.startTime) >= toMinutes(session.endTime)) return null;

    const start = new Date(`${date}T${session.startTime}:00`);

    return {
        id: `manual-${date}-${session.title}-${start.getTime()}`,
        date,
        startTime: toLocalDateTimeString(date, toMinutes(session.startTime)),
        endTime: toLocalDateTimeString(date, toMinutes(session.endTime)),
        title: session.title,
        type: "work",
        isCompleted: false,
        recurring: false,
        canBeInterrupted: false,
    };
};

export const normalizeScheduleEvents = (
    syncedEvents: CalendarEvent[],
    manualSessions: CalendarEvent[],
    now = new Date()
): Activity[] => {
    const normalizedCalendar: Activity[] = syncedEvents.map((e) => ({
        date: formatDate(new Date(e.startDate)),
        startTime: e.startDate,
        endTime: e.endDate,
        title: e.title || "Untitled",
        type: "work",
        source: "calendar",
        isCompleted: false,
        recurring: false,
        canBeInterrupted: isStrictlyInterruptible(e.canBeInterrupted),
    }));

    const normalizedManual: Activity[] = manualSessions.flatMap((e) => {
        const originalStart = new Date(e.startDate);
        const originalEnd = new Date(e.endDate);
        const currentWeekMonday = getCurrentWeekMonday(now);
        const originalWeekMonday = getCurrentWeekMonday(originalStart);
        const dayOffset =
            Math.round(
                (originalWeekMonday.getTime() - currentWeekMonday.getTime()) /
                (1000 * 60 * 60 * 24)
            ) +
            (originalStart.getDay() === 0 ? 6 : originalStart.getDay() - 1);

        return Array.from({ length: 3 }, (_, weekOffset) => {
            const targetDate = new Date(currentWeekMonday);
            targetDate.setDate(currentWeekMonday.getDate() + dayOffset + (weekOffset * 7));

            const start = new Date(targetDate);
            start.setHours(
                originalStart.getHours(),
                originalStart.getMinutes(),
                0,
                0
            );

            const end = new Date(targetDate);
            end.setHours(
                originalEnd.getHours(),
                originalEnd.getMinutes(),
                0,
                0
            );

            return {
                date: formatDate(start),
                startTime: toLocalDateTimeString(formatDate(start), start.getHours() * 60 + start.getMinutes()),
                endTime: toLocalDateTimeString(formatDate(end), end.getHours() * 60 + end.getMinutes()),
                title: e.title || "Untitled",
                type: "work",
                source: "calendar",
                isCompleted: false,
                recurring: false,
                canBeInterrupted: isStrictlyInterruptible(e.canBeInterrupted),
            };
        });
    });

    return [...normalizedCalendar, ...normalizedManual];
};

export const makeRecurringBreaks = (breaks: Activity[]): Activity[] =>
    breaks.map((b) => ({
        ...b,
        recurring: true,
        dayOfWeek: new Date(b.date + "T12:00:00").getDay(),
    }));

export const ensureThreeWeekBreakCoverage = (
    breaks: Activity[],
    sourceActivities: Activity[],
    preferences: Preferences,
    workStart: string,
    workEnd: string,
    now = new Date()
): Activity[] => {
    const allowedDates = getThreeWeekdayDates(now);
    const breaksByDate = new Map<string, Activity[]>();
    const desiredDailyBreakCount = parseDailyBreakCount(preferences.frequency);

    breaks.forEach((breakItem) => {
        if (!breakItem.date) return;
        const existing = breaksByDate.get(breakItem.date) || [];
        existing.push(breakItem);
        breaksByDate.set(breakItem.date, existing);
    });

    const completedBreaks = allowedDates.flatMap((date, dateIndex) => {
        const blockedSlots = sourceActivities
            .filter(
                (activity) =>
                    activity.type !== "break" &&
                    activity.date === date &&
                    !isStrictlyInterruptible(activity.canBeInterrupted)
            )
            .map(getBreakSlot);

        const usedSlots: TimeSlot[] = [];
        const dayBreaks = dedupeBreaksWithinDay((breaksByDate.get(date) || []).slice())
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .filter((breakItem) => {
                const slot = getBreakSlot(breakItem);
                const overlapsBlocked = blockedSlots.some(
                    (blocked) => slot.start < blocked.end && slot.end > blocked.start
                );
                if (overlapsBlocked) {
                    return false;
                }
                if (overlapsExistingBreak(slot.start, slot.end - slot.start, usedSlots)) {
                    return false;
                }
                usedSlots.push(slot);
                return true;
            })
            .slice(0, desiredDailyBreakCount);

        if (dayBreaks.length >= desiredDailyBreakCount) {
            return dayBreaks;
        }

        const completedDayBreaks = [
            ...dayBreaks,
            ...buildSupplementalBreaksForDate(
                date,
                dateIndex,
                dayBreaks,
                blockedSlots,
                preferences,
                workStart,
                workEnd,
                desiredDailyBreakCount
            ),
        ].slice(0, desiredDailyBreakCount);

        return completedDayBreaks.length === desiredDailyBreakCount
            ? completedDayBreaks
            : [];
    });

    return completedBreaks.sort((a, b) =>
        `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`)
    );
};

const parseDailyBreakCount = (frequency?: string) => {
    const parsed = parseInt((frequency || "").replace(/\D/g, ""), 10);
    return parsed === 1 || parsed === 2 || parsed === 3 ? parsed : 2;
};

const buildBreakDescription = (activityName: string, goals: string[]) => {
    const goalsText = goals.length > 0
        ? goals.join(", ").toLowerCase()
        : "your wellbeing";
    return `Take a short ${activityName.toLowerCase()} break to support ${goalsText}.`;
};

const getPreferredActivities = (preferences: Preferences) =>
    preferences.activities.length > 0 ? preferences.activities : DEFAULT_BREAK_ACTIVITY_POOL;

const getTargetOffsets = (workDuration: number, count: number) => {
    const maxStart = Math.max(workDuration - 15, 30);
    const offsets: number[] = [];

    while (offsets.length < count) {
        const evenlySpaced = Math.round(((offsets.length + 1) * workDuration) / (count + 1));
        const bounded = Math.max(30, Math.min(evenlySpaced, maxStart));
        if (!offsets.includes(bounded)) {
            offsets.push(bounded);
        } else {
            offsets.push(Math.min(bounded + (offsets.length * 10), maxStart));
        }
    }

    return offsets.slice(0, count).sort((a, b) => a - b);
};

const overlapsExistingBreak = (
    startMins: number,
    duration: number,
    existingSlots: TimeSlot[]
) =>
    existingSlots.some(
        (slot) => startMins < slot.end && startMins + duration > slot.start
    );

const getBreakSlot = (activity: Activity): TimeSlot => ({
    start: toMinutes(extractTimeFromISO(activity.startTime)),
    end: toMinutes(extractTimeFromISO(activity.endTime)),
});

const roundToFiveMinutes = (minutes: number) => Math.round(minutes / 5) * 5;

const getPreferredInterruptibleStart = (slot: TimeSlot, duration: number) => {
    const earliestBufferedStart = slot.start + 5;
    const latestBufferedStart = slot.end - duration - 5;

    if (latestBufferedStart < earliestBufferedStart) {
        return null;
    }

    const midpointStart = roundToFiveMinutes(((slot.start + slot.end) / 2) - (duration / 2));
    const preferredStart = Math.max(
        earliestBufferedStart,
        Math.min(midpointStart, latestBufferedStart)
    );

    if (preferredStart < earliestBufferedStart || preferredStart > latestBufferedStart) {
        return null;
    }

    return preferredStart;
};

const findSlotForTarget = (
    targetStart: number,
    interruptibleSlots: TimeSlot[],
    blockedSlots: TimeSlot[],
    workStartMins: number,
    workEndMins: number,
    existingBreaks: TimeSlot[],
    duration = 10
) => {
    for (const slot of interruptibleSlots) {
        const earliestBufferedStart = slot.start + 5;
        const latestBufferedStart = slot.end - duration - 5;

        if (
            latestBufferedStart >= earliestBufferedStart &&
            targetStart >= earliestBufferedStart &&
            targetStart <= latestBufferedStart
        ) {
            const preferredStart = getPreferredInterruptibleStart(slot, duration);
            if (
                preferredStart !== null &&
                !overlapsExistingBreak(preferredStart, duration, existingBreaks)
            ) {
                return preferredStart;
            }
        }
    }

    const latestStart = workEndMins - duration;
    for (let shift = 0; shift <= 120; shift += 5) {
        const candidates = [
            targetStart + shift,
            targetStart - shift,
        ];

        for (const candidate of candidates) {
            if (candidate < workStartMins || candidate > latestStart) continue;

            const overlapsBlocked = blockedSlots.some(
                (slot) => candidate < slot.end && candidate + duration > slot.start
            );
            const overlapsBreak = existingBreaks.some(
                (slot) => candidate < slot.end && candidate + duration > slot.start
            );

            if (!overlapsBlocked && !overlapsBreak) {
                return candidate;
            }
        }
    }

    return null;
};

const buildSupplementalBreaksForDate = (
    date: string,
    dateIndex: number,
    existingBreaks: Activity[],
    blockedSlots: TimeSlot[],
    preferences: Preferences,
    workStart: string,
    workEnd: string,
    desiredDailyBreakCount: number
) => {
    const workStartMins = toMinutes(workStart);
    const workEndMins = toMinutes(workEnd);
    const workDuration = workEndMins - workStartMins;
    const offsets = getTargetOffsets(workDuration, desiredDailyBreakCount);
    const activityPool = getActivityPool(preferences.activities, dateIndex);
    const goalsText = preferences.goals.length > 0
        ? preferences.goals.join(", ").toLowerCase()
        : "general wellness";
    const usedTypes = new Set(existingBreaks.map((breakItem) => getBreakUniquenessKey(breakItem)));
    const existingSlots: TimeSlot[] = existingBreaks.map((breakItem) => ({
        start: toMinutes(extractTimeFromISO(breakItem.startTime)),
        end: toMinutes(extractTimeFromISO(breakItem.endTime)),
    }));
    const supplementalBreaks: Activity[] = [];
    const neededBreaks = Math.max(0, desiredDailyBreakCount - existingBreaks.length);

    for (let index = 0; index < offsets.length; index++) {
        if (supplementalBreaks.length >= neededBreaks) break;

        const activityName = activityPool.find(
            (activity) => !usedTypes.has(normalizeBreakType(activity))
        );
        if (!activityName) break;

        const targetStart = Math.min(workStartMins + offsets[index], workEndMins - 10);
        const slotStart = findSlotForTarget(
            targetStart,
            [],
            blockedSlots,
            workStartMins,
            workEndMins,
            existingSlots
        );

        if (slotStart === null || overlapsExistingBreak(slotStart, 10, existingSlots)) {
            continue;
        }

        const slotEnd = slotStart + 10;
        existingSlots.push({ start: slotStart, end: slotEnd });
        usedTypes.add(normalizeBreakType(activityName));
        supplementalBreaks.push({
            date,
            startTime: toIsoForLocalDateTime(date, slotStart),
            endTime: toIsoForLocalDateTime(date, slotEnd),
            breakType: normalizeBreakType(activityName),
            title: `${activityName} Break`,
            description: `Take a short ${activityName.toLowerCase()} break to support ${goalsText}.`,
            type: "break",
            isCompleted: false,
            source: "generated",
        });
    }

    if (existingBreaks.length === 0 && supplementalBreaks.length === 0 && blockedSlots.length > 0) {
        const fallbackActivityName =
            activityPool.find((activity) => !usedTypes.has(normalizeBreakType(activity))) ||
            activityPool[0];

        if (fallbackActivityName) {
            const duration = 10;
            const latestStart = (24 * 60) - duration;
            let candidateStart = Math.min(roundToFiveMinutes(workEndMins + 15), latestStart);

            while (candidateStart <= latestStart) {
                const overlapsBlocked = blockedSlots.some(
                    (slot) => candidateStart < slot.end && candidateStart + duration > slot.start
                );
                const overlapsBreak = existingSlots.some(
                    (slot) => candidateStart < slot.end && candidateStart + duration > slot.start
                );

                if (!overlapsBlocked && !overlapsBreak) {
                    const candidateEnd = candidateStart + duration;
                    supplementalBreaks.push({
                        date,
                        startTime: toIsoForLocalDateTime(date, candidateStart),
                        endTime: toIsoForLocalDateTime(date, candidateEnd),
                        breakType: normalizeBreakType(fallbackActivityName),
                        title: `${fallbackActivityName} Break`,
                        description: `Take a short ${fallbackActivityName.toLowerCase()} break to support ${goalsText}.`,
                        type: "break",
                        isCompleted: false,
                        source: "generated",
                    });
                    break;
                }

                candidateStart += 5;
            }
        }
    }

    return supplementalBreaks;
};

export const regenerateBreakActivities = (
    activities: Activity[],
    preferences: Preferences,
    workStart: string,
    workEnd: string,
    now = new Date()
): Activity[] => {
    const nonBreakActivities = activities.filter((activity) => activity.type !== "break");
    const allowedDates = getThreeWeekdayDates(now);
    const preferredActivities = getPreferredActivities(preferences);
    const desiredDailyBreakCount = parseDailyBreakCount(preferences.frequency);
    const workStartMins = toMinutes(workStart);
    const workEndMins = toMinutes(workEnd);
    const workDuration = workEndMins - workStartMins;
    const regeneratedBreaks: Activity[] = [];

    allowedDates.forEach((date, dateIndex) => {
        const dayActivities = nonBreakActivities
            .filter((activity) => activity.date === date)
            .sort((a, b) => toMinutes(extractTimeFromISO(a.startTime)) - toMinutes(extractTimeFromISO(b.startTime)));

        const interruptibleSlots: TimeSlot[] = [];
        const blockedSlots: TimeSlot[] = [];

        dayActivities.forEach((activity) => {
            const slot = {
                start: toMinutes(extractTimeFromISO(activity.startTime)),
                end: toMinutes(extractTimeFromISO(activity.endTime)),
            };

            if (isStrictlyInterruptible(activity.canBeInterrupted)) {
                interruptibleSlots.push(slot);
            } else {
                blockedSlots.push(slot);
            }
        });

        const existingBreaks: TimeSlot[] = [];
        const offsets = getTargetOffsets(workDuration, desiredDailyBreakCount);
        const dayBreaks: Activity[] = [];

        offsets.forEach((offset, breakIndex) => {
            const targetStart = Math.min(workStartMins + offset, workEndMins - 10);
            const slotStart = findSlotForTarget(
                targetStart,
                interruptibleSlots,
                blockedSlots,
                workStartMins,
                workEndMins,
                existingBreaks
            );

            if (slotStart === null) return;

            const activityPool = getActivityPool(preferredActivities, dateIndex);
            const activityName = activityPool.find(
                (activity) =>
                    !dayBreaks.some(
                        (existingBreak) =>
                            existingBreak.date === date &&
                            getBreakUniquenessKey(existingBreak) === normalizeBreakType(activity)
                    )
            );
            const slotEnd = slotStart + 10;

            if (!activityName) return;

            existingBreaks.push({ start: slotStart, end: slotEnd });
            dayBreaks.push({
                id: `regenerated-break-${date}-${slotStart}-${breakIndex}`,
                date,
                startTime: toLocalDateTimeString(date, slotStart),
                endTime: toLocalDateTimeString(date, slotEnd),
                breakType: normalizeBreakType(activityName),
                title: `${activityName} Break`,
                description: buildBreakDescription(activityName, preferences.goals),
                type: "break",
                source: "generated",
                isCompleted: false,
                recurring: false,
                canBeInterrupted: false,
            });
        });

        if (dayBreaks.length === desiredDailyBreakCount) {
            regeneratedBreaks.push(...dayBreaks);
        }
    });

    return [...nonBreakActivities, ...dedupeBreaksWithinDay(regeneratedBreaks)].sort((a, b) =>
        `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`)
    );
};

export const getActivityDateStr = (activity: Activity): string => {
    return activity.date || new Date(activity.startTime).toISOString().split('T')[0];
};

export const getMinEventDate = (events: Activity[]): string => {
    if (events.length === 0) return new Date().toISOString().split('T')[0];
    return events.reduce((min, ev) => {
        const eventDate = getActivityDateStr(ev);
        return eventDate < min ? eventDate : min;
    }, getActivityDateStr(events[0]));
};

export const activityToCalendarEvent = (
    activity: Activity,
    onDelete: () => void
): CalendarEvent => {
    const startTime = extractTimeFromISO(activity.startTime);
    const endTime = extractTimeFromISO(activity.endTime);

    return {
        id: activity.id || '',
        title: activity.title || (activity.type === 'break' ? 'Break' : 'Work'),
        startDate: `${activity.date}T${startTime}:00`,
        endDate: `${activity.date}T${endTime}:00`,
        type: 'work',
        source: 'calendar',
        canBeInterrupted: isStrictlyInterruptible(activity.canBeInterrupted),
        onDelete,
    } as any;
};

export const getDayEventsForCurrentWorkWeek = (
    syncedEvents: CalendarEvent[],
    manualSessions: CalendarEvent[],
    dayIndex: number,
    now = new Date()
) => {
    const weekStart = getCurrentWeekMonday(now);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 4);
    weekEnd.setHours(23, 59, 59, 999);

    return [...syncedEvents, ...manualSessions].filter((e) => {
        const eventDate = new Date(e.startDate);
        return eventDate.getDay() === dayIndex + 1 &&
            eventDate >= weekStart &&
            eventDate <= weekEnd;
    });
};

// Helper to get all events for a 3-week window, for a given weekday index (0=Mon, 4=Fri)
export const getDayEventsForThreeWeeks = (
    syncedEvents: CalendarEvent[],
    manualSessions: CalendarEvent[],
    dayIndex: number, // 0=Mon, 4=Fri
    now = new Date()
) => {
    const weekStart = getCurrentWeekMonday(now);

    // 3 weeks: 15 weekdays (Mon-Fri)
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 18);
    weekEnd.setHours(23, 59, 59, 999);

    return [...syncedEvents, ...manualSessions].filter((e) => {
        const eventDate = new Date(e.startDate);
        // Only include events for the given weekday (Mon=1, Fri=5)
        return eventDate.getDay() === dayIndex + 1 && eventDate >= weekStart && eventDate <= weekEnd;
    });
};

export default {
    isValidTime,
    toMinutes,
    extractTimeFromISO,
    canGeneratePlan,
    createManualSessionEvent,
    createManualSessionActivity,
    normalizeScheduleEvents,
    makeRecurringBreaks,
    ensureThreeWeekBreakCoverage,
    regenerateBreakActivities,
    getActivityDateStr,
    getMinEventDate,
    activityToCalendarEvent,
    getDayEventsForCurrentWorkWeek,
    getDayEventsForThreeWeeks,
    getThreeWeekdayDates,
    dedupeBreaksWithinDay,
};
