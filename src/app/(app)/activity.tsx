import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, View } from "react-native";
import { Modal, Portal } from "react-native-paper";
import { auth } from "../../../firebase";
import { getTodayFitnessTime } from "../../healthkit/fitness";
import ActivityParticipantsCard from "../components/Activities/ActivityParticipantsCard";
import InviteActivityFriendsModal from "../components/Activities/InviteActivityFriendsModal";
import ActivityCompletionScreen from "../components/ActivityCompletion/ActivityCompletionScreen";
import CurrentActivityCard from "../components/Homepage/Activity/CurrentActivity";
import SuggestedSessionsCard from "../components/Homepage/Activity/SuggestedSessionCard";
import { suggestedSessions } from "../constants/suggestedsessionslibrary";
import { useActivityParticipants } from "../services/challengeService";
import { completeActivitySession } from "../services/gamificationService";
import { useUserSchedule } from "../services/scheduleService";
import { getCurrentUserProfile, useFriendsList } from "../services/userService";
import { commonStyles } from "../theme/commonStyles";
import { Activity } from "../types/schedule";
import { getLocalDateString } from "../utils/dateUtils";
import { getLevelFromXp } from "../utils/xpSystem";

// --- Types ---
interface Exercise {
  name: string;
  description: string;
}

interface Session {
  title: string;
  duration: string;
  description: string;
  location?: string;
  exercises: Exercise[];
}

interface CompletionData {
  activityTitle: string;
  minutes: string;
  points: string;
  xpEarned?: number;
  currentLevel?: number;
  milestoneLevel?: number;
  xpInLevel?: number;
  xpNeeded?: number;
  newBadgeIds: string[];
}

const parseActivityTime = (activity: Activity): Date =>
  activity.startTime.includes("T") || activity.startTime.includes("Z")
    ? new Date(activity.startTime)
    : new Date(`${activity.date}T${activity.startTime}`);

const getParam = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

const wasCreatedByUser = (activity: Activity | null, userId?: string) => {
  if (!activity || !userId) return false;

  const activityCreatorId = activity.creatorId ?? activity.userId;

  return !activityCreatorId || activityCreatorId === userId;
};

const supportsSuggestedActivities = (activity: Activity | null) => {
  if (!activity || activity.type !== "break") return false;
  const breakType = (activity.breakType || "").toLowerCase();
  return breakType === "yoga" || breakType === "stretch";
};

const getSuggestedSessions = (activity: Activity | null): Session[] => {
  const breakType = (activity?.breakType || "").toLowerCase();
  if (breakType === "yoga") return suggestedSessions.yoga;
  if (breakType === "stretch") return suggestedSessions.stretch;
  return [];
};

