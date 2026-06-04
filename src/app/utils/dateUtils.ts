export function getLocalDateString(date: Date = new Date()): string {
  return date.toLocaleDateString("en-CA");
}

export function getYesterdayDateString(date: Date = new Date()): string {
  const yesterday = new Date(date);
  yesterday.setDate(yesterday.getDate() - 1);
  return getLocalDateString(yesterday);
}

/** Returns a YYYY-MM-DD string in the device's local timezone. */
export const toDateStr = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Returns the Monday of the week containing `d`, at local midnight. */
export const getMondayOf = (d: Date): Date => {
  const copy = new Date(d);
  const day = copy.getDay();
  const diff = day === 0 ? 1 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

/** Returns a new Date offset by `n` days from `d`. */
export const addDays = (d: Date, n: number): Date => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};

/** Returns a new Date offset by `n` weeks from `d`. */
export const addWeeks = (d: Date, n: number): Date => addDays(d, n * 7);

/**
 * Returns the JS day-of-week index (0=Sun … 6=Sat) for a date,
 * remapping Sunday to 7 for Mon-Sun ordering used in WeekView.
 */
export const isoWeekDay = (d: Date): number => {
  const day = d.getDay();
  return day === 0 ? 7 : day;
};

/** Label for the DayView header, e.g. "Today, 16 March" or "Monday, 17 March". */
export const formatDayHeader = (d: Date, today: Date): string => {
  if (toDateStr(d) === toDateStr(today)) {
    return `Today, ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`;
  }

  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

/** Label for the WeekView header, e.g. "17 Mar - 21 Mar". */
export const formatWeekLabel = (weekStart: Date): string => {
  const end = addDays(weekStart, 4);
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  return `${weekStart.toLocaleDateString("en-GB", opts)} - ${end.toLocaleDateString("en-GB", opts)}`;
};

export const getWeekRange = () => {
  const monday = getMondayOf(new Date());
  const lastFriday = addDays(monday, 18);

  return {
    start: getLocalDateString(monday),
    end: getLocalDateString(lastFriday),
  };
};
