export type ActivityType = "walking" | "swimming" | "strength";

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;

export const activityConfig: Record<
  ActivityType,
  { title: string; icon: string; comment: string }
> = {
  walking: {
    title: "Morning Walk",
    icon: "walk",
    comment:
      "Let's start the day the right way! Go for a walk outside and enjoy the morning.",
  },
  swimming: {
    title: "Swimming",
    icon: "swim",
    comment: "Just some more laps around the pool.",
  },
  strength: {
    title: "Strength Training",
    icon: "dumbbell",
    comment: "Keep building your fitness.",
  },
};

export default activityConfig;