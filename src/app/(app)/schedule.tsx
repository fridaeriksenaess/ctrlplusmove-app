import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import { Button, IconButton, Text } from "react-native-paper";
import ScheduleDayView from "../components/Schedule/DayView";
import ScheduleWeekView from "../components/Schedule/WeekView";
import { useScheduleData } from "../services/scheduleService";
import { commonStyles } from "../theme/commonStyles";

export default function Schedule() {
  const router = useRouter();
  const [mode, setMode] = useState<"day" | "week">("day");
  const { schedule: allEvents, isLoading: loading } = useScheduleData();

  const handleEditPlan = () => {
    router.push("./editschedule");
  };

  if (loading) {
    return (
      <View style={commonStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (allEvents.length === 0) {
    return (
      <View style={commonStyles.scheduleContainer}>
        <View style={commonStyles.scheduleHeaderContainer}>
          <Text style={commonStyles.headerText}>Your plan</Text>
        </View>

        <View style={commonStyles.scheduleContentFlex}>
          <View style={commonStyles.loadingContainer}>
            <Text style={commonStyles.commentText}>You do not have a schedule yet.</Text>
            <Button
              mode="contained"
              onPress={() => router.push("/generateschedule")}
              style={[commonStyles.primaryButton, { width: '40%' }]}
            >
              Generate plan
            </Button>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={commonStyles.scheduleContainer}>
      <View style={commonStyles.scheduleHeaderContainer}>
        <Text style={commonStyles.headerText}>Your plan</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <IconButton
            icon="pencil-box-outline"
            size={32}
            iconColor="#000"
            onPress={handleEditPlan}
            style={commonStyles.headerEditButton}
          />
        </View>
      </View><View style={commonStyles.modeSwitchContainer}>
        <TouchableOpacity
          onPress={() => setMode('day')}
          style={[commonStyles.modeButton, mode === 'day' && commonStyles.modeButtonActive]}
        >
          <Text style={[commonStyles.modeSwitchText, mode === 'day' && { fontWeight: 'bold' }]}>Day</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('week')}
          style={[commonStyles.modeButton, mode === 'week' && commonStyles.modeButtonActive]}
        >
          <Text style={[commonStyles.modeSwitchText, mode === 'week' && { fontWeight: 'bold' }]}>Week</Text>
        </TouchableOpacity>
      </View><View style={commonStyles.scheduleContentFlex}>
        {mode === "day" ? (
          <ScheduleDayView events={allEvents} />
        ) : (
          <ScheduleWeekView events={allEvents} />
        )}
      </View>
    </View >
  );
}
