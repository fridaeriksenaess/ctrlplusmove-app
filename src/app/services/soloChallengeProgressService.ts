import { SoloChallenge } from "@/app/types/challenge";
import {
  getActivityCountInRange,
  getDailyActivityCountsInRange,
} from "@/app/services/activityService";
import { resolveDate, toDateKey } from "@/app/utils/formatters";
import { getDailyStepsInRange, getStepsInRange } from "@/healthkit/services";

export type ChallengeRange = {
  start: Date;
  expirationDate: Date;
  rangeEnd: Date;
  isPastExpiration: boolean;
};

const startOfLocalDay = (date: Date) => {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
};

const addDays = (date: Date, days: number) => {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + days);
  return shifted;
};

export const isStepsChallenge = (category?: string) =>
  ["steps", "walking", "walk"].includes((category || "").toLowerCase());

const usesDailyGoalTracking = (challenge: SoloChallenge) =>
  challenge.type === "timed" && challenge.durationDays !== undefined;

export const getSoloChallengeRange = (
  startDateValue: SoloChallenge["startDate"],
  duration: number,
): ChallengeRange | null => {
  const resolvedStart = resolveDate(startDateValue);
  if (!resolvedStart) return null;

  const start = startOfLocalDay(resolvedStart);
  const expirationDate = addDays(start, duration);
  const now = new Date();

  return {
    start,
    expirationDate,
    rangeEnd: now < expirationDate ? now : expirationDate,
    isPastExpiration: now >= expirationDate,
  };
};

export const getSoloChallengeDateKeys = (start: Date, duration: number) => {
  const dateKeys: string[] = [];

  for (let index = 0; index < duration; index += 1) {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    dateKeys.push(toDateKey(date));
  }

  return dateKeys;
};

export const getSoloChallengeDailyBreakdown = async (
  challenge: SoloChallenge,
  range: ChallengeRange,
) => {
  if (isStepsChallenge(challenge.category)) {
    return getDailyStepsInRange(range.start, range.rangeEnd);
  }

  return getDailyActivityCountsInRange(
    range.start,
    range.rangeEnd,
    challenge.category,
  );
};

export const getSoloChallengeMetrics = async (challenge: SoloChallenge) => {
  if (usesDailyGoalTracking(challenge)) {
    const duration = challenge.durationDays || 1;
    const dailyGoal = challenge.goalValue;
    const range = getSoloChallengeRange(challenge.startDate, duration);

    if (!range) return null;

    const dailyBreakdown = await getSoloChallengeDailyBreakdown(
      challenge,
      range,
    );
    const dateKeys = getSoloChallengeDateKeys(range.start, duration);
    const now = new Date();
    const todayKey = toDateKey(now);

    const completedDays = dateKeys.filter(
      (key) => (dailyBreakdown[key] || 0) >= dailyGoal,
    ).length;

    const missedDay = dateKeys.some((key) => {
      if (key === todayKey && !range.isPastExpiration) return false;
      if (new Date(key) > now && !range.isPastExpiration) return false;

      return (dailyBreakdown[key] || 0) < dailyGoal;
    });

    const progress = dateKeys.reduce(
      (sum, key) => sum + Math.min(dailyBreakdown[key] || 0, dailyGoal),
      0,
    );

    return {
      progress,
      status: missedDay
        ? "unfulfilled"
        : range.isPastExpiration && completedDays === duration
          ? "completed"
          : "active",
      dailyBreakdown,
      range,
    } as const;
  }

  const start = resolveDate(challenge.startDate);
  if (!start) return null;

  const now = new Date();
  const range = {
    start,
    expirationDate: now,
    rangeEnd: now,
    isPastExpiration: false,
  } as const;
  const progress = isStepsChallenge(challenge.category)
    ? await getStepsInRange(start, now)
    : await getActivityCountInRange(
        start,
        now,
        challenge.category,
      );

  return {
    progress,
    status: progress >= challenge.goalValue ? "completed" : "active",
    dailyBreakdown: {},
    range,
  } as const;
};
