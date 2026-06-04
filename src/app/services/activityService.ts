import { useQuery } from "@tanstack/react-query";
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from "firebase/firestore";
import { auth, db } from "../../../firebase";
import { Activity, ActivityHistoryEntry } from "../types/schedule";
import { getLocalDateString } from "../utils/dateUtils";
import { normalizeBreakType } from "../utils/scheduleGeneration";
import { cancelBreakReminder } from "./notificationService";

// --- Types ---

export type ActiveBreak = {
  id?: string;
  fitnessTime: number;
  updatedAt: Date;
  date: string;
};

const removeUndefinedFields = <T extends object>(value: T): Partial<T> => {
  const cleaned: Partial<T> = {};

  (Object.keys(value) as (keyof T)[]).forEach((key) => {
    const fieldValue = value[key];
    if (fieldValue !== undefined) {
      cleaned[key] = fieldValue;
    }
  });

  return cleaned;
};

// --- Activity Completion ---

export const markActivityCompleted = async (
  activityId: string,
  durationSeconds: number,
): Promise<ActivityHistoryEntry> => {
  const user = auth.currentUser;
  if (!user) throw new Error("Unauthorized");

  const scheduleRef = doc(db, "users", user.uid, "schedule", activityId);
  const breaksRef = doc(db, "users", user.uid, "activeBreaks", activityId);

  let activityDoc = await getDoc(scheduleRef);
  let collectionName = "schedule";

  if (!activityDoc.exists()) {
    activityDoc = await getDoc(breaksRef);
    collectionName = "activeBreaks";
  }

  if (!activityDoc.exists()) {
    throw new Error("Activity not found");
  }

  const activityData = activityDoc.data() as Activity;

  const breakTypeSource = [
    activityData.breakType,
    activityData.title,
    activityData.description,
  ]
    .filter((value) => typeof value === "string" && value.trim().length > 0)
    .join(" ")
    .trim();
  const normalizedType =
    activityData.type === "break" && breakTypeSource
      ? normalizeBreakType(breakTypeSource)
      : undefined;

  if (activityData.isCompleted) {
    throw new Error("Activity already completed");
  }

  const targetRef = doc(db, "users", user.uid, collectionName, activityId);
  const historyRef = collection(db, "users", user.uid, "activityHistory");
  const historyDocRef = doc(historyRef);
  const completedAt = new Date();
  const historyEntry: ActivityHistoryEntry = {
    ...activityData,
    breakType: normalizedType ?? activityData.breakType,
    id: undefined,
    isCompleted: true,
    actualDuration: durationSeconds,
    completedAt,
    originalActivityId: activityId,
    archivedAt: completedAt,
  };
  const batch = writeBatch(db);

  if (collectionName === "activeBreaks") {
    batch.update(targetRef, {
      isCompleted: true,
      ...(normalizedType ? { breakType: normalizedType } : {}),
      actualDuration: durationSeconds,
      completedAt: serverTimestamp(),
      fitnessTime: increment(durationSeconds),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(targetRef, {
      isCompleted: true,
      ...(normalizedType ? { breakType: normalizedType } : {}),
      actualDuration: durationSeconds,
      completedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(historyDocRef, {
    ...removeUndefinedFields(historyEntry),
    archivedAt: serverTimestamp(),
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();

  if (collectionName === "activeBreaks") {
    await cancelBreakReminder(activityId);
  }

  return historyEntry;
};

export const getActivityHistory = async (): Promise<ActivityHistoryEntry[]> => {
  const user = auth.currentUser;
  if (!user) return [];

  const historyRef = collection(db, "users", user.uid, "activityHistory");
  const querySnapshot = await getDocs(historyRef);

  return querySnapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      ...data,
      id: docSnap.id,
      completedAt: (data.completedAt as Timestamp)?.toDate?.() || new Date(),
      archivedAt: (data.archivedAt as Timestamp)?.toDate?.() || new Date(),
    } as ActivityHistoryEntry;
  });
};

// --- Helpers ---

// const getLocalDateString = (date: Date = new Date()) => {
//   return date.toLocaleDateString("en-CA"); // YYYY-MM-DD
// };

const normalizeToDateString = (value: Date | string) => {
  const date = value instanceof Date ? value : new Date(value);
  return getLocalDateString(date);
};

const isStepCategory = (value?: string) =>
  ["walking", "walk", "steps"].includes((value || "").toLowerCase());

const getWorkWeekBounds = (baseDate: Date) => {
  const date = new Date(baseDate);
  date.setHours(0, 0, 0, 0);

  const monday = new Date(date);
  const diffToMonday = monday.getDay() === 0 ? -6 : 1 - monday.getDay();
  monday.setDate(monday.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(0, 0, 0, 0);

  return {
    start: getLocalDateString(monday),
    end: getLocalDateString(sunday),
  };
};

const getPreviousWorkWeekBounds = (baseDate: Date) => {
  const previousWeek = new Date(baseDate);
  previousWeek.setDate(previousWeek.getDate() - 7);
  return getWorkWeekBounds(previousWeek);
};

// --- Logic (Fetching/saving) ---

export const saveFitnessTime = async (
  seconds: number,
  sessionId?: string | null,
) => {
  const user = auth.currentUser;
  if (!user || seconds <= 0) throw new Error("Unauthorized or invalid time");

  const ref = collection(db, "users", user.uid, "activeBreaks");

  if (sessionId) {
    const docRef = doc(db, "users", user.uid, "activeBreaks", sessionId);
    await updateDoc(docRef, {
      fitnessTime: increment(seconds),
      updatedAt: serverTimestamp(),
    });
    return sessionId;
  }

  const newDocRef = doc(ref);
  await setDoc(newDocRef, {
    fitnessTime: seconds,
    date: getLocalDateString(),
    updatedAt: serverTimestamp(),
  });

  return newDocRef.id;
};

export async function getTodaysFitnessTotal(): Promise<number> {
  const user = auth.currentUser;
  if (!user) return 0;

  const today = getLocalDateString();
  const ref = collection(db, "users", user.uid, "activeBreaks");
  const q = query(ref, where("date", "==", today));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.reduce(
    (acc, doc) => acc + (doc.data().fitnessTime || 0),
    0,
  );
}

export async function getWeeklyActiveBreaks(): Promise<ActiveBreak[]> {
  const user = auth.currentUser;
  if (!user) return [];

  const { start, end } = getWorkWeekBounds(new Date());
  const ref = collection(db, "users", user.uid, "activeBreaks");

  const q = query(ref, where("date", ">=", start), where("date", "<=", end));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((docSnap) => {
    const data = docSnap.data();

    const session: ActiveBreak = {
      id: docSnap.id,
      fitnessTime: data.fitnessTime || 0,
      date: data.date,
      updatedAt: (data.updatedAt as Timestamp)?.toDate?.() || new Date(),
    };

    return session;
  });
}

export async function getWeeklyActiveBreaksPerformed(): Promise<ActiveBreak[]> {
  const user = auth.currentUser;
  if (!user) return [];

  const ref = collection(db, "users", user.uid, "activityHistory");
  const mapDocs = (docs: { id: string; data: () => Record<string, unknown> }[]): ActiveBreak[] =>
    docs.map((docSnap) => {
      const data = docSnap.data();

      const session: ActiveBreak = {
        id: docSnap.id,
        fitnessTime: (data.fitnessTime as number) || 0,
        date: (data.date as string) || "",
        updatedAt: (data.updatedAt as Timestamp)?.toDate?.() || new Date(),
      };

      return session;
    });

  const today = new Date();
  const currentWeek = getWorkWeekBounds(today);
  const currentWeekQuery = query(
    ref,
    where("date", ">=", currentWeek.start),
    where("date", "<=", currentWeek.end),
  );
  const currentWeekSnap = await getDocs(currentWeekQuery);
  const currentWeekSessions = mapDocs(currentWeekSnap.docs);

  // On Monday, prefer last week's stats when available so users still see
  // meaningful weekly history instead of an almost-empty new week.
  if (today.getDay() === 1) {
    const previousWeek = getPreviousWorkWeekBounds(today);
    const previousWeekQuery = query(
      ref,
      where("date", ">=", previousWeek.start),
      where("date", "<=", previousWeek.end),
    );
    const previousWeekSnap = await getDocs(previousWeekQuery);
    if (!previousWeekSnap.empty) {
      return mapDocs(previousWeekSnap.docs);
    }
  }

  return currentWeekSessions;
}

export async function getActivityCount(): Promise<number> {
  const user = auth.currentUser;
  if (!user) return 0;

  const ref = collection(db, "users", user.uid, "activityHistory");
  const querySnapshot = await getDocs(ref);

  return querySnapshot.docs.length;
}

export async function getActivityCountInRange(
  startDate: Date | string,
  endDate?: Date | string,
  breakType?: string,
): Promise<number> {
  const user = auth.currentUser;
  if (!user) return 0;

  const start = normalizeToDateString(startDate);
  const end = normalizeToDateString(endDate ?? new Date());
  const normalizedBreakType = breakType ? normalizeBreakType(breakType) : undefined;

  const ref = collection(db, "users", user.uid, "activityHistory");
  let q = query(ref, where("date", ">=", start), where("date", "<=", end));
  if (normalizedBreakType && !isStepCategory(breakType)) {
    q = query(q, where("breakType", "==", normalizedBreakType));
  }

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.length;
}

export async function getDailyActivityCountsInRange(
  startDate: Date | string,
  endDate?: Date | string,
  breakType?: string,
): Promise<Record<string, number>> {
  const user = auth.currentUser;
  if (!user) return {};

  const start = normalizeToDateString(startDate);
  const end = normalizeToDateString(endDate ?? new Date());
  const normalizedBreakType = breakType ? normalizeBreakType(breakType) : undefined;

  const ref = collection(db, "users", user.uid, "activityHistory");
  let q = query(ref, where("date", ">=", start), where("date", "<=", end));
  if (normalizedBreakType && !isStepCategory(breakType)) {
    q = query(q, where("breakType", "==", normalizedBreakType));
  }
  const querySnapshot = await getDocs(q);

  const counts: Record<string, number> = {};
  querySnapshot.docs.forEach((docSnap) => {
    const date = docSnap.data().date;
    if (!date) return;
    counts[date] = (counts[date] || 0) + 1;
  });

  return counts;
}

export async function getActivityHistoryCount(): Promise<number> {
  const user = auth.currentUser;
  if (!user) return 0;

  const ref = collection(db, "users", user.uid, "activityHistory");
  const querySnapshot = await getDocs(ref);

  return querySnapshot.docs.length;
}

// --- TanStack Hooks ---

export const useTodaysFitnessTotal = () => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ["fitness", "today", userId],
    queryFn: getTodaysFitnessTotal,
    enabled: !!userId,
  });
};

export const useWeeklyActiveBreaks = () => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ["fitness", "weekly", userId],
    queryFn: getWeeklyActiveBreaks,
    enabled: !!userId,
  });
};

export const useWeeklyActiveBreaksPerformed = () => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ["fitness", "weekly-performed", userId],
    queryFn: getWeeklyActiveBreaksPerformed,
    enabled: !!userId,
  });
};

export const useActivityCount = () => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ["fitness", "count", userId],
    queryFn: getActivityCount,
    enabled: !!userId,
  });
};

export const useActivityCountInRange = (
  startDate?: Date | string,
  endDate?: Date | string,
) => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ['fitness', 'count', 'range', userId, String(startDate ?? ''), String(endDate ?? '')],
    queryFn: () => getActivityCountInRange(startDate as Date | string, endDate),
    enabled: !!userId && !!startDate,
  });
};
