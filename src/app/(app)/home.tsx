import { ActivityIndicator, ScrollView, View } from "react-native";
import ActivityCard from "../components/Homepage/Activity/ActivityCard";
import ActivityInvitationNotification from "../components/Homepage/ActivityInvitationNotification";
import GoalsCard from "../components/Homepage/Goals/GoalsCard";
import HeaderSection from "../components/Homepage/HeaderSection";
import PlanCard from "../components/Homepage/PlanCard";
import { useScheduleData } from "../services/scheduleService";
import { useCurrentUserProfile } from "../services/userService";
import { commonStyles } from "../theme/commonStyles";
import { parseActivityEnd, parseActivityStart } from "../utils/activityTimeUtils";

export default function Home() {
  const { schedule, workStart, workEnd, todayBreaks, isLoading } = useScheduleData();
  const { data: userProfile } = useCurrentUserProfile();

  const now = new Date();
  const sortedTodayBreaks = [...todayBreaks].sort(
    (a, b) => parseActivityStart(a).getTime() - parseActivityStart(b).getTime()
  );

  const upcomingBreak = sortedTodayBreaks.find(
    (b) => parseActivityStart(b) > now && !b.isCompleted
  );

  const latestPassedUnfinishedBreak = [...sortedTodayBreaks]
    .reverse()
    .find((b) => parseActivityEnd(b) <= now && !b.isCompleted);

  const allBreaksCompletedToday =
    todayBreaks.length > 0 && todayBreaks.every((b) => b.isCompleted);

  const allBreaksPassedButUnfinished =
    !upcomingBreak &&
    !allBreaksCompletedToday &&
    !!latestPassedUnfinishedBreak;

  const cardBreak = upcomingBreak || latestPassedUnfinishedBreak;

  if (isLoading) {
    return (
      <View style={commonStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={commonStyles.homeScrollContent}>
      <HeaderSection />
      <ActivityInvitationNotification />
      <ActivityCard
        hasPlan={schedule.length > 0}
        activityDescription={cardBreak?.description || "No upcoming breaks today"}
        activityTitle={
          allBreaksPassedButUnfinished
            ? "You missed today’s breaks"
            : cardBreak?.title || "Upcoming activity"
        }
        streak={userProfile?.streak || 0}
        allBreaksFinishedToday={allBreaksCompletedToday}
        allBreaksPassedButUnfinished={allBreaksPassedButUnfinished}
        upcomingBreak={cardBreak}
        cardStyle={commonStyles.homeActivityCard}
      />
      <PlanCard
        scheduleSessions={schedule}
        breaks={todayBreaks}
        workStart={workStart}
        workEnd={workEnd}
      />
      <GoalsCard userProfile={userProfile} />
    </ScrollView>
  );
}
