import { useFocusEffect } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { auth, db } from "../../../firebase";
import { Activity, Preferences } from "../types/schedule";
import { getLocalDateString } from "../utils/dateUtils";
import {
  cancelAllBreakReminders,
  DEFAULT_REMINDER_MINUTES,
  scheduleBreakReminders,
} from "./notificationService";

// --- Types ---

export interface ScheduleSettings {
  workStart: string;
  workEnd: string;
  preferences: Preferences;
}

interface FetchResult {
  settings: ScheduleSettings;
  activities: Activity[];
}

// --- Logic ---

const DEFAULT_SETTINGS: ScheduleSettings = {
  workStart: "08:00",
  workEnd: "16:00",
  preferences: { activities: [], goals: [], frequency: "" },
};

const sanitizeActivityForSave = (activity: Activity): Omit<Activity, "id"> => {
  const cleaned = Object.fromEntries(
    Object.entries(activity).filter(([, value]) => value !== undefined)
  ) as Activity;

  delete (cleaned as Partial<Activity>).id;

  return cleaned as Omit<Activity, "id">;
};

export const saveUserSchedule = async (
  userId: string,
  activities: Activity[],
  workStart: string,
  workEnd: string,
  preferences: Preferences
) => {
  if (!userId) throw new Error("No User ID provided");

  const scheduleRef = collection(db, "users", userId, "schedule");
  const fitnessRef = collection(db, "users", userId, "activeBreaks");
  const batch = writeBatch(db);

  const [scheduleSnap, fitnessSnap] = await Promise.all([
    getDocs(scheduleRef),
    getDocs(query(fitnessRef, where("type", "==", "break"))),
  ]);

  scheduleSnap.docs.forEach((d) => d.id !== "settings" && batch.delete(d.ref));
  fitnessSnap.docs.forEach((d) => batch.delete(d.ref));

  batch.set(doc(scheduleRef, "settings"), {
    workStart,
    workEnd,
    preferences,
    updatedAt: serverTimestamp(),
  });

  const activitiesWithIds = activities.map((activity) => {
    const targetColl = activity.type === "break" ? fitnessRef : scheduleRef;
    const docRef = doc(targetColl);
    const cleanedActivity = sanitizeActivityForSave(activity);

    batch.set(docRef, {
      ...cleanedActivity,
      id: docRef.id,
      userId,
      creatorId: cleanedActivity.creatorId ?? userId,
      isCompleted: cleanedActivity.isCompleted ?? false,
      updatedAt: serverTimestamp(),
    });

    return {
      ...activity,
      id: docRef.id,
    };
  });

  await batch.commit();
  await scheduleBreakReminders(
    activitiesWithIds.filter((activity) => activity.type === "break")
  );
};

export const fetchUserSchedule = async (userId: string): Promise<FetchResult> => {
  if (!userId) return { settings: DEFAULT_SETTINGS, activities: [] };

  const scheduleRef = collection(db, "users", userId, "schedule");
  const fitnessRef = collection(db, "users", userId, "activeBreaks");

  const [scheduleSnap, fitnessSnap] = await Promise.all([
    getDocs(scheduleRef),
    getDocs(query(fitnessRef, where("type", "==", "break"))),
  ]);

  let settings = { ...DEFAULT_SETTINGS };
  const activities: Activity[] = [];

  scheduleSnap.docs.forEach((docSnap) => {
    const data = docSnap.data();
    if (docSnap.id === "settings") {
      settings = {
        workStart: data.workStart || settings.workStart,
        workEnd: data.workEnd || settings.workEnd,
        preferences: data.preferences || settings.preferences,
      };
    } else {
      activities.push({
        ...data,
        id: docSnap.id,
      } as Activity);
    }
  });

  fitnessSnap.docs.forEach((docSnap) => {
    activities.push({
      ...docSnap.data(),
      id: docSnap.id,
    } as Activity);
  });

  return { settings, activities };
};

export const deleteUserSchedule = async (userId: string) => {
  if (!userId) return;

  const scheduleRef = collection(db, "users", userId, "schedule");
  const fitnessRef = collection(db, "users", userId, "activeBreaks");
  const batch = writeBatch(db);

  const [sSnap, fSnap] = await Promise.all([
    getDocs(scheduleRef),
    getDocs(query(fitnessRef, where("type", "==", "break"))),
  ]);

  sSnap.docs.forEach((d) => batch.delete(d.ref));
  fSnap.docs.forEach((d) => batch.delete(d.ref));

  await batch.commit();
  await cancelAllBreakReminders();
};

