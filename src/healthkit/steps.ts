import { NativeModules, Platform } from "react-native";
import AppleHealthKit, { HealthKitPermissions } from "react-native-health";

const HealthBridge = NativeModules.AppleHealthKit;
const HK = (AppleHealthKit as any).default || AppleHealthKit;

const PERMS: HealthKitPermissions = {
  permissions: {
    read: [HK.Constants.Permissions.Steps, HK.Constants.Permissions.StepCount],
    write: [],
  },
};

export const initStepsCount = async (): Promise<void> => {
  if (Platform.OS !== "ios") return;
  if (!HealthBridge?.initHealthKit) throw new Error("Native Bridge Missing");
  return new Promise((resolve, reject) => {
    HealthBridge.initHealthKit(PERMS, (err: string) => (err ? reject(new Error(err)) : resolve()));
  });
};

export const getTodaySteps = async (): Promise<number> => {
  if (Platform.OS !== "ios") return 0;
  return new Promise((resolve, reject) => {
    const options = { date: new Date().toISOString() };
    
    // Some versions of the bridge use 'getStepCount'
    const method = HealthBridge.getStepCount || HealthBridge.getStepCountSamples;
    
    if (!method) return reject(new Error("Step count method not found on bridge"));

    method(options, (err: string, results: { value: number }) => {
      if (err) return reject(new Error(err));
      resolve(results?.value ?? 0);
    });
  });
};

export const getWeeklySteps = async (): Promise<{ date: string; steps: number }[]> => {
  if (Platform.OS !== "ios") return [];
  
  return new Promise((resolve, reject) => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 (Sun) to 6 (Sat)
    
    // Calculate how many days to subtract to get to Monday
    // If today is Sunday (0), we go back 6 days.
    // If today is Monday (1), we go back 0 days.
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0); // Start of Monday

    const options = {
      startDate: monday.toISOString(),
      endDate: new Date().toISOString(),
    };

    const method = HealthBridge.getDailyStepCountSamples || HealthBridge.getDailyStepCount;

    if (!method) return reject(new Error("Step method not found"));

    method(options, (err: string, results: any[]) => {
      if (err) return reject(new Error(err));

      const dailyMap: { [key: string]: number } = {};

      (results || []).forEach((record) => {
        const dateKey = new Date(record.startDate || record.date).toISOString().split('T')[0];
        const steps = record.value ?? 0;
        dailyMap[dateKey] = (dailyMap[dateKey] || 0) + steps;
      });

      const formatted = Object.keys(dailyMap)
        .map((date) => ({
          date,
          steps: Math.round(dailyMap[date]),
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

      resolve(formatted);
    });
  });
};