import { useRouter } from "expo-router";
import { type StyleProp, type ViewStyle, View } from "react-native";
import { Button, Card, Icon, Text } from "react-native-paper";
import colors from "../../../theme/colors";
import { commonStyles } from "../../../theme/commonStyles";
import { Activity } from "../../../types/schedule";
import getOrdinal from "../../../utils/format";

interface ActivityCardProps {
  hasPlan?: boolean;
  activityDescription?: string;
  activityTitle?: string;
  allBreaksFinishedToday?: boolean;
  allBreaksPassedButUnfinished?: boolean;
  upcomingBreak?: Activity | null;
  streak: number;
  cardStyle?: StyleProp<ViewStyle>;
}

export default function ActivityCard({
  hasPlan,
  activityTitle,
  activityDescription,
  streak,
  allBreaksFinishedToday,
  allBreaksPassedButUnfinished,
  upcomingBreak,
  cardStyle,
}: ActivityCardProps) {
  const router = useRouter();

  const description = !hasPlan
    ? "Today, you have no upcoming activities"
    : allBreaksPassedButUnfinished
      ? "Today's scheduled breaks have passed, but you can still complete one and keep your streak."
      : allBreaksFinishedToday
        ? "Great work. All breaks for today are completed"
        : activityDescription || "No upcoming breaks today";

  return (
    <Card elevation={0} style={[commonStyles.sectionCard, cardStyle]}>
      <Card.Content style={commonStyles.sectionCardContent}>

        <View style={[commonStyles.row, { marginBottom: 16 }]}>
          <Text style={[commonStyles.title, { flex: 1 }]}>{activityTitle}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginLeft: 8 }}>
            <Icon source="fire" size={24} color={colors.primary} />
            <Text style={{ marginLeft: 4, fontSize: 16, fontWeight: "600" }}>
              {hasPlan ? `${getOrdinal(streak)} day` : "1st day"}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row" }}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={commonStyles.bodyText}>
              {description}
            </Text>
          </View>

          {!allBreaksFinishedToday && upcomingBreak && (
            <View style={{ width: "40%", alignItems: "center" }}>
              <Button
                mode="contained"
                buttonColor={colors.primary}
                onPress={() =>
                  router.push({
                    pathname: '/(app)/activity',
                    params: {
                      activityId: upcomingBreak.id,
                      date: upcomingBreak.date,
                      startTime: upcomingBreak.startTime,
                      endTime: upcomingBreak.endTime,
                      type: upcomingBreak.type,
                    },
                  })
                }
                style={commonStyles.primaryButton}
                contentStyle={commonStyles.primaryButtonContent}
                labelStyle={commonStyles.primaryButtonLabel}
              >
                {hasPlan
                  ? allBreaksPassedButUnfinished
                    ? "Take break now"
                    : "Start now"
                  : "Get started"}
              </Button>

              <Text style={[commonStyles.captionText, { marginTop: 8 }]}>
                Keep your streak going!
              </Text>
            </View>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}
