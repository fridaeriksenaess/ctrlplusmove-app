import { getActivityCountInRange } from "@/app/services/activityService";
import {
  acceptDuoChallenge,
  completeDuoChallenge,
  declineDuoChallenge,
  updateDuoChallengeProgress,
} from "@/app/services/challengeService";
import { addCompletedBadgeIds, addXpToUser, Friend } from "@/app/services/userService";
import { commonStyles } from "@/app/theme/commonStyles";
import { DuoChallenge } from "@/app/types/challenge";
import { getChallengeBadgeIds } from "@/app/utils/badges";
import { formatDate, resolveDate } from "@/app/utils/formatters";
import { duoChallengeXpReward } from "@/app/utils/xpSystem";
import { useEffect, useState } from "react";
import { View } from "react-native";
import {
  Button,
  Card,
  List,
  Modal,
  Portal,
  SegmentedButtons,
  Text,
} from "react-native-paper";
import { getStepsInRange } from "../../../healthkit/services";

interface ChallengeProps {
  activeChallenges: DuoChallenge[];
  currentUserId: string;
  friends: Friend[];
  onRefresh: () => void;
}

export default function ActiveDuoChallenges({
  activeChallenges,
  currentUserId,
  friends,
  onRefresh,
}: ChallengeProps) {
  const [selected, setSelected] = useState<DuoChallenge | null>(null);
  const [mode, setMode] = useState<"active" | "completed">("active");
  const [localProgress, setLocalProgress] = useState<Record<string, number>>(
    {},
  );

  const isStepsChallenge = (category: string) =>
    ["steps", "walking", "walk"].includes(category.toLowerCase());

  const handleAccept = async (id: string) => {
    try {
      await acceptDuoChallenge(id);
      onRefresh();
    } catch (error) {
      console.log(error);
    }
  };

  const handleDecline = async (id: string) => {
    try {
      await declineDuoChallenge(id);
      onRefresh();
    } catch (error) {
      console.log(error);
    }
  };

  const usernameByUid = friends.reduce<Record<string, string>>(
    (acc, friend) => {
      acc[friend.uid] = friend.username;
      return acc;
    },
    {},
  );

  const getDisplayName = (uid: string) => {
    if (uid === currentUserId) return "You";
    const name = usernameByUid[uid];
    if (!name) {
      return "Friend";
    }
    return name;
  };

  const decideWinner = (challenge: DuoChallenge) => {
    const [uid1, uid2] = challenge.participants || [];
    const progress1 = challenge.progress?.[uid1] || 0;
    const progress2 = challenge.progress?.[uid2] || 0;

    if (progress1 > progress2) return uid1;
    if (progress2 > progress1) return uid2;
    return "draw";
  };

  useEffect(() => {
    const syncCurrentUserProgress = async () => {
      const updates: Record<string, number> = {};
      const now = new Date();

      await Promise.all(
        activeChallenges.map(async (challenge) => {
          if (challenge.status !== "active") return;
          if (!challenge.participants?.includes(currentUserId)) return;

          const start = resolveDate(challenge.startDate);
          const rawEnd = resolveDate(challenge.endDate);
          if (!start || !rawEnd) return;

          if (rawEnd < now) {
            const winnerId = decideWinner(challenge);
            await completeDuoChallenge(challenge.id, winnerId);
            const xpGained = duoChallengeXpReward(winnerId, currentUserId);
            const levelUpInfo = await addXpToUser(xpGained);
            const badgeIdsToUnlock = [
              ...getChallengeBadgeIds("completed-challenge"),
              ...(winnerId === currentUserId
                ? getChallengeBadgeIds("won-challenge")
                : []),
            ];
            await addCompletedBadgeIds(badgeIdsToUnlock);

            if (levelUpInfo?.leveledUp) {
              console.log(`Leveled up to ${levelUpInfo.newLevel}!`);
            }
            onRefresh();
            return;
          }

          const end = now;
          const progress = isStepsChallenge(challenge.category)
            ? await getStepsInRange(start, end)
            : await getActivityCountInRange(start, end);

          updates[challenge.id] = progress;

          // Sync local progress to DB
          await updateDuoChallengeProgress(
            challenge.id,
            currentUserId,
            progress,
          );
        }),
      );

      if (Object.keys(updates).length > 0) {
        setLocalProgress((prev) => ({ ...prev, ...updates }));
      }
    };

    syncCurrentUserProgress().catch((error) => {
      console.error("Sync Error:", error);
    });
  }, [activeChallenges, currentUserId, onRefresh]);

  if (!currentUserId) return null;
  if (activeChallenges.length === 0) return null;

  const filteredChallenges = activeChallenges.filter((c) => {
    const now = new Date();
    const end = resolveDate(c.endDate);
    const isPast = end && end < now;
    if (mode === "active") {
      return (c.status === "active" || c.status === "pending") && !isPast;
    } else {
      return c.status === "completed" || c.status === "unfulfilled" || isPast;
    }
  });

  return (
    <>
      <Card style={commonStyles.sectionCard}>
        <Card.Title
          title={
            mode === "active" ? "Current Challenges with Friends" : "Completed"
          }
          titleStyle={{ textAlign: "center" }}
        />
        <Card.Content>
          <SegmentedButtons
            value={mode}
            onValueChange={(v) => setMode(v as any)}
            buttons={[
              { value: "active", label: "Active" },
              { value: "completed", label: "Finished" },
            ]}
            style={commonStyles.sectionControls}
          />

          {filteredChallenges.length === 0 ? (
            <Text style={{ textAlign: "center", marginVertical: 16 }}>
              No {mode === "active" ? "active" : "completed"} challenges
            </Text>
          ) : (
            filteredChallenges.map((challenge) => {
              const isCreator = challenge.creatorId === currentUserId;
              const isInvitee =
                challenge.participants &&
                challenge.participants.includes(currentUserId) &&
                !isCreator;

              return (
                <List.Item
                  key={challenge.id}
                  title={`${challenge.title} with ${
                    challenge.participants
                      ?.filter((uid) => uid !== currentUserId)
                      .map(getDisplayName)
                      .join(", ") || "friend"
                  }`}
                  description={`${challenge.description}`}
                  onPress={() => setSelected(challenge)}
                  right={() => {
                    if (challenge.status === "pending") {
                      if (isInvitee) {
                        return (
                          <View style={{ flexDirection: "row" }}>
                            <Button
                              mode="text"
                              onPress={() => handleAccept(challenge.id)}
                            >
                              Accept
                            </Button>
                            <Button
                              mode="text"
                              textColor="red"
                              onPress={() => handleDecline(challenge.id)}
                            >
                              Decline
                            </Button>
                          </View>
                        );
                      }
                      return <Text>Pending</Text>;
                    }
                    return null;
                  }}
                />
              );
            })
          )}
        </Card.Content>
      </Card>

      <Portal>
        <Modal
          visible={!!selected}
          onDismiss={() => setSelected(null)}
          contentContainerStyle={{
            margin: 16,
            padding: 16,
            backgroundColor: "white",
            borderRadius: 12,
          }}
        >
          {selected && (
            <>
              <Text variant="titleLarge">{selected.title}</Text>
              <Text variant="bodyMedium" style={{ marginTop: 8 }}>
                {selected.description}
              </Text>
              <Text style={{ marginTop: 12 }}>
                Category: {selected.category}
              </Text>
              <Text>Status: {selected.status}</Text>
              <Text>
                Type:
                {isStepsChallenge(selected.category) ? "Steps" : "Activities"}
              </Text>
              <Text>
                Winner:{" "}
                {selected.winnerId === "draw"
                  ? "It's a draw!"
                  : selected.winnerId
                    ? getDisplayName(selected.winnerId)
                    : "TBD"}
              </Text>
              <Text>
                XP Reward:
                {selected.status === "completed"
                  ? duoChallengeXpReward(selected.winnerId!, currentUserId)
                  : duoChallengeXpReward(decideWinner(selected), currentUserId)}
              </Text>
              <Text>Start date: {formatDate(selected.startDate)}</Text>
              <Text>End date: {formatDate(selected.endDate)}</Text>
              <Text style={{ marginTop: 8 }}>Progress:</Text>
              {selected.participants?.map((uid) => (
                <Text key={uid} style={{ marginLeft: 8 }}>
                  {getDisplayName(uid)}:{" "}
                  {uid === currentUserId
                    ? (localProgress[selected.id] ??
                      selected.progress?.[uid] ??
                      0)
                    : (selected.progress?.[uid] ?? 0)}
                </Text>
              ))}
              <Button
                mode="contained"
                onPress={() => setSelected(null)}
                style={{ marginTop: 16 }}
              >
                Close
              </Button>
            </>
          )}
        </Modal>
      </Portal>
    </>
  );
}
