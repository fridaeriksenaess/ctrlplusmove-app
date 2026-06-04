import { NativeModules, Platform } from "react-native";
const HealthBridge = NativeModules.AppleHealthKit;

export const getTodayFitnessTime = async (): Promise<number> => {
  if (Platform.OS !== "ios") return 0;

  return new Promise((resolve, reject) => {
    const options = {
      startDate: new Date(new Date().setHours(0, 0, 0, 0)).toISOString(),
      endDate: new Date().toISOString(),
    };

    const method = HealthBridge.getAnchoredWorkouts || HealthBridge.getSamples || HealthBridge.getWorkout;

    if (!method) return reject(new Error("Fant ingen workout-metode på broen"));

    method(options, (err: string, results: any) => {
      if (err) return reject(new Error(err));

      const workouts = Array.isArray(results) ? results : (results?.data || results?.samples || []);

      const totalMinutes = workouts.reduce((acc: number, workout: any) => {
        const durationSecs = workout.duration || workout.value || 0;
        return acc + (durationSecs / 60);
      }, 0);

      resolve(Math.round(totalMinutes));
    });
  });
};

export const getWeeklyFitnessTime = async (): Promise<number> => {
  if (Platform.OS !== "ios") return 0;
  return new Promise((resolve, reject) => {
    const now = new Date();
    const diff = now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);

    const options = { startDate: monday.toISOString(), endDate: new Date().toISOString() };
    const method = HealthBridge.getAnchoredWorkouts || HealthBridge.getSamples;

    method(options, (err: string, results: any) => {
      if (err) return reject(new Error(err));
      const workouts = Array.isArray(results) ? results : (results?.data || []);
      const total = workouts.reduce((acc: number, w: any) => acc + ((w.duration || w.value || 0) / 60), 0);
      resolve(Math.round(total));
    });
  });
};