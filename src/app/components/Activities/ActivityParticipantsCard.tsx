import { ActivityParticipant } from "@/app/services/challengeService";
import { commonStyles } from "@/app/theme/commonStyles";
import { View } from "react-native";
import { Card, Divider, Text } from "react-native-paper";

type Props = {
  embedded?: boolean;
  invitedByUsername?: string;
  isInviteeView?: boolean;
  participants: ActivityParticipant[];
  subtitle?: string;
  title?: string;
};

const statusLabel: Record<ActivityParticipant["status"], string> = {
  accepted: "Accepted",
  pending: "Pending",
  declined: "Declined",
};

export default function ActivityParticipantsCard({
  embedded = false,
  invitedByUsername,
  isInviteeView = false,
  participants,
  subtitle = "Invitations update here as friends accept or decline.",
  title = "Invited friends",
}: Props) {
  if (isInviteeView) {
    return (
      <Card style={commonStyles.sectionCard}>
        <Card.Content style={commonStyles.sectionCardContent}>
          <Text style={commonStyles.sectionTitleCompact}>Invitation</Text>
          <Text style={commonStyles.subtitle}>
            {invitedByUsername ? `Invited by ${invitedByUsername}` : "You joined this activity by invitation."}
          </Text>
        </Card.Content>
      </Card>
    );
  }

  const content = (
    <View>
      <Text style={commonStyles.sectionTitleCompact}>{title}</Text>
      {subtitle ? (
        <Text style={commonStyles.subtitle}>
          {subtitle}
        </Text>
      ) : null}

      <View style={{ marginTop: 12, gap: 12 }}>
        {participants.map((participant, index) => (
          <View key={participant.id}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: "600" }}>
                  {participant.username}
                </Text>
              </View>
              <View
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor:
                    participant.status === "accepted"
                      ? "#e8f5e9"
                      : participant.status === "declined"
                        ? "#fdecea"
                        : "#eef2ff",
                }}
              >
                <Text
                  style={{
                    color:
                      participant.status === "accepted"
                        ? "#1b5e20"
                        : participant.status === "declined"
                          ? "#b42318"
                          : "#4338ca",
                    fontWeight: "600",
                  }}
                >
                  {statusLabel[participant.status]}
                </Text>
              </View>
            </View>
            {index < participants.length - 1 ? <Divider style={{ marginTop: 12 }} /> : null}
          </View>
        ))}
      </View>
    </View>
  );

  if (embedded) {
    return content;
  }

  return (
    <Card style={commonStyles.sectionCard}>
      <Card.Content style={commonStyles.sectionCardContent}>
        {content}
      </Card.Content>
    </Card>
  );
}
