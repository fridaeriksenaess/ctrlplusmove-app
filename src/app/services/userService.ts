import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch
} from "firebase/firestore";
import { auth, db } from "../../../firebase";
import { badgeDefinitions } from "../utils/badges";
import { getLocalDateString } from "../utils/dateUtils";
import { shouldIncrementWeekdayStreak } from "../utils/streakUtils";
import { checkLevelUp } from "../utils/xpSystem";

export type UserProfile = {
  email: string;
  username: string;
  streak: number;
  createdAt: Date;
  totalXp: number;
  level: number;
  uuid: string;
  lastActiveDate?: string;
  stepGoal?: number;
};

export type UserBadge = {
  badgeId: string;
  unlocked: boolean;
};

const getUserBadgesCollection = (userId: string) =>
  collection(db, "users", userId, "badges");

const ensureUserBadgesInitialized = async (userId: string) => {
  const badgesRef = getUserBadgesCollection(userId);
  const badgesSnap = await getDocs(badgesRef);

  if (!badgesSnap.empty) {
    return;
  }

  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);
  const legacyCompletedBadgeIds = Array.from(
    new Set((userSnap.data()?.completedBadgeIds || []) as string[])
  );
  const batch = writeBatch(db);

  badgeDefinitions.forEach((badge) => {
    batch.set(doc(badgesRef, badge.id), {
      badgeId: badge.id,
      unlocked: legacyCompletedBadgeIds.includes(badge.id),
      updatedAt: serverTimestamp(),
    });
  });

  if (legacyCompletedBadgeIds.length > 0) {
    batch.update(userRef, {
      completedBadgeIds: deleteField(),
    });
  }

  await batch.commit();
};

export type Friend = {
  uid: string;
  username: string;
  status?: 'incoming' | 'outgoing' | 'accepted';
  addedAt?: any;
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const user = auth.currentUser;

  if (!user) return null;

  const docRef = doc(db, "users", user.uid);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) return null;

  return docSnap.data() as UserProfile;
}

export async function getUnlockedBadgeIds(): Promise<string[]> {
  const user = auth.currentUser;
  if (!user) return [];

  await ensureUserBadgesInitialized(user.uid);

  const badgesSnap = await getDocs(getUserBadgesCollection(user.uid));

  return badgesSnap.docs
    .map((docSnap) => docSnap.data() as UserBadge)
    .filter((badge) => badge.unlocked)
    .map((badge) => badge.badgeId);
}

