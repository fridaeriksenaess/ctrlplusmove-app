import { Timestamp } from "firebase/firestore";
import { BreakType } from "./schedule";

export interface ActivityInvitation {
    id?: string;
    activityId: string;
    activityTitle: string;
    activityDescription?: string;
    activityType: "work" | "break";
    activityBreakType?: BreakType;
    activityDate: string; // YYYY-MM-DD
    activityStartTime: string; // ISO string
    activityEndTime: string; // ISO string
    inviterId: string;
    inviterUsername: string;
    inviteeId: string;
    inviteeUsername: string;
    status: "pending" | "accepted" | "declined";
    createdAt: Timestamp | Date;
    respondedAt?: Timestamp | Date;
}
