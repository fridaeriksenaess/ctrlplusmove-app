import { useQuery } from "@tanstack/react-query";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../../../firebase";
import { ActivityInvitation } from "../types/activityInvitation";
import { DuoChallenge, SoloChallenge } from "../types/challenge";
import { Activity, ActivityHistoryEntry } from "../types/schedule";
import { getChallengeBadgeIds } from "../utils/badges";
import { getLocalDateString } from "../utils/dateUtils";
import { addCompletedBadgeIds } from "./userService";

export type CreateDuoChallengeInput = Omit<
  DuoChallenge,
  "id" | "progress" | "status" | "creatorId" | "participants"
> & {
  friendId: string;
};

export type SoloChallengeTemplate = {
  id: string;
  title: string;
  description: string;
  category: string;
  type: SoloChallenge["type"];
  goalValue: number;
  unit: string;
  durationDays?: number;
};

export const joinSoloChallenge = async (challenge: SoloChallengeTemplate) => {
  const user = auth.currentUser;
  if (!user) return [];

  const ref = doc(db, "users", user.uid, "soloChallenges", challenge.id);

  let endDate = null;

  if (challenge.durationDays) {
    const end = new Date();
    end.setDate(end.getDate() + challenge.durationDays);
    endDate = Timestamp.fromDate(end);
  }

  const challengeData: SoloChallenge = {
    id: challenge.id,
    title: challenge.title,
    description: challenge.description,
    category: challenge.category,
    type: challenge.type,
    goalValue: challenge.goalValue,
    unit: challenge.unit,
    userId: user.uid,
    progress: 0,
    status: "active",
    startDate: Timestamp.now(),
    endDate: endDate,
  };

  if (challenge.durationDays !== undefined) {
    challengeData.durationDays = challenge.durationDays;
  }

  try {
    await setDoc(ref, challengeData);
    return await addCompletedBadgeIds(
      getChallengeBadgeIds("started-first-challenge"),
    );
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const getSoloChallenges = async (): Promise<SoloChallenge[]> => {
  const user = auth.currentUser;
  if (!user) return [];

  const ref = collection(db, "users", user.uid, "soloChallenges");
  const querySnapshot = await getDocs(ref);

  return querySnapshot.docs.map((doc) => ({
    ...doc.data(),
  })) as SoloChallenge[];
};

export const dropSoloChallenge = async (challengeId: string) => {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "users", user.uid, "soloChallenges", challengeId);

  try {
    await deleteDoc(ref);
  } catch (error) {
    console.log(error);
  }
};

export const createDuoChallenge = async (
  challengeData: CreateDuoChallengeInput,
) => {
  const user = auth.currentUser;
  if (!user) return { docRef: null, newBadgeIds: [] as string[] };

  const { friendId, ...restOfChallenge } = challengeData;

  const finalData: Omit<DuoChallenge, "id"> & {
    createdAt: ReturnType<typeof serverTimestamp>;
  } = {
    ...restOfChallenge,
    creatorId: user.uid,
    participants: [user.uid, challengeData.friendId],
    progress: {
      [user.uid]: 0,
      [challengeData.friendId]: 0,
    },
    status: "pending",
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, "duoChallenges"), finalData);
  const newBadgeIds = await addCompletedBadgeIds(
    [
      ...getChallengeBadgeIds("started-first-challenge"),
      ...getChallengeBadgeIds("challenge-friend"),
    ],
  );
  return { docRef, newBadgeIds };
};

export const getDuoChallenges = async (): Promise<DuoChallenge[]> => {
  const user = auth.currentUser;
  if (!user) return [];

  const ref = collection(db, "duoChallenges");
  const queryy = query(ref, where("participants", "array-contains", user.uid));

  const querySnapshot = await getDocs(queryy);

  return querySnapshot.docs.map((doc) => ({
    ...doc.data(),
    id: doc.id,
    participants: doc.data().participants || [],
  })) as DuoChallenge[];
};

export const declineDuoChallenge = async (id: string) => {
  const ref = doc(db, "duoChallenges", id);
  try {
    await deleteDoc(ref);
  } catch (error) {
    console.log(error);
  }
};

