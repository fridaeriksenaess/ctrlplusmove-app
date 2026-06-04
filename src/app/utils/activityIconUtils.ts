import { Activity } from "@/app/types/schedule";

export function getActivityIcon(activity: Activity): string {
  const t = (activity.title ?? "").toLowerCase();
  if (t.includes("walk")) return "walk";
  if (t.includes("swim")) return "swim";
  if (t.includes("run")) return "run";
  if (t.includes("strength") || t.includes("gym") || t.includes("weight"))
    return "dumbbell";
  if (t.includes("yoga") || t.includes("stretch")) return "yoga";
  if (activity.type === "break") return "timer-pause";
  return "briefcase";
}
