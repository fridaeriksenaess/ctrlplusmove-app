import { ActiveBreak } from "@/app/services/activityService";
import colors from "@/app/theme/colors";
import { commonStyles } from "@/app/theme/commonStyles";
import { addDays, getMondayOf, toDateStr } from "@/app/utils/dateUtils";
import { Dimensions, Text } from "react-native";
import { BarChart } from "react-native-chart-kit";
import { Card } from "react-native-paper";

const formatChartData = (sessions: ActiveBreak[]) => {
  const parseSessionDate = (value: string) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, (month || 1) - 1, day || 1, 12, 0, 0, 0);
  };

  const latestSessionDate = sessions.reduce<Date | null>((latest, session) => {
    if (!session.date) return latest;
    const parsed = parseSessionDate(session.date);
    if (Number.isNaN(parsed.getTime())) return latest;
    if (!latest || parsed.getTime() > latest.getTime()) {
      return parsed;
    }
    return latest;
  }, null);

  const referenceDate = latestSessionDate || new Date();
  const weekStart = getMondayOf(referenceDate);

  const dailyActivityCount: Record<string, number> = {};
  const labels: string[] = [];

  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    const dateKey = toDateStr(date);
    const dayLabel = date.toLocaleDateString("en-GB", { weekday: "short" });
    dailyActivityCount[dateKey] = 0;
    labels.push(dayLabel);
  }

  sessions.forEach((session) => {
    if (dailyActivityCount[session.date] !== undefined) {
      dailyActivityCount[session.date]++;
    }
  });

  const datapoints = Object.values(dailyActivityCount);

  return {
    labels: labels,
    datasets: [
      {
        data: datapoints,
      },
    ],
  };
};

const screenWidth = Dimensions.get("window").width;

export default function ActivityChart({
  sessions,
}: {
  sessions: ActiveBreak[];
}) {
  const chartData = formatChartData(sessions);
  
  return (
    <Card style={commonStyles.sectionCard}>
      <Card.Content style={commonStyles.sectionCardContent}>
        <Text style={[commonStyles.bodyText, { textAlign: "center" }]}> Weekly Activity Statistics </Text>
        <BarChart
          data={chartData}
          width={screenWidth - 64}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          fromNumber={5}
          chartConfig={{
            backgroundColor: colors.white,
            backgroundGradientFrom: colors.white,
            backgroundGradientTo: colors.white,

            fillShadowGradient: colors.primary,
            fillShadowGradientOpacity: 1,

            decimalPlaces: 0,

            color: () => colors.primary,
            labelColor: () => colors.textPrimary,
          }}
          verticalLabelRotation={0}
          fromZero={true}
          segments={5}
          withInnerLines={false}
          style={{
            paddingRight: 24,
            marginLeft: -8,
            marginTop: 16,
          }}
        />
      </Card.Content>
    </Card>
  );
}
