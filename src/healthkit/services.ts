import { NativeModules, Platform } from "react-native";
const HealthBridge = NativeModules.AppleHealthKit;

const getStartOfMonday = () => {
  const now = new Date();
  const diff = now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString();
};

// --- STEPS ---
export const getSteps = async (isWeekly = false): Promise<number> => {
  if (Platform.OS !== "ios") return 0;
  const options = { startDate: isWeekly ? getStartOfMonday() : new Date(new Date().setHours(0, 0, 0, 0)).toISOString() };
  const method = isWeekly ? (HealthBridge.getDailyStepCountSamples || HealthBridge.getDailyStepCount) : (HealthBridge.getStepCount || HealthBridge.getStepCountSamples);

  return new Promise((resolve) => {
    method(options, (err: string, results: any) => {
      if (err || !results) return resolve(0);
      if (Array.isArray(results)) {
        return resolve(Math.round(results.reduce((acc, r) => acc + (r.value || 0), 0)));
      }
      resolve(Math.round(results.value || 0));
    });
  });
};

export const getStepsInRange = async (
  startDate: Date | string,
  endDate?: Date | string,
): Promise<number> => {
  if (Platform.OS !== "ios") return 0;

  const start =
    startDate instanceof Date
      ? startDate.toISOString()
      : new Date(startDate).toISOString();
  const end = endDate
    ? endDate instanceof Date
      ? endDate.toISOString()
      : new Date(endDate).toISOString()
    : new Date().toISOString();

  const options = { startDate: start, endDate: end };
  const method =
    HealthBridge.getStepCountSamples ||
    HealthBridge.getDailyStepCountSamples ||
    HealthBridge.getStepCount;

  return new Promise((resolve) => {
    method(options, (err: string, results: any) => {
      if (err || !results) return resolve(0);
      if (Array.isArray(results)) {
        return resolve(
          Math.round(results.reduce((acc, r) => acc + (r.value || 0), 0)),
        );
      }
      resolve(Math.round(results.value || 0));
    });
  });
};

export const getDailyStepsInRange = async (
  startDate: Date | string,
  endDate?: Date | string,
): Promise<Record<string, number>> => {
  if (Platform.OS !== "ios") return {};

  const start =
    startDate instanceof Date
      ? startDate.toISOString()
      : new Date(startDate).toISOString();
  const end = endDate
    ? endDate instanceof Date
      ? endDate.toISOString()
      : new Date(endDate).toISOString()
    : new Date().toISOString();

  const options = { startDate: start, endDate: end };
  const method =
    HealthBridge.getDailyStepCountSamples || HealthBridge.getDailyStepCount;

  return new Promise((resolve) => {
    method(options, (err: string, results: any) => {
      if (err || !results) return resolve({});

      const arr = Array.isArray(results) ? results : [results];
      const byDay: Record<string, number> = {};

      arr.forEach((item: any) => {
        const rawDate = item.startDate || item.date;
        if (!rawDate) return;
        const d = new Date(rawDate);
        if (Number.isNaN(d.getTime())) return;
        const key = d.toLocaleDateString("en-CA");
        byDay[key] = Math.round((byDay[key] || 0) + (item.value || 0));
      });

      resolve(byDay);
    });
  });
};

// --- FITNESS (Treningsøkter) ---
export const getFitness = async (isWeekly = false): Promise<number> => {
  const options = { startDate: isWeekly ? getStartOfMonday() : new Date(new Date().setHours(0, 0, 0, 0)).toISOString() };
  const method = HealthBridge.getAnchoredWorkouts || HealthBridge.getSamples;

  return new Promise((resolve) => {
    method(options, (err: string, results: any) => {
      const workouts = Array.isArray(results) ? results : (results?.data || []);
      const total = workouts.reduce((acc: number, w: any) => acc + ((w.duration || w.value || 0) / 60), 0);
      resolve(Math.round(total));
    });
  });
};

export const getFitnessInRange = async (
  startDate: Date | string,
  endDate?: Date | string,
): Promise<number> => {
  if (Platform.OS !== "ios") return 0;

  const start =
    startDate instanceof Date
      ? startDate.toISOString()
      : new Date(startDate).toISOString();
  const end = endDate
    ? endDate instanceof Date
      ? endDate.toISOString()
      : new Date(endDate).toISOString()
    : new Date().toISOString();

  const options = { startDate: start, endDate: end };
  const method = HealthBridge.getAnchoredWorkouts || HealthBridge.getSamples;

  return new Promise((resolve) => {
    method(options, (err: string, results: any) => {
      if (err || !results) return resolve(0);
      const workouts = Array.isArray(results) ? results : results?.data || [];
      const total = workouts.reduce(
        (acc: number, w: any) => acc + ((w.duration || w.value || 0) / 60),
        0,
      );
      resolve(Math.round(total));
    });
  });
};