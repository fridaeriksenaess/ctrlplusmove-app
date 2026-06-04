import { useHealthData } from "@/app/hooks/useHealthData";
import {
  dropSoloChallenge,
  updateSoloChallengeMetrics,
} from "@/app/services/challengeService";
import { addCompletedBadgeIds, addXpToUser } from "@/app/services/userService";
import { commonStyles } from "@/app/theme/commonStyles";
import { SoloChallenge } from "@/app/types/challenge";
import { getChallengeBadgeIds } from "@/app/utils/badges";
import { soloChallengeXpReward } from "@/app/utils/xpSystem";
import { useEffect, useState } from "react";
import { View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Divider,
  List,
  Modal,
  Portal,
  SegmentedButtons,
  Text,
} from "react-native-paper";
import {
  getSoloChallengeDailyBreakdown,
  getSoloChallengeDateKeys,
  getSoloChallengeMetrics,
  getSoloChallengeRange,
} from "../../services/soloChallengeProgressService";

interface ChallengeProps {
  activeChallenges: SoloChallenge[];
  onDropSuccess: () => void;
}

export default function ActiveSoloChallenges({
  activeChallenges: activeSoloChallenges,
  onDropSuccess,
}: ChallengeProps) {
  const [selectedChallenge, setSelectedChallenge] =
    useState<SoloChallenge | null>(null);
  const [dailyBreakdown, setDailyBreakdown] = useState<Record<string, number>>(
    {},
  );
  const [isBreakdownLoading, setIsBreakdownLoading] = useState(false);
  const [mode, setMode] = useState<"active" | "completed">("active");

  const { loading: isHealthLoading } = useHealthData();
  const isTimedChallenge = (challenge: SoloChallenge) =>
    challenge.type === "timed" && challenge.durationDays !== undefined;

  useEffect(() => {
    if (isHealthLoading || activeSoloChallenges.length === 0) return;

    const syncAllChallenges = async () => {
      for (const challenge of activeSoloChallenges) {
        const shouldSync =
          challenge.type === "milestone"
            ? challenge.status !== "completed"
            : challenge.status === "active";

        if (!shouldSync) continue;

        const metrics = await getSoloChallengeMetrics(challenge);
        if (!metrics) continue;

        if (metrics.status === "completed") {
          const xpGained = soloChallengeXpReward(challenge);
          const levelUpInfo = await addXpToUser(xpGained);
          await updateSoloChallengeMetrics(
            challenge.id,
            metrics.progress,
            "completed",
          );
          await addCompletedBadgeIds(
            getChallengeBadgeIds("completed-challenge"),
          );

          if (levelUpInfo?.leveledUp) {
            console.log(`Leveled up to ${levelUpInfo.newLevel}!`);
          }
          continue;
        }
        if (metrics.status === "unfulfilled") {
          await updateSoloChallengeMetrics(
            challenge.id,
            metrics.progress,
            "unfulfilled",
          );
          continue;
        }
        if (metrics.progress !== challenge.progress) {
          await updateSoloChallengeMetrics(
            challenge.id,
            metrics.progress,
            "active",
          );
        }
      }
    };

    syncAllChallenges().catch(console.error);
  }, [activeSoloChallenges, isHealthLoading]);

  useEffect(() => {
    if (!selectedChallenge) return;
    const fetchDetails = async () => {
      if (!isTimedChallenge(selectedChallenge)) {
        setDailyBreakdown({});
        setIsBreakdownLoading(false);
        return;
      }

      setIsBreakdownLoading(true);
      const duration = selectedChallenge.durationDays || 1;
      const range = getSoloChallengeRange(
        selectedChallenge.startDate,
        duration,
      );

      if (!range) {
        setDailyBreakdown({});
        setIsBreakdownLoading(false);
        return;
      }

      const data = await getSoloChallengeDailyBreakdown(
        selectedChallenge,
        range,
      );
      setDailyBreakdown(data);
      setIsBreakdownLoading(false);
    };
    fetchDetails();
  }, [selectedChallenge]);

  const dropChallenge = async (id: string) => {
    try {
      await dropSoloChallenge(id);
      onDropSuccess();
    } catch (error) {
      console.log(error);
    }
  };

  const filteredChallenges = activeSoloChallenges.filter((c) => {
    if (mode === "active") return c.status === "active";
    return c.status === "completed" || c.status === "unfulfilled";
  });
  const selectedChallengeIsTimed = selectedChallenge
    ? isTimedChallenge(selectedChallenge)
    : false;
  const selectedChallengeRange = selectedChallenge
    ? selectedChallengeIsTimed
      ? getSoloChallengeRange(
        selectedChallenge.startDate,
        selectedChallenge.durationDays || 1,
      )
      : null
    : null;
  const selectedChallengeDateKeys = selectedChallengeRange
    ? getSoloChallengeDateKeys(
      selectedChallengeRange.start,
      selectedChallenge?.durationDays || 1,
    )
    : [];

  return (
    <>
      <Card style={[commonStyles.sectionCard, { marginTop: 16 }]}>
        <Card.Title
          title="Solo Challenges"
          titleStyle={{ textAlign: "center" }}
          right={(props) =>
            isHealthLoading ? (
              <ActivityIndicator {...props} size="small" />
            ) : null
          }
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
            filteredChallenges.map((challenge) => (
              <List.Item
                key={challenge.id}
                title={challenge.title || "Untitled"}
                description={challenge.description}
                onPress={() => setSelectedChallenge(challenge)}
                right={() => (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    {challenge.status === "active" && (
                      <Button
                        mode="text"
                        textColor="red"
                        onPress={() => dropChallenge(challenge.id)}
                      >
                        Leave
                      </Button>
                    )}
                    <Button
                      mode="text"
                      onPress={() => setSelectedChallenge(challenge)}
                    >
                      View
                    </Button>
                  </View>
                )}
              />
            ))
          )}
        </Card.Content>
      </Card>

      <Portal>
        <Modal
          visible={!!selectedChallenge}
          onDismiss={() => setSelectedChallenge(null)}
          contentContainerStyle={commonStyles.modalContainer}
        >
          {selectedChallenge && (
            <>
              <Text variant="titleLarge">{selectedChallenge.title}</Text>
              <Text variant="bodyMedium" style={{ color: "gray" }}>
                {selectedChallenge.description}
              </Text>
              <Text>
                Start Date:{" "}
                {typeof selectedChallenge.startDate === "string"
                  ? selectedChallenge.startDate
                  : selectedChallenge.startDate.toDate().toLocaleDateString()}
              </Text>
              <Text>
                End Date:{" "}
                {selectedChallenge.endDate
                  ? typeof selectedChallenge.endDate === "string"
                    ? selectedChallenge.endDate
                    : selectedChallenge.endDate.toDate().toLocaleDateString()
                  : "N/A"}
              </Text>
              {selectedChallenge.status === "completed" && (
                <>
                  <Divider style={{ marginVertical: 12 }} />
                  <Text>
                    Challenge Completed: +
                    {soloChallengeXpReward(selectedChallenge)} XP earned.
                  </Text>
                </>
              )}
              {selectedChallenge.status === "unfulfilled" && (
                <>
                  <Divider style={{ marginVertical: 12 }} />
                  <Text> Challenge Unfulfilled: No XP earned</Text>
                </>
              )}

              <Divider style={{ marginVertical: 12 }} />

              <Text variant="labelLarge" style={{ marginBottom: 8 }}>
                {selectedChallengeIsTimed
                  ? "Daily Breakdown:"
                  : "Challenge Progress:"}
              </Text>

              {isBreakdownLoading ? (
                <ActivityIndicator style={{ marginVertical: 10 }} />
              ) : selectedChallengeIsTimed ? (
                <View style={{ gap: 6, marginBottom: 12 }}>
                  {Array.from({
                    length: selectedChallenge.durationDays || 1,
                  }).map((_, i) => {
                    const key = selectedChallengeDateKeys[i] || `${i}`;
                    const val = dailyBreakdown[key] || 0;

                    return (
                      <View
                        key={key}
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                        }}
                      >
                        <Text style={{ color: "gray" }}>Day {i + 1}</Text>
                        <Text>
                          {val.toLocaleString()} /{" "}
                          {selectedChallenge.goalValue.toLocaleString()}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={{ color: "gray", marginBottom: 12 }}>
                  This milestone challenge tracks overall progress only.
                </Text>
              )}

              <Divider style={{ marginVertical: 12 }} />

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text variant="titleMedium">
                  {selectedChallengeIsTimed
                    ? "Days Completed:"
                    : "Total Progress:"}
                </Text>
                <Text variant="titleMedium">
                  {selectedChallengeIsTimed
                    ? // Count days where the value met the goal
                    `${Object.values(dailyBreakdown).filter((val) => val >= selectedChallenge.goalValue).length} / ${selectedChallenge.durationDays}`
                    : // Standard progress for milestone challenges
                    `${selectedChallenge.progress?.toLocaleString() ?? 0} / ${selectedChallenge.goalValue.toLocaleString()} ${selectedChallenge.unit}`}
                </Text>
              </View>
              <Button
                mode="contained"
                onPress={() => setSelectedChallenge(null)}
                style={{ marginTop: 24 }}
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