// --- Hooks ---

const useFetchUserSchedule = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["schedule", userId],
    queryFn: () => fetchUserSchedule(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });
};

const useAuthUserId = () => {
  const [userId, setUserId] = useState<string | undefined>(() => auth.currentUser?.uid);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setUserId(user?.uid);
    });
  }, []);

  return userId;
};

export const useSyncBreakReminders = () => {
  const queryClient = useQueryClient();
  const userId = useAuthUserId();
  const scheduleQuery = useFetchUserSchedule(userId);
  const schedule = scheduleQuery.data?.activities || [];
  const allBreaks = schedule.filter((activity) => activity.type === "break");
  const reminderSyncKey = allBreaks.map((activity) => [
    activity.id || "",
    activity.startTime,
    activity.endTime,
    activity.isCompleted ? "done" : "pending",
  ]);


  useQuery({
    queryKey: ["break-reminders", userId, DEFAULT_REMINDER_MINUTES, reminderSyncKey],
    enabled: !!userId && !scheduleQuery.isLoading,
    staleTime: 60000,
    gcTime: 300000,
    queryFn: async () => {
      if (allBreaks.length === 0) {
        await cancelAllBreakReminders();
        return null;
      }
      await scheduleBreakReminders(allBreaks);
      return null;
    },
  });

  useEffect(() => {
    if (!userId) return;

    const subscription = AppState.addEventListener("change", async (state) => {
      if (state !== "active") return;

      await scheduleQuery.refetch();
      await queryClient.invalidateQueries({ queryKey: ["break-reminders", userId] });
    });

    return () => subscription.remove();
  }, [queryClient, scheduleQuery, userId]);

  return {
    isLoading: scheduleQuery.isLoading,
  };
};

export const useSaveUserSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      userId: string;
      activities: Activity[];
      workStart: string;
      workEnd: string;
      preferences: Preferences;
    }) => saveUserSchedule(params.userId, params.activities, params.workStart, params.workEnd, params.preferences),
    onSuccess: (_, variables) => {
      queryClient.setQueryData(["schedule", variables.userId], {
        settings: {
          workStart: variables.workStart,
          workEnd: variables.workEnd,
          preferences: variables.preferences,
        },
        activities: variables.activities,
      });
      queryClient.invalidateQueries({ queryKey: ["schedule", variables.userId] });
    },
  });
};

export const useUserSchedule = () => {
  const userId = useAuthUserId() || "";

  const {
    data: scheduleData,
    isLoading: isFetching,
    refetch,
  } = useFetchUserSchedule(userId);

  const {
    mutateAsync: saveSchedule,
    isPending: isSaving,
  } = useSaveUserSchedule();

  const getSchedule = async (id: string) => {
    const result = await refetch();
    return result.data || { activities: [], settings: DEFAULT_SETTINGS };
  };

  const savePreferences = async (
    events: Activity[],
    workStart: string,
    workEnd: string,
    preferences: Preferences
  ) => {
    const user = auth.currentUser;
    if (!user) throw new Error("No user logged in");

    await saveSchedule({ userId: user.uid, activities: events, workStart, workEnd, preferences });
  };

  return {
    getSchedule,
    savePreferences,
    isLoading: isFetching || isSaving,
    scheduleData: scheduleData || { activities: [], settings: DEFAULT_SETTINGS },
  };
};

export const useScheduleData = () => {
  const userId = useAuthUserId();

  const scheduleQuery = useFetchUserSchedule(userId);

  useFocusEffect(
    useCallback(() => {
      scheduleQuery.refetch();
    }, [scheduleQuery])
  );

  const schedule = scheduleQuery.data?.activities || [];
  const settings = scheduleQuery.data?.settings;
  const workStart = settings?.workStart || "08:00";
  const workEnd = settings?.workEnd || "16:00";

  const allBreaks = schedule.filter((a: Activity) => a.type === "break");
  const preferences = scheduleQuery.data?.settings?.preferences || { activities: [], goals: [], frequency: "" };

  const todayStr = getLocalDateString();

  const todayBreaks = allBreaks.filter((b) => b.date === todayStr);

  return {
    schedule,
    workStart,
    workEnd,
    preferences,
    breaks: allBreaks,
    todayBreaks,
    isLoading: scheduleQuery.isLoading,
    isRefetching: scheduleQuery.isRefetching,
  };
};
