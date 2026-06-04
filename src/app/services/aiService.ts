import { useMutation } from "@tanstack/react-query";
import { Activity, Preferences } from "../types/schedule";
import { normalizeBreakType, regenerateBreakActivities } from "../utils/scheduleGeneration";

const FUNCTIONS_BASE_URL =
    "https://us-central1-ctrlplusmove.cloudfunctions.net/api";

interface CalendarEvent {
    date?: string;
    startTime: string;
    endTime: string;
    title?: string;
    canBeInterrupted?: boolean;
}

interface GeneratedBreakPayload {
    date?: string;
    startTime?: string;
    endTime?: string;
    breakType?: string;
    title?: string;
    description?: string;
}

interface GenerateBreaksResponse {
    breaks?: GeneratedBreakPayload[];
    partial?: boolean;
    warning?: string;
    error?: string;
    details?: string;
}

interface GenerateBreaksMutationInput {
    events: CalendarEvent[];
    preferences: Preferences;
    workStart: string;
    workEnd: string;
}

const buildLocalFallbackBreaks = (
    events: CalendarEvent[],
    preferences: Preferences,
    workStart: string,
    workEnd: string
): Activity[] => {
    const fallbackDate = new Date().toISOString().split("T")[0];
    const workActivities: Activity[] = events.map((event, index) => ({
        id: `fallback-work-${event.date || event.startTime}-${index}`,
        date: event.date || event.startTime.split("T")[0] || fallbackDate,
        startTime: event.startTime,
        endTime: event.endTime,
        title: event.title || "Work Session",
        description: "",
        type: "work",
        source: "calendar",
        canBeInterrupted: event.canBeInterrupted ?? false,
    }));

    return regenerateBreakActivities(
        workActivities,
        preferences,
        workStart,
        workEnd
    )
        .filter((activity) => activity.type === "break")
        .map((activity) => ({
            ...activity,
            breakType: normalizeBreakType(
                [activity.breakType, activity.title, activity.description]
                    .filter(Boolean)
                    .join(" ")
            ),
            isCompleted: false,
        }));
};

const toActivityBreak = (payload: GeneratedBreakPayload): Activity | null => {
    if (!payload.date || !payload.startTime || !payload.endTime) {
        return null;
    }

    return {
        date: payload.date,
        startTime: payload.startTime,
        endTime: payload.endTime,
        breakType: normalizeBreakType(
            [payload.breakType, payload.title, payload.description]
                .filter(Boolean)
                .join(" ")
        ),
        title: payload.title || "Active Break",
        description: payload.description || "",
        type: "break",
        isCompleted: false,
    };
};

export const generateBreaksWithAI = async (
    events: CalendarEvent[],
    preferences: Preferences,
    workStart: string,
    workEnd: string
): Promise<Activity[]> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 65000);
    const slimEvents = events.map((event) => ({
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        // Strict: only explicit boolean true means interruptible.
        canBeInterrupted: event.canBeInterrupted === true,
    }));

    try {
        const response = await fetch(`${FUNCTIONS_BASE_URL}/generateBreaks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ events: slimEvents, preferences, workStart, workEnd }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const data: GenerateBreaksResponse = await response.json().catch(() => ({}));

        if (!response.ok) {
            if (Array.isArray(data.breaks) && data.breaks.length > 0) {
                return data.breaks
                    .map(toActivityBreak)
                    .filter((activity): activity is Activity => activity !== null);
            }

            if (response.status === 504 || response.status >= 500) {
                return buildLocalFallbackBreaks(events, preferences, workStart, workEnd);
            }

            throw new Error(data.error || data.details || `Request failed with status ${response.status}`);
        }

        return (data.breaks || [])
            .map(toActivityBreak)
            .filter((activity): activity is Activity => activity !== null);
    } catch (error: unknown) {
        clearTimeout(timeoutId);
        if (error instanceof DOMException && error.name === "AbortError") {
            return buildLocalFallbackBreaks(events, preferences, workStart, workEnd);
        }
        console.error("[AI] Fetch error:", error);
        throw error;
    }
};

export const useGenerateBreaks = () => {
    return useMutation({
        mutationFn: ({ events, preferences, workStart, workEnd }: GenerateBreaksMutationInput) =>
            generateBreaksWithAI(events, preferences, workStart, workEnd),
    });
};
