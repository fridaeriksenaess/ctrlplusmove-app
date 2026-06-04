const parseDateString = (value: string): Date => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const countWeekdaysBetween = (start: Date, end: Date): number => {
  const cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);

  const target = new Date(end);
  target.setHours(0, 0, 0, 0);

  let weekdays = 0;

  while (cursor < target) {
    cursor.setDate(cursor.getDate() + 1);

    if (cursor >= target) {
      break;
    }

    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      weekdays += 1;
    }
  }

  return weekdays;
};

export const shouldIncrementWeekdayStreak = (
  lastActiveDate: string,
  today: string,
): boolean => {
  if (!lastActiveDate || lastActiveDate === today) {
    return false;
  }

  const lastActive = parseDateString(lastActiveDate);
  const todayDate = parseDateString(today);

  if (lastActive >= todayDate) {
    return false;
  }

  return countWeekdaysBetween(lastActive, todayDate) === 0;
};
