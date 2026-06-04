import { NativeModules, Platform } from "react-native";
import AppleHealthKit from "react-native-health";

const HealthBridge = NativeModules.AppleHealthKit;
const HK = (AppleHealthKit as any).default || AppleHealthKit;

export const initHealthPermissions = async (): Promise<void> => {
  if (Platform.OS !== "ios" || !HealthBridge?.initHealthKit) return;
  
  const PERMS = {
    permissions: {
      read: [
        HK.Constants.Permissions.Steps,
        HK.Constants.Permissions.StepCount,
        HK.Constants.Permissions.ActiveEnergyBurned,
        HK.Constants.Permissions.Workout,
      ],
      write: [],
    },
  };

  return new Promise((resolve, reject) => {
    HealthBridge.initHealthKit(PERMS, (err: string) => (err ? reject(new Error(err)) : resolve()));
  });
};