export default function ActivityPage() {
  const params = useLocalSearchParams<{
    activityId?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    type?: string;
  }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [completionData, setCompletionData] = useState<CompletionData | null>(
    null,
  );
  const [isInviteModalVisible, setIsInviteModalVisible] = useState(false);
  const userId = auth.currentUser?.uid;

  const { scheduleData, isLoading: scheduleLoading } = useUserSchedule();

  const { data: userProfile } = useQuery({
    queryKey: ["user", "profile"],
    queryFn: getCurrentUserProfile,
    enabled: !!userId,
  });

  const { data: friendsData } = useFriendsList();
  const friends = friendsData ?? [];

  const { data: todaySteps = "0" } = useQuery({
    queryKey: ["todayFitness", userId],
    queryFn: async () => {
      try {
        const steps = await getTodayFitnessTime();
        return Math.round(steps).toString();
      } catch {
        return "0";
      }
    },
    enabled: !!userId,
  });

  const upcomingActivity = useMemo(() => {
    if (!scheduleData?.activities) return null;
    const activities = scheduleData.activities as Activity[];
    const now = new Date();
    const requestedActivityId = getParam(params.activityId);

    if (requestedActivityId) {
      const selectedById = activities.find(
        (activity) =>
          activity.id === requestedActivityId && !activity.isCompleted,
      );

      if (selectedById) return selectedById;
    }

    const selectedActivity = activities.find(
      (a) =>
        a.date === getParam(params.date) &&
        a.startTime === getParam(params.startTime) &&
        a.endTime === getParam(params.endTime) &&
        a.type === getParam(params.type) &&
        !a.isCompleted,
    );

    if (selectedActivity) return selectedActivity;

    return (
      activities
        .filter((a) => !a.isCompleted && parseActivityTime(a) > now)
        .sort(
          (a, b) =>
            parseActivityTime(a).getTime() - parseActivityTime(b).getTime(),
        )[0] ?? null
    );
  }, [scheduleData?.activities, params]);

  const canInviteFriends = wasCreatedByUser(upcomingActivity, userId);
  const isLocked =
    !!upcomingActivity && upcomingActivity.date !== getLocalDateString();
  const lockedReason = isLocked
    ? "This activity is locked until its scheduled day."
    : undefined;
  const { data: invitationDetails } = useActivityParticipants(upcomingActivity);
  const participants = invitationDetails?.participants ?? [];
  const acceptedFriends = friends.filter(
    (friend) => friend.status === "accepted",
  );
  const canOpenInviteModal =
    !!upcomingActivity &&
    canInviteFriends &&
    !isLocked &&
    acceptedFriends.length > 0;
  const completionNote =
    upcomingActivity?.creatorId && upcomingActivity.creatorId !== userId
      ? "You and your friend each complete this activity independently."
      : participants.length > 0
        ? "Each participant completes this activity independently on their own device."
        : undefined;

  const completeActivityMutation = useMutation({
    mutationFn: ({
      activityId,
      durationSeconds,
      activityType,
    }: {
      activityId: string;
      durationSeconds: number;
      activityType: string;
    }) =>
      completeActivitySession(
        activityId,
        durationSeconds,
        activityType as "work" | "break",
      ),
    onSuccess: async (result, variables) => {
      setCompletionData({
        activityTitle: upcomingActivity?.title ?? "Activity",
        minutes: (variables.durationSeconds / 60).toString(),
        points: result.xpEarned.toString(),
        xpEarned: result.xpEarned,
        currentLevel: result.newLevel,
        milestoneLevel:
          result.leveledUp && (result.newLevel === 5 || result.newLevel === 10)
            ? result.newLevel
            : undefined,
        xpInLevel: result.xpInLevel,
        xpNeeded: result.xpNeeded,
        newBadgeIds: result.newBadgeIds,
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["schedule", userId] }),
        queryClient.invalidateQueries({ queryKey: ["user", "profile"] }),
        queryClient.invalidateQueries({ queryKey: ["user", "badges"] }),
        queryClient.invalidateQueries({ queryKey: ["activity-count"] }),
        queryClient.invalidateQueries({ queryKey: ["activityParticipants"] }),
      ]);
    },
    onError: (error) => {
      console.error("Failed to complete activity:", error);
      Alert.alert("Error", "Failed to complete activity. Please try again.");
    },
  });

  const handleInviteFriend = () => {
    if (canOpenInviteModal) setIsInviteModalVisible(true);
  };

  const handleComplete = async (durationSeconds: number) => {
    if (!upcomingActivity) return;
    if (upcomingActivity.date !== getLocalDateString()) {
      Alert.alert(
        "Unavailable",
        "Only today's activities count toward your streak.",
      );
      return;
    }
    await completeActivityMutation.mutateAsync({
      activityId: upcomingActivity.id ?? "",
      durationSeconds,
      activityType: upcomingActivity.type,
    });
  };

  if (completionData) {
    const xpInfo =
      completionData.currentLevel !== undefined &&
        completionData.xpInLevel !== undefined &&
        completionData.xpNeeded !== undefined
        ? {
          level: completionData.currentLevel,
          xpInLevel: completionData.xpInLevel,
          xpNeeded: completionData.xpNeeded,
        }
        : getLevelFromXp(userProfile?.totalXp || 0);
    return (
      <ActivityCompletionScreen
        activityTitle={completionData.activityTitle}
        minutes={completionData.minutes}
        points={completionData.points}
        steps={todaySteps}
        currentLevel={xpInfo.level.toString()}
        xpInLevel={xpInfo.xpInLevel.toString()}
        xpNeeded={xpInfo.xpNeeded.toString()}
        milestoneLevel={completionData.milestoneLevel}
        newAchievementBadgeIds={completionData.newBadgeIds}
        onClaimReward={() => router.push("/profile")}
        onSeeAllAchievements={() =>
          router.push({
            pathname: "/profile",
            params: { scrollTo: "achievements" },
          })
        }
      />
    );
  }

  if (scheduleLoading || completeActivityMutation.isPending) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {completeActivityMutation.isPending ? (
        <ActivityIndicator />
      ) : (
        <ScrollView>
          <CurrentActivityCard
            activity={upcomingActivity}
            onComplete={handleComplete}
            onBack={() => router.push("/schedule")}
            onInviteFriend={handleInviteFriend}
            canInviteFriends={canOpenInviteModal}
            isLocked={isLocked}
            lockedReason={lockedReason}
            completionNote={completionNote}
            participants={participants}
          />
          {supportsSuggestedActivities(upcomingActivity) && (
            <SuggestedSessionsCard
              sessions={getSuggestedSessions(upcomingActivity)}
            />
          )}
        </ScrollView>
      )}
      <Portal>
        <Modal
          visible={isInviteModalVisible}
          onDismiss={() => setIsInviteModalVisible(false)}
          contentContainerStyle={{
            ...commonStyles.modalContainer,
            width: "90%",
            padding: 12,
            justifyContent: "flex-start",
          }}
          style={{ alignItems: "center" }}
        >
          {upcomingActivity && userProfile ? (
            <View style={{ gap: 8 }}>
              <InviteActivityFriendsModal
                friends={friends}
                activity={upcomingActivity}
                currentUserUsername={userProfile.username}
                canInviteFriends={canInviteFriends}
                onClose={() => setIsInviteModalVisible(false)}
                onSuccess={() => {
                  queryClient.invalidateQueries({
                    queryKey: ["activityParticipants"],
                  });
                  Alert.alert(
                    "Success",
                    "Invitations sent! Your friends will see them on their home page.",
                  );
                }}
              />
              {invitationDetails?.isInviteeView ? (
                <ActivityParticipantsCard
                  invitedByUsername={invitationDetails?.invitedByUsername}
                  isInviteeView={invitationDetails?.isInviteeView}
                  participants={participants}
                />
              ) : null}
            </View>
          ) : null}
        </Modal>
      </Portal>
    </View>
  );
}
