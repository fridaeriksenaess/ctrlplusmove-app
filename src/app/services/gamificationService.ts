import { auth } from '../../../firebase';
import { getNewlyUnlockedBadgeIds } from '../utils/badges';
import { calculateXpReward } from '../utils/xpSystem';
import { getActivityHistory, markActivityCompleted } from './activityService';
import { wasActivityCompletedWithFriend } from './challengeService';
import { addCompletedBadgeIds, addXpToUser, getCurrentUserProfile, updateUserStreak } from './userService';

export interface ActivityCompletionResult {
    xpEarned: number;
    leveledUp: boolean;
    newLevel?: number;
    previousLevel?: number;
    totalXp?: number;
    xpInLevel?: number;
    xpNeeded?: number;
    newBadgeIds: string[];
}

export const completeActivitySession = async (
    activityId: string | undefined,
    durationSeconds: number,
    type: 'work' | 'break' = 'break'
): Promise<ActivityCompletionResult> => {
    const previousActivities = await getActivityHistory();
    const previousUserProfile = await getCurrentUserProfile();
    let currentStreak = previousUserProfile?.streak || 0;

    let completedActivity;
    if (activityId) {
        completedActivity = await markActivityCompleted(activityId, durationSeconds);
    }

    const userId = auth.currentUser?.uid;
    if (userId) {
        currentStreak = await updateUserStreak(userId);
    }

    const xpEarned = calculateXpReward(durationSeconds);
    const xpResult = await addXpToUser(xpEarned);
    const completedWithFriend = completedActivity
        ? await wasActivityCompletedWithFriend(completedActivity)
        : false;
    const candidateBadgeIds = completedActivity
        ? getNewlyUnlockedBadgeIds({
            completedActivity,
            previousActivities,
            completedWithFriend,
            leveledUp: xpResult?.leveledUp || false,
            currentStreak,
        })
        : [];
    const newBadgeIds = await addCompletedBadgeIds(candidateBadgeIds);

    return {
        xpEarned,
        leveledUp: xpResult?.leveledUp || false,
        newLevel: xpResult?.newLevel,
        previousLevel: xpResult?.previousLevel,
        totalXp: xpResult?.totalXp,
        xpInLevel: xpResult?.xpInLevel,
        xpNeeded: xpResult?.xpNeeded,
        newBadgeIds,
    };
};