export const acceptDuoChallenge = async (id: string) => {
  const ref = doc(db, "duoChallenges", id);
  await updateDoc(ref, {
    status: "active",
  });
  return await addCompletedBadgeIds([
    ...getChallengeBadgeIds("started-first-challenge"),
    ...getChallengeBadgeIds("challenge-friend"),
  ]);
};

export const updateSoloChallengeProgress = async (
  challengeId: string,
  progress: number,
) => {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "users", user.uid, "soloChallenges", challengeId);
  try {
    await updateDoc(ref, { progress });
  } catch (error) {
    console.log(error);
  }
};

export const updateSoloChallengeMetrics = async (
  challengeId: string,
  progress: number,
  status: SoloChallenge["status"],
) => {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "users", user.uid, "soloChallenges", challengeId);
  try {
    await updateDoc(ref, { progress, status });
  } catch (error) {
    console.log(error);
  }
};

export const updateDuoChallengeProgress = async (
  challengeId: string,
  userId: string,
  progress: number,
) => {
  const ref = doc(db, "duoChallenges", challengeId);
  try {
    await updateDoc(ref, {
      [`progress.${userId}`]: progress,
    });
  } catch (error) {
    console.log(error);
  }
};

export const completeDuoChallenge = async (
  challengeId: string,
  winnerId: string | "draw",
) => {
  const ref = doc(db, "duoChallenges", challengeId);
  try {
    await updateDoc(ref, {
      status: "completed",
      winnerId: winnerId,
    });
  } catch (error) {
    console.log(error);
  }
};

export const useActiveSoloChallenges = () => {
  return useQuery({
    queryKey: ["challenges", "solo", "active"],
    queryFn: getSoloChallenges,
  });
};

export const useDuoChallenges = () => {
  return useQuery({
    queryKey: ["challenges", "duo"],
    queryFn: getDuoChallenges,
  });
};

// Activity Invitation Functions
export type CreateActivityInvitationInput = {
  activityId: string;
  activityTitle: string;
  activityDescription?: string;
  activityType: "work" | "break";
  activityBreakType?: Activity["breakType"];
  activityDate: string;
  activityStartTime: string;
  activityEndTime: string;
  friendId: string;
  friendUsername: string;
  senderUsername: string;
};

export type ActivityParticipant = {
  id: string;
  userId: string;
  username: string;
  status: "accepted" | "pending" | "declined";
};

export type ActivityInvitationDetails = {
  invitedByUsername?: string;
  isInviteeView: boolean;
  participants: ActivityParticipant[];
};

const getActivityOwnerId = (activity: Activity, fallbackUserId?: string) =>
  activity.creatorId ?? activity.userId ?? fallbackUserId;

const getRootActivityId = (activity: Activity) =>
  activity.originalActivityId ?? activity.id ?? "";

const getInvitationDocumentId = (activityId: string, inviteeId: string) =>
  `${activityId}_${inviteeId}`;

const removeUndefinedFields = <T extends Record<string, unknown>>(value: T) =>
  Object.fromEntries(
    Object.entries(value).filter(([, fieldValue]) => fieldValue !== undefined)
  ) as Partial<T>;

export const getActivityInvitationsForActivity = async (
  activityId: string
): Promise<ActivityInvitation[]> => {
  if (!activityId) return [];

  try {
    const ref = collection(db, "activityInvitations");
    const invitationQuery = query(ref, where("activityId", "==", activityId));
    const snapshot = await getDocs(invitationQuery);

    return snapshot.docs.map((docSnap) => ({
      ...(docSnap.data() as ActivityInvitation),
      id: docSnap.id,
    }));
  } catch (error) {
    console.log("Error fetching activity invitations for activity:", error);
    return [];
  }
};

export const getActivityParticipants = async (
  activity: Activity
): Promise<ActivityInvitationDetails> => {
  const user = auth.currentUser;
  const rootActivityId = getRootActivityId(activity);

  if (!user || !rootActivityId) {
    return {
      isInviteeView: false,
      participants: [],
    };
  }

  const invitations = await getActivityInvitationsForActivity(rootActivityId);
  const currentUserId = user.uid;
  const activityOwnerId = getActivityOwnerId(activity, currentUserId);
  const currentUsersInvitation = invitations.find(
    (invitation) => invitation.inviteeId === currentUserId
  );

  const inviteeParticipants = invitations.map((invitation) => ({
    id: invitation.id ?? `${invitation.activityId}-${invitation.inviteeId}`,
    userId: invitation.inviteeId,
    username:
      invitation.inviteeId === currentUserId ? "You" : invitation.inviteeUsername,
    status: invitation.status,
  }));

  if (activityOwnerId === currentUserId) {
    return {
      isInviteeView: false,
      participants: inviteeParticipants,
    };
  }

  return {
    invitedByUsername: currentUsersInvitation?.inviterUsername,
    isInviteeView: true,
    participants: currentUsersInvitation
      ? inviteeParticipants.filter(
        (participant) => participant.userId === currentUserId
      )
      : [],
  };
};