export async function addCompletedBadgeIds(badgeIds: string[]) {
  const user = auth.currentUser;
  if (!user || badgeIds.length === 0) return [];

  try {
    await ensureUserBadgesInitialized(user.uid);
    const normalizedBadgeIds = Array.from(new Set(badgeIds));

    return await runTransaction(db, async (transaction) => {
      const newBadgeIds: string[] = [];
      const badgeRefs = normalizedBadgeIds.map((badgeId) => ({
        badgeId,
        ref: doc(db, "users", user.uid, "badges", badgeId),
      }));

      // Firestore transactions require all reads before any writes.
      const badgeSnaps = await Promise.all(
        badgeRefs.map(({ ref }) => transaction.get(ref)),
      );

      for (let index = 0; index < badgeRefs.length; index += 1) {
        const { badgeId, ref } = badgeRefs[index];
        const snap = badgeSnaps[index];
        const alreadyUnlocked =
          snap.exists() &&
          (snap.data() as Partial<UserBadge>)?.unlocked === true;

        if (alreadyUnlocked) continue;

        transaction.set(
          ref,
          {
            badgeId,
            unlocked: true,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
        newBadgeIds.push(badgeId);
      }
      return newBadgeIds;
    });
  } catch (error) {
    console.error("Badge Update Error:", error);
    return [];
  }
}

export async function addXpToUser(xpGained: number) {
  const user = auth.currentUser;
  if (!user) return null;

  try {
    const userRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(userRef);

    if (!docSnap.exists()) return null;
    const data = docSnap.data();

    const levelUpInfo = checkLevelUp(data.totalXp || 0, xpGained);

    await updateDoc(userRef, {
      totalXp: levelUpInfo.totalXp,
      level: levelUpInfo.newLevel,
    });

    return levelUpInfo;
  } catch (error) {
    console.error("XP Update Error:", error);
    return null;
  }
}
export const updateStepGoal = async (newGoal: number) => {
  const user = auth.currentUser;
  if (!user) return;

  const userRef = doc(db, "users", user.uid);
  await updateDoc(userRef, { stepGoal: newGoal });
};

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const usersRef = collection(db, "users");
  const usernameQuery = query(
    usersRef,
    where("username", "==", username.trim()),
    limit(1),
  );

  const querySnapshot = await getDocs(usernameQuery);

  return querySnapshot.empty;
}

export async function searchUserByUsersname(username: string): Promise<Friend[]> {
  if (!username.trim()) return [];

  const usersRef = collection(db, "users");

  const searchString = username.toLowerCase().trim();

  const findUserQuery = query(
    usersRef,
    where("username", ">=", searchString),
    where("username", "<=", searchString + "\uf8ff")
  );

  const querySnapshot = await getDocs(findUserQuery);

  return querySnapshot.docs.map((doc) => ({
    uid: doc.id,
    ...doc.data(),
  })) as Friend[];
}

export async function retrieveFriendsList(): Promise<Friend[] | null> {
  const user = auth.currentUser;
  if (!user) return null;

  const friendsRef = collection(db, "users", user.uid, "friends");
  const friendsSnap = await getDocs(friendsRef);

  return friendsSnap.docs.map((doc) => ({
    uid: doc.id,
    ...doc.data(),
  })) as Friend[];
}

export async function sendFriendRequest(friendId: string, friendData: any) {
  const currentUser = auth.currentUser;

  if (!currentUser || currentUser.uid === friendId) return;

  const username = await getCurrentUserProfile();

  const batch = writeBatch(db);

  const currentUserFriendRef = doc(
    db,
    "users",
    currentUser.uid,
    "friends",
    friendId,
  );

  batch.set(currentUserFriendRef, {
    uid: friendId,
    username: friendData.username,
    status: "outgoing",
    addedAt: serverTimestamp(),
  });

  const myFriendFriendsRef = doc(
    db,
    "users",
    friendId,
    "friends",
    currentUser.uid,
  );

  batch.set(myFriendFriendsRef, {
    uid: currentUser.uid,
    username: username?.username,
    status: "incoming",
    addedAt: serverTimestamp(),
  });

  await batch.commit();
}

export async function acceptFriendRequest(friendId: string) {
  const currentUser = auth.currentUser;
  if (!currentUser) return;

  const batch = writeBatch(db);

  const currentUserFriendRef = doc(
    db,
    "users",
    currentUser.uid,
    "friends",
    friendId,
  );

  const myFriendFriendsRef = doc(
    db,
    "users",
    friendId,
    "friends",
    currentUser.uid,
  );

  batch.update(currentUserFriendRef, { status: "accepted" })
  batch.update(myFriendFriendsRef, { status: "accepted" })

  await batch.commit();
}

export async function removeFriend(friendId: string) {
  const currentUser = auth.currentUser;

  if (!currentUser) return;

  const batch = writeBatch(db);

  const currentUserFriendRef = doc(
    db,
    "users",
    currentUser.uid,
    "friends",
    friendId,
  );
  const myFriendFriendsRef = doc(
    db,
    "users",
    friendId,
    "friends",
    currentUser.uid,
  );

  batch.delete(currentUserFriendRef);
  batch.delete(myFriendFriendsRef);

  await batch.commit();
}

export const useCurrentUserProfile = () => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ['user', 'profile', userId],
    queryFn: getCurrentUserProfile,
    enabled: !!userId,
  });
};

export const useUnlockedBadgeIds = () => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ['user', 'badges', userId],
    queryFn: getUnlockedBadgeIds,
    enabled: !!userId,
  });
};

export const useSearchUser = (username: string) => {
  return useQuery({
    queryKey: ['user', 'search', username],
    queryFn: () => searchUserByUsersname(username),
    enabled: !!username && username.length > 2,
  });
};

export const useFriendsList = () => {
  const userId = auth.currentUser?.uid;
  return useQuery({
    queryKey: ['user', 'friends', userId],
    queryFn: retrieveFriendsList,
    enabled: !!userId,
  });
};

export const useSendFriendRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ friendId, friendData }: { friendId: string; friendData: any }) => sendFriendRequest(friendId, friendData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'friends'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'search'] });
    },
  });
};

export const useAcceptFriendRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (friendId: string) => acceptFriendRequest(friendId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'friends'] });
    },
  });
};

export const useRemoveFriend = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (friendId: string) => removeFriend(friendId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', 'friends'] });
    },
  });
};

export async function updateUserStreak(userId: string): Promise<number> {
  const userRef = doc(db, "users", userId);
  const today = getLocalDateString();

  return await runTransaction(db, async (transaction) => {
    const userDoc = await transaction.get(userRef);

    if (!userDoc.exists()) {
      throw new Error("User document does not exist!");
    }

    const lastActiveDate = userDoc.data().lastActiveDate ?? "";
    const currentStreak = userDoc.data().streak ?? 0;

    if (lastActiveDate === today) {
      return currentStreak;
    }

    let newStreak = 1;

    if (shouldIncrementWeekdayStreak(lastActiveDate, today)) {
      newStreak = currentStreak + 1;
    }

    transaction.update(userRef, {
      streak: newStreak,
      lastActiveDate: today,
    });

    return newStreak;
  });
}
