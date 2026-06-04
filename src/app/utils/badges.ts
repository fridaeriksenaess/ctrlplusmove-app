import { ImageSourcePropType } from "react-native";
import { ActivityHistoryEntry } from "../types/schedule";
import { normalizeBreakType } from "./scheduleGeneration";

export type BadgeDefinition = {
    id: string;
    label: string;
    source: ImageSourcePropType;
    unlockHint: string;
};

export type ChallengeBadgeEvent =
    | "started-first-challenge"
    | "completed-challenge"
    | "won-challenge"
    | "challenge-friend";

type ChallengeBadgeSyncParams = {
    hasStartedChallenge: boolean;
    hasCompletedChallenge: boolean;
};

export const badgeDefinitions: BadgeDefinition[] = [
    {
        id: "blue-5-activities",
        label: "5 Activities Completed",
        source: require("../../../assets/badges/blue5activities.png"),
        unlockHint: "Complete 5 activities.",
    },
    {
        id: "blue-challenge-friend",
        label: "Challenge Friend",
        source: require("../../../assets/badges/bluechallengefriend.png"),
        unlockHint: "Add a friend to start challenge-based achievements.",
    },
    {
        id: "blue-clock",
        label: "50 Minutes Active",
        source: require("../../../assets/badges/blueclock.png"),
        unlockHint: "Reach 50 active minutes in your recent sessions.",
    },
    {
        id: "bluefriendswalk",
        label: "Complete an activity with a Friend",
        source: require("../../../assets/badges/bluefriendswalk.png"),
        unlockHint: "Complete an activity with a friend.",
    },
    {
        id: "blue-podium",
        label: "Challenge Winner",
        source: require("../../../assets/badges/bluepodium.png"),
        unlockHint: "Win a challenge against a friend.",
    },
    {
        id: "blue-streak",
        label: "3 Days Active",
        source: require("../../../assets/badges/bluestreak.png"),
        unlockHint: "Keep your streak going for 3 days.",
    },
    {
        id: "blue-walk",
        label: "First Walk",
        source: require("../../../assets/badges/bluewalk.png"),
        unlockHint: "Complete your first walk.",
    },
    {
        id: "pink-first-challenge",
        label: "First Challenge",
        source: require("../../../assets/badges/pinkfirstchallenge.png"),
        unlockHint: "Start your first challenge.",
    },
    {
        id: "green-5-yoga",
        label: "5 Yoga Sessions",
        source: require("../../../assets/badges/green5yoga.png"),
        unlockHint: "Complete 5 yoga or stretch sessions.",
    },
    {
        id: "green-friends",
        label: "Invite a Friend",
        source: require("../../../assets/badges/greenfriends.png"),
        unlockHint: "Add at least one friend.",
    },
    {
        id: "green-steps",
        label: "Step Goal Reached",
        source: require("../../../assets/badges/greensteps.png"),
        unlockHint: "Reach your step goal",
    },
    {
        id: "orange-5-walks",
        label: "5 Walks Completed",
        source: require("../../../assets/badges/orange5walks.png"),
        unlockHint: "Complete 5 walks.",
    },
    {
        id: "orange-challenge-completed",
        label: "First Challenge Completed",
        source: require("../../../assets/badges/orangechallengecompleted.png"),
        unlockHint: "Complete a challenge.",
    },
    {
        id: "orange-streak",
        label: "7 Days Active",
        source: require("../../../assets/badges/orangestreak.png"),
        unlockHint: "Maintain a 7 day streak.",
    },
    {
        id: "orange-yoga",
        label: "First Yoga Session",
        source: require("../../../assets/badges/orangeyoga.png"),
        unlockHint: "Complete your first yoga or stretch session.",
    },
    {
        id: "pink-10-walks",
        label: "Completed 10 Walks",
        source: require("../../../assets/badges/pink10walks.png"),
        unlockHint: "Complete 10 walks.",
    },
    {
        id: "pink-first-activity",
        label: "First Activity",
        source: require("../../../assets/badges/pinkfirstactivity.png"),
        unlockHint: "Complete your first activity.",
    },
    {
        id: "pink-streak",
        label: "14 Days Active",
        source: require("../../../assets/badges/pinkstreak.png"),
        unlockHint: "Maintain a 14 day streak.",
    },
    {
        id: "yellow-10-activities",
        label: "10 Activities Completed",
        source: require("../../../assets/badges/yellow10activities.png"),
        unlockHint: "Complete 10 activities.",
    },
    {
        id: "yellow-clock",
        label: "20 Minutes Active",
        source: require("../../../assets/badges/yellowclock.png"),
        unlockHint: "Reach 20 active minutes in your recent sessions.",
    },
    {
        id: "yellow-crown",
        label: "Level Up",
        source: require("../../../assets/badges/yellowcrown.png"),
        unlockHint: "Reach a new level by earning XP.",
    },
    {
        id: "yellow-medal",
        label: "Completed 20 Activities",
        source: require("../../../assets/badges/yellowmedal.png"),
        unlockHint: "Complete 20 Activities.",
    },
    {
        id: "yellow-star",
        label: "Completed 10 Activities",
        source: require("../../../assets/badges/yellowstar.png"),
        unlockHint: "Legacy badge for 10 completed activities.",
    },
];

type NewlyUnlockedBadgeParams = {
    completedActivity: Pick<ActivityHistoryEntry, "title" | "description" | "type" | "breakType" | "actualDuration">;
    previousActivities: Pick<ActivityHistoryEntry, "title" | "description" | "type" | "breakType" | "actualDuration">[];
    completedWithFriend?: boolean;
    leveledUp?: boolean;
    currentStreak?: number;
};

