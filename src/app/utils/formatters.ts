/**
 * Shared formatting utilities for times, durations, and numeric values.
 * All functions use local time (not UTC) to avoid timezone-shift bugs.
 */

/** Formats an ISO timestamp or HH:MM string as "HH:MM" in 24-hour local time. */
export const formatTime = (timeString: string): string =>
    new Date(timeString).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** Returns a human-readable duration string, e.g. "45m", "1h", "1h 30m". */
export const getDurationText = (start: string, end: string): string => {
    const diffMs = new Date(end).getTime() - new Date(start).getTime();
    const diffMinutes = Math.round(diffMs / 60000);
    const displayMinutes = diffMinutes <= 0 ? 15 : diffMinutes;
    if (displayMinutes < 60) return `${displayMinutes}m`;
    const hrs = Math.floor(displayMinutes / 60);
    const mins = displayMinutes % 60;
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
};

/** Formats elapsed seconds as "30s", "1m 30s", "1h 5m 30s", etc. */
export const formatElapsedTime = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (minutes < 60) return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

/** Formats elapsed seconds as "1 min 40 sec", "45 sec", "1 h 5 min 30 sec", etc. */
export const formatElapsedTimeLong = (seconds: number): string => {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    if (safeSeconds < 60) return `${safeSeconds} sec`;

    const minutes = Math.floor(safeSeconds / 60);
    const secs = safeSeconds % 60;

    if (minutes < 60) {
        return secs > 0 ? `${minutes} min ${secs} sec` : `${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const minutePart = mins > 0 ? ` ${mins} min` : "";
    const secondPart = secs > 0 ? ` ${secs} sec` : "";
    return `${hours} h${minutePart}${secondPart}`;
};

/**
 * Formats a time input string as the user types, inserting a colon after
 * the first two digits. Returns a string up to "HH:MM" length.
 */
export const formatTimeInput = (text: string): string => {
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 2) {
        cleaned = cleaned.slice(0, 2) + ':' + cleaned.slice(2, 4);
    }
    return cleaned;
};

/** Formats a number to max 4 decimal places, removing trailing zeros. */
export const formatNumber = (value: string | number): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return parseFloat(num.toFixed(4)).toString();
};

/** Safely converts Date | Firestore Timestamp-like | string to Date. */
export const resolveDate = (value: any): Date | undefined => {
    if (!value) return undefined;
    const date = value instanceof Date ? value : value.toDate ? value.toDate() : new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
};

/** Formats Date (or date-like value) for keys as YYYY-MM-DD in local timezone. */
export const toDateKey = (value: Date | any): string => {
    const date = value instanceof Date ? value : resolveDate(value);
    if (!date) return '';
    return date.toLocaleDateString('en-CA');
};

/** Builds inclusive date keys from start to end (YYYY-MM-DD). */
export const getAllDateKeys = (start: Date, end: Date): string[] => {
    const keys: string[] = [];
    const cur = new Date(start);
    cur.setHours(0, 0, 0, 0);
    const last = new Date(end);
    last.setHours(0, 0, 0, 0);

    while (cur <= last) {
        keys.push(toDateKey(cur));
        cur.setDate(cur.getDate() + 1);
    }
    return keys;
};

/** Formats a date-like value as a readable date string. */
export const formatDate = (value: any): string => {
    const date = resolveDate(value);
    return date ? date.toDateString() : '-';
};