export const wasActivityCompletedWithFriend = async (
  activity: Pick<ActivityHistoryEntry, "creatorId" | "originalActivityId" | "title" | "description">
): Promise<boolean> => {
  const user = auth.currentUser;
  if (!user) return false;

  if (activity.creatorId && activity.creatorId !== user.uid) {
    return true;
  }

  const text = `${activity.title || ""} ${activity.description || ""}`.toLowerCase();
  if (/\bwith\b/.test(text)) {
    return true;
  }

  if (!activity.originalActivityId) {
    return false;
  }

  try {
    const ref = collection(db, "activityInvitations");
    const acceptedInviteQuery = query(
      ref,
      where("inviterId", "==", user.uid),
      where("activityId", "==", activity.originalActivityId),
      where("status", "==", "accepted")
    );
    const snapshot = await getDocs(acceptedInviteQuery);
    return !snapshot.empty;
  } catch (error) {
    console.log("Error checking whether activity was completed with a friend:", error);
    return false;
  }
};

export const createActivityInvitation = async (
  invitationData: CreateActivityInvitationInput
) => {
  const user = auth.currentUser;
  if (!user) throw new Error("Unauthorized");

  const { friendId, friendUsername, senderUsername, ...restOfInvitation } = invitationData;

  if (!invitationData.activityId) {
    throw new Error("Activity not found");
  }

  if (friendId === user.uid) {
    throw new Error("You cannot invite yourself.");
  }

  const scheduleActivityRef = doc(
    db,
    "users",
    user.uid,
    "schedule",
    invitationData.activityId
  );
  const breakActivityRef = doc(
    db,
    "users",
    user.uid,
    "activeBreaks",
    invitationData.activityId
  );

  const [scheduleActivitySnap, breakActivitySnap] = await Promise.all([
    getDoc(scheduleActivityRef),
    getDoc(breakActivityRef),
  ]);

  const activitySnap = scheduleActivitySnap.exists()
    ? scheduleActivitySnap
    : breakActivitySnap.exists()
      ? breakActivitySnap
      : null;

  if (!activitySnap) {
    throw new Error("Activity not found");
  }

  const storedActivity = activitySnap.data() as Activity;
  const activityCreatorId = getActivityOwnerId(storedActivity, user.uid);
  const rootActivityId = getRootActivityId({
    ...storedActivity,
    id: invitationData.activityId,
  });

  if (activityCreatorId && activityCreatorId !== user.uid) {
    throw new Error("Only the activity creator can invite other people.");
  }

  if (storedActivity.date !== getLocalDateString()) {
    throw new Error("Invites are only available on the scheduled day.");
  }

  const friendRef = doc(db, "users", user.uid, "friends", friendId);
  const friendSnap = await getDoc(friendRef);

  if (!friendSnap.exists() || friendSnap.data()?.status !== "accepted") {
    throw new Error("You can only invite accepted friends.");
  }

  if (activityCreatorId && friendId === activityCreatorId) {
    throw new Error("You cannot invite the activity creator to the same activity.");
  }

  if (storedActivity.originalActivityId) {
    throw new Error("Only the activity creator can invite other people.");
  }

  const invitationRef = doc(
    db,
    "activityInvitations",
    getInvitationDocumentId(rootActivityId, friendId)
  );
  const existingInvitationSnap = await getDoc(invitationRef);

  if (existingInvitationSnap.exists()) {
    const existingInvitation = existingInvitationSnap.data() as ActivityInvitation;
    throw new Error(
      existingInvitation.status === "declined"
        ? "This friend has already been invited to this activity."
        : "You have already invited this friend to this activity."
    );
  }

  const finalData: Omit<ActivityInvitation, "id"> & {
    createdAt: ReturnType<typeof serverTimestamp>;
  } = {
    ...restOfInvitation,
    activityId: rootActivityId,
    inviterId: user.uid,
    inviterUsername: senderUsername,
    inviteeId: friendId,
    inviteeUsername: friendUsername,
    status: "pending",
    createdAt: serverTimestamp() as any,
  };

  try {
    await setDoc(invitationRef, removeUndefinedFields(finalData));
    return invitationRef;
  } catch (error) {
    console.log("Error creating activity invitation:", error);
    throw error;
  }
};