const getActivitySearchText = (
    activity: Pick<ActivityHistoryEntry, "title" | "description" | "breakType">
) => `${activity.breakType || ""} ${activity.title || ""} ${activity.description || ""}`.trim().toLowerCase();

const hasBreakType = (
    activity: Pick<ActivityHistoryEntry, "breakType">,
    expectedTypes: string[]
) => {
    if (!activity.breakType) {
        return false;
    }

    const normalizedBreakType = normalizeBreakType(activity.breakType).trim().toLowerCase();
    return expectedTypes.some((expectedType) => normalizedBreakType === expectedType);
};

const hasWholeWord = (text: string, expectedWords: string[]) =>
    expectedWords.some((word) => new RegExp(`\\b${word}\\b`, "i").test(text));

const isWalkActivity = (activity: Pick<ActivityHistoryEntry, "title" | "description" | "type" | "breakType">) => {
    if (hasBreakType(activity, ["walk", "walking"])) {
        return true;
    }

    const text = getActivitySearchText(activity);
    return hasWholeWord(text, ["walk", "walking"]);
};

const isFriendActivity = (
    activity: Pick<ActivityHistoryEntry, "title" | "description">
) => {
    const text = `${activity.title || ""} ${activity.description || ""}`.trim().toLowerCase();
    return /\bwith\b/.test(text);
};

const isYogaActivity = (activity: Pick<ActivityHistoryEntry, "title" | "description" | "type" | "breakType">) => {
    if (hasBreakType(activity, ["yoga", "stretch"])) {
        return true;
    }

    const text = getActivitySearchText(activity);
    return hasWholeWord(text, ["yoga", "stretch"]);
};

const getActivityMinutes = (activity: Pick<ActivityHistoryEntry, "actualDuration">) =>
    Math.max(0, Math.round((activity.actualDuration || 0) / 60));

export const badgeDefinitionMap = new Map(
    badgeDefinitions.map((badge) => [badge.id, badge])
);

export const getBadgeDefinitionsByIds = (badgeIds: string[]) =>
    badgeIds
        .map((badgeId) => badgeDefinitionMap.get(badgeId))
        .filter((badge): badge is BadgeDefinition => Boolean(badge));

export const getChallengeBadgeIds = (event: ChallengeBadgeEvent): string[] => {
    switch (event) {
        case "started-first-challenge":
            return ["pink-first-challenge"];
        case "completed-challenge":
            return ["orange-challenge-completed"];
        case "won-challenge":
            return ["blue-podium"];
        case "challenge-friend":
            return ["blue-challenge-friend"];
        default:
            return [];
    }
};

export const getChallengeStateBadgeIds = ({
    hasStartedChallenge,
    hasCompletedChallenge,
}: ChallengeBadgeSyncParams): string[] => {
    const badgeIds = new Set<string>();

    if (hasStartedChallenge) {
        getChallengeBadgeIds("started-first-challenge").forEach((badgeId) =>
            badgeIds.add(badgeId)
        );
    }

    if (hasCompletedChallenge) {
        getChallengeBadgeIds("completed-challenge").forEach((badgeId) =>
            badgeIds.add(badgeId)
        );
    }

    return Array.from(badgeIds);
};

export const getNewlyUnlockedBadgeIds = ({
    completedActivity,
    previousActivities,
    completedWithFriend = false,
    leveledUp = false,
    currentStreak = 0,
}: NewlyUnlockedBadgeParams): string[] => {
    const newBadgeIds = new Set<string>();

    const previousCompletedCount = previousActivities.length;
    const completedCount = previousCompletedCount + 1;

    const previousTotalMinutes = previousActivities.reduce(
        (total, activity) => total + getActivityMinutes(activity),
        0
    );
    const totalMinutes = previousTotalMinutes + getActivityMinutes(completedActivity);

    const previousWalkCount = previousActivities.filter(isWalkActivity).length;
    const walkCount = previousWalkCount + (isWalkActivity(completedActivity) ? 1 : 0);

    const previousYogaCount = previousActivities.filter(isYogaActivity).length;
    const yogaCount = previousYogaCount + (isYogaActivity(completedActivity) ? 1 : 0);
    const previousFriendActivityCount = previousActivities.filter(isFriendActivity).length;
    const friendActivityCount =
        previousFriendActivityCount +
        (completedWithFriend || isFriendActivity(completedActivity) ? 1 : 0);

    if (completedCount >= 1) {
        newBadgeIds.add("pink-first-activity");
    }

    if (walkCount >= 1) {
        newBadgeIds.add("blue-walk");
    }

    if (friendActivityCount >= 1) {
        newBadgeIds.add("bluefriendswalk");
    }

    if (completedCount >= 5) {
        newBadgeIds.add("blue-5-activities");
    }

    if (yogaCount >= 1) {
        newBadgeIds.add("orange-yoga");
    }

    if (yogaCount >= 5) {
        newBadgeIds.add("green-5-yoga");
    }

    if (walkCount >= 5) {
        newBadgeIds.add("orange-5-walks");
    }

    if (completedCount >= 10) {
        newBadgeIds.add("yellow-10-activities");
    }

    if (completedCount >= 20) {
        newBadgeIds.add("yellow-medal");
    }

    if (currentStreak >= 3) {
        newBadgeIds.add("blue-streak");
    }

    if (currentStreak >= 7) {
        newBadgeIds.add("orange-streak");
    }

    if (currentStreak >= 14) {
        newBadgeIds.add("pink-streak");
    }

    if (walkCount >= 10) {
        newBadgeIds.add("pink-10-walks");
    }

    if (totalMinutes >= 20) {
        newBadgeIds.add("yellow-clock");
    }

    if (totalMinutes >= 50) {
        newBadgeIds.add("blue-clock");
    }

    if (leveledUp) {
        newBadgeIds.add("yellow-crown");
    }

    return Array.from(newBadgeIds);
};
