import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, ScrollView, View } from "react-native";
import { Text } from "react-native-paper";
import { auth } from "../../../firebase";
import FeedbackButton from "../components/FeedbackButton";
import StreakCard from "../components/Homepage/Activity/StreakCard";
import LogOutButton from "../components/LogOutButton";
import AchievementsCard from "../components/Profilepage/AchievementsCard";
import ActivityChart from "../components/Profilepage/ActivityChart";
import PersonalInformation from "../components/Profilepage/PersonalInfo";
import TotalActivities from "../components/Profilepage/TotalActivites";
import XPCard from "../components/Profilepage/XPCard";
import {
  getActivityCount,
  useWeeklyActiveBreaksPerformed,
} from "../services/activityService";
import {
  useCurrentUserProfile,
  useUnlockedBadgeIds,
} from "../services/userService";
import { commonStyles } from "../theme/commonStyles";

export default function Profile() {
  const params = useLocalSearchParams<{ scrollTo?: string }>();
  const router = useRouter();
  const userId = auth.currentUser?.uid;
  const { data: userProfile } = useCurrentUserProfile();
  const { data: unlockedBadgeIds = [] } = useUnlockedBadgeIds();
  const { data: sessions = [] } = useWeeklyActiveBreaksPerformed();
  const { data: activityCount = 0 } = useQuery({
    queryKey: ["activity-count", userId],
    queryFn: getActivityCount,
    enabled: !!userId,
  });
  const scrollViewRef = useRef<ScrollView | null>(null);
  const [achievementsOffsetY, setAchievementsOffsetY] = useState<number | null>(
    null,
  );

  useEffect(() => {
    if (params.scrollTo !== "achievements" || achievementsOffsetY === null) {
      return;
    }

    const timeoutId = setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: Math.max(achievementsOffsetY - 16, 0),
        animated: true,
      });
      router.setParams({ scrollTo: undefined });
    }, 50);

    return () => clearTimeout(timeoutId);
  }, [achievementsOffsetY, params.scrollTo, router]);

  const handleAchievementsLayout = (event: LayoutChangeEvent) => {
    setAchievementsOffsetY(event.nativeEvent.layout.y);
  };
  return (
    <ScrollView ref={scrollViewRef} style={{ flex: 1 }}>
      <View style={commonStyles.logoutContainer}>
        <FeedbackButton />
        <LogOutButton />
      </View>

      <View style={[commonStyles.headerSection, { marginTop: 24 }]}>
        <Text style={commonStyles.title}>Your Profile</Text>
        <Text style={commonStyles.subtitle}>
          Track your progress and check your stats
        </Text>
      </View>

      <View style={[commonStyles.headerSection, { marginBottom: 24 }]}>
        <PersonalInformation userProfile={userProfile} />
        <XPCard userProfile={userProfile} />
        <StreakCard userProfile={userProfile} />
        <ActivityChart sessions={sessions} />
        <View onLayout={handleAchievementsLayout}>
          <AchievementsCard completedBadgeIds={unlockedBadgeIds} />
        </View>
        <TotalActivities activityCount={activityCount} />
      </View>
    </ScrollView>
  );
}
