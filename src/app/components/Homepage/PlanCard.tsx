import { Activity } from "@/app/types/schedule";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { Button, Card, Divider, Text } from "react-native-paper";
import colors from "../../theme/colors";
import { commonStyles } from "../../theme/commonStyles";
import { Timeline } from "./Timeline";

interface PlanCardProps {
  scheduleSessions: Activity[];
  breaks: Activity[];
  workStart?: string;
  workEnd?: string;
}

export default function PlanCard({
  scheduleSessions = [],
  breaks = [],
  workStart = "08:00",
  workEnd = "16:00",
}: PlanCardProps) {
  const router = useRouter();
  const [now, setNow] = useState(new Date());



  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const timeToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    // Handle ISO date strings (e.g. "2026-03-11T10:00:00.000Z")
    if (timeStr.includes('T')) {
      const d = new Date(timeStr);
      return d.getHours() * 60 + d.getMinutes();
    }
    const [h, m] = timeStr.split(/[:.]/).map(Number);
    return h * 60 + (m || 0);
  };

  const hasPlan = scheduleSessions.length > 0; // TODO burde ha med && breaks.length > 0 men hva om d ikke er plass til pause den dagen?
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const startMins = timeToMinutes(workStart);
  const endMins = timeToMinutes(workEnd);
  const currentTimePos = ((currentMins - startMins) / (endMins - startMins)) * 100;

  const completedCount = breaks.filter((b) => b.isCompleted).length;
  const upcomingCount = breaks.length - completedCount;

  const handleGeneratePlan = () => {
    router.push("/generateschedule");
  }

  return (
    <Card style={[commonStyles.sectionCard, commonStyles.planCardWrapper]}>
      <Card.Content style={commonStyles.sectionCardContent}>

        <View style={commonStyles.viewPlacement}>
          <Text style={commonStyles.headerText}>Today&apos;s plan</Text>
          {hasPlan ? (
            <TouchableOpacity onPress={() => router.push("/schedule")}>
              <View style={commonStyles.viewPlanButton}>
                <Text style={commonStyles.viewPlanButtonText}>View full plan</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <MaterialCommunityIcons name="calendar-blank-outline" size={32} color={colors.textPrimary} />
          )}
        </View>

        <View style={commonStyles.planContentCenter}>
          {!hasPlan ? (
            <>
              <Text style={commonStyles.commentText}>You have no current plan</Text>
              <Button mode="contained" buttonColor={colors.primary} onPress={handleGeneratePlan} style={commonStyles.primaryButton}>
                Generate new plan
              </Button>
            </>
          ) : (
            <View style={commonStyles.timelineWrapper}>
              <Timeline
                breaks={breaks}
                workStart={workStart}
                workEnd={workEnd}
                currentTimePos={currentTimePos}
                timeToMinutes={timeToMinutes}
              />
            </View>
          )}
        </View>

        <Divider style={commonStyles.planDivider} />

        <View style={commonStyles.statsRow}>
          <Stat value={breaks.length} label="Breaks Today" />
          <Stat value={completedCount} label="Completed" />
          <Stat value={upcomingCount} label="Upcoming" />
        </View>
      </Card.Content>
    </Card>
  );
}

const Stat = ({ value, label }: { value: number; label: string }) => (
  <View style={commonStyles.statContainer}>
    <Text style={commonStyles.statValueText}>{value}</Text>
    <Text style={commonStyles.statLabelText}>{label}</Text>
  </View>
);