export const getActivityInvitations = async (): Promise<ActivityInvitation[]> => {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    const today = getLocalDateString();
    const ref = collection(db, "activityInvitations");
    const queryy = query(
      ref,
      where("inviteeId", "==", user.uid),
      where("activityDate", "==", today),
      where("status", "==", "pending")
    );

    const querySnapshot = await getDocs(queryy);

    return querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as ActivityInvitation[];
  } catch (error) {
    console.log("Error fetching activity invitations:", error);
    return [];
  }
};

export const acceptActivityInvitation = async (invitationId: string) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("No user logged in");

    // Fetch the invitation document
    const invitationRef = doc(db, "activityInvitations", invitationId);
    const invitationSnap = await getDoc(invitationRef);

    if (!invitationSnap.exists()) {
      throw new Error("Invitation not found");
    }

    const invitation = invitationSnap.data() as ActivityInvitation;

    if (invitation.inviteeId !== user.uid) {
      throw new Error("You are not allowed to respond to this invitation.");
    }

    if (invitation.status !== "pending") {
      throw new Error("This invitation has already been handled.");
    }

    // Modify the title to include the inviter's name
    const modifiedTitle = `${invitation.activityTitle} with ${invitation.inviterUsername}`;

    // Create an Activity from the invitation
    const activity: Activity = {
      date: invitation.activityDate,
      startTime: invitation.activityStartTime,
      endTime: invitation.activityEndTime,
      type: invitation.activityType,
      breakType: invitation.activityBreakType,
      title: modifiedTitle,
      description: invitation.activityDescription,
      source: "generated",
      isCompleted: false,
      originalActivityId: invitation.activityId,
    };

    // Add the activity to the user's activeBreaks collection
    const activeBreaksRef = collection(db, "users", user.uid, "activeBreaks");
    const newActivityRef = doc(activeBreaksRef);

    await setDoc(
      newActivityRef,
      removeUndefinedFields({
        ...activity,
        id: newActivityRef.id,
        userId: user.uid,
        creatorId: invitation.inviterId,
        isCompleted: false,
        updatedAt: serverTimestamp(),
      })
    );

    // Update the invitation status
    await updateDoc(invitationRef, {
      status: "accepted",
      respondedAt: serverTimestamp(),
    });
  } catch (error) {
    console.log("Error accepting activity invitation:", error);
    throw error;
  }
};

export const declineActivityInvitation = async (invitationId: string) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("No user logged in");

    const ref = doc(db, "activityInvitations", invitationId);
    const invitationSnap = await getDoc(ref);

    if (!invitationSnap.exists()) {
      throw new Error("Invitation not found");
    }

    const invitation = invitationSnap.data() as ActivityInvitation;

    if (invitation.inviteeId !== user.uid) {
      throw new Error("You are not allowed to respond to this invitation.");
    }

    if (invitation.status !== "pending") {
      throw new Error("This invitation has already been handled.");
    }

    await updateDoc(ref, {
      status: "declined",
      respondedAt: serverTimestamp(),
    });
  } catch (error) {
    console.log("Error declining activity invitation:", error);
    throw error;
  }
};

export const useActivityInvitations = () => {
  return useQuery({
    queryKey: ["activityInvitations"],
    queryFn: getActivityInvitations,
  });
};

export const useActivityParticipants = (activity: Activity | null) => {
  const rootActivityId = activity ? getRootActivityId(activity) : "";

  return useQuery({
    queryKey: ["activityParticipants", rootActivityId, activity?.id],
    queryFn: () => getActivityParticipants(activity as Activity),
    enabled: !!activity && !!rootActivityId,
  });
};
