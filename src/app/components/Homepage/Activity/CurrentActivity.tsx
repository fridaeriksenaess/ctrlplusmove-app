import ActivityParticipantsCard from "@/app/components/Activities/ActivityParticipantsCard";
import { ActivityParticipant } from "@/app/services/challengeService";
import { commonStyles } from "@/app/theme/commonStyles";
import {
  formatActivityDate,
  formatActivityTimeRange
} from "@/app/utils/activityTimeUtils";
import { formatElapsedTimeLong } from "@/app/utils/formatters";
import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Button, Card, Icon, ProgressBar, Text } from "react-native-paper";
import colors from "../../../theme/colors";
import { Activity } from "../../../types/schedule";

type Props = {
  activity: Activity | null;
  onComplete: (durationSeconds: number) => Promise<void>;
  onBack: () => void;
  onInviteFriend: () => void;
  canInviteFriends?: boolean;
  isLocked?: boolean;
  lockedReason?: string;
  completionNote?: string;
  participants?: ActivityParticipant[];
};

export default function CurrentActivityCard({
  activity,
  onComplete,
  onBack,
  onInviteFriend,
  canInviteFriends = true,
  isLocked = false,
  lockedReason,
  completionNote,
  participants = [],
}: Props) {
  const title = activity?.title || "No active break";
  const subtitle =
    activity?.description || "You do not have a scheduled activity right now.";
  const icon = activity?.type === "work" ? "briefcase-outline" : "walk";

  const full_time = 5;
  const [remaining, setRemaining] = useState(full_time);
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastSavedTimeRef = useRef(0);

  const elapsedTime = full_time - remaining;
  const progress = full_time > 0 ? elapsedTime / full_time : 0;

  useEffect(() => {
    setRemaining(full_time);
    setIsRunning(false);
    stopInterval();
    startTimeRef.current = null;
    lastSavedTimeRef.current = 0;

    return () => stopInterval();
  }, [full_time, activity?.id]);

  const stopInterval = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  const tick = async () => {
    if (!startTimeRef.current) return;

    const secondsElapsed = Math.floor(
      (Date.now() - startTimeRef.current) / 1000,
    );
    const nextRemaining = full_time - secondsElapsed;

    if (nextRemaining <= 0) {
      stopInterval();
      setRemaining(0);
      setIsRunning(false);

      await onComplete(full_time);
      return;
    }
    setRemaining(nextRemaining);
  };

  const start = () => {
    if (isRunning) return;
    if (remaining === 0) return;
    if (!activity) return;
    if (isLocked) return;

    setIsRunning(true);
    startTimeRef.current = Date.now() - elapsedTime * 1000;
    lastSavedTimeRef.current = elapsedTime;

    stopInterval();
    intervalRef.current = setInterval(() => {
      tick();
    }, 1000);
  };

  const pause = async () => {
    if (!isRunning) return;
    stopInterval();
    setIsRunning(false);
  };

  return (
    <View>
      <View style={{ width: "90%", alignSelf: "center" }}>
        <View
          style={{
            paddingTop: 72,
            marginBottom: 8,
            paddingHorizontal: 16,
            width: "100%",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              alignSelf: "center",
              gap: 10,
              maxWidth: "100%",
              paddingHorizontal: 8,
            }}
          >
            <Icon source={icon} size={48} color="#111" />
            <Text
              style={[
                commonStyles.headerText,
                {
                  marginBottom: 0,
                  marginTop: 0,
                  flexShrink: 1,
                  textAlign: "center",
                },
              ]}
            >
              {title}
            </Text>
          </View>
        </View>
        <View>
          <View >
            <Text style={commonStyles.commentText}>
              {subtitle}
            </Text>
            {activity ? (
              <>
                <Text style={commonStyles.commentText}>
                  {formatActivityDate(activity)}
                </Text>
                <Text style={commonStyles.commentText}>
                  {formatActivityTimeRange(activity)}
                </Text>
              </>
            ) : null}
          </View>
        </View>
        <Button onPress={onBack} style={{ marginTop: 8, marginBottom: -8 }}>
          Back to schedule
        </Button>
      </View>

      <Card style={commonStyles.sectionCard}>
        <Card.Content style={commonStyles.sectionCardContent}>
          {!isRunning && canInviteFriends && (
            <View>
              <Button
                mode="contained"
                icon="account-plus"
                style={commonStyles.primaryButton}
                onPress={onInviteFriend}
                disabled={!activity || isLocked}
              >
                Invite a friend
              </Button>
            </View>
          )}
          <View>
            <Text style={commonStyles.commentText}>
              {Math.round(progress * 100)}%
            </Text>

            <Text style={commonStyles.commentText}>
              Time elapsed: {formatElapsedTimeLong(elapsedTime)}
            </Text>

            <ProgressBar
              style={commonStyles.progressBarStyling}
              progress={progress}
              color={colors.primary}
            />

            <Button
              mode="contained"
              onPress={isRunning ? pause : start}
              style={commonStyles.primaryButton}
              disabled={remaining === 0 || !activity || isLocked}
            >
              {remaining === 0
                ? "Finished"
                : isRunning
                  ? "Pause activity"
                  : elapsedTime > 0
                    ? "Resume activity"
                    : "Start activity"}
            </Button>

            {isLocked && lockedReason ? (
              <Text style={commonStyles.commentText}>{lockedReason}</Text>
            ) : null}

            {!isLocked && completionNote ? (
              <Text
                style={[
                  commonStyles.commentText,
                  { color: colors.textSecondary, fontSize: 13, marginTop: 6 },
                ]}
              >
                {completionNote}
              </Text>
            ) : null}
          </View>
          {participants.length > 0 ? (
            <View style={{ marginTop: 12 }}>
              <ActivityParticipantsCard
                embedded
                participants={participants}
                subtitle=""
                title="Activity friends"
              />
            </View>
          ) : null}
        </Card.Content>
      </Card>
    </View>
  );
}
