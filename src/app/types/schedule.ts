export type BreakType =
  | "Yoga"
  | "Walk"
  | "Stretch"
  | "Social breaks";

export interface Activity {
  id?: string;
  userId?: string;
  creatorId?: string;
  originalActivityId?: string;
  date: string;
  startTime: string;
  endTime: string;
  type: "work" | "break";
  breakType?: BreakType;
  title?: string;
  description?: string;
  source?: "calendar" | "generated";
  isCompleted?: boolean;
  actualDuration?: number;
  completedAt?: Date;
  canBeInterrupted?: boolean;
  recurring?: boolean;
  dayOfWeek?: number;
}

export interface ActivityHistoryEntry extends Activity {
  originalActivityId?: string;
  archivedAt?: Date;
}
export interface Preferences {
  activities: string[];
  goals: string[];
  frequency: string;
}
