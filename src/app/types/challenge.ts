import { Timestamp } from "firebase/firestore";

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  unit: string;
  durationDays?: number;
  startDate: string | Timestamp;
  endDate?: string | Timestamp | null;
  status: "active" | "completed" | "pending" | "unfulfilled";
}

export interface SoloChallenge extends Challenge {
  type: "timed" | "milestone";
  userId: string;
  progress: number;
  goalValue: number;
}

export interface DuoChallenge extends Challenge {
  creatorId: string;
  participants: string[];
  winnerId?: string | "draw";
  progress: {
    [userId: string]: number;
  };
}
