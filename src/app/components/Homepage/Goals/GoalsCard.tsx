import {
  getTodaysFitnessTotal,
  getWeeklyActiveBreaks,
} from "@/app/services/activityService";
import { updateStepGoal, UserProfile } from "@/app/services/userService";
import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  HelperText,
  IconButton,
  Modal,
  Portal,
  SegmentedButtons,
  Text,
  TextInput,
} from "react-native-paper";
import { useHealthData } from "../../../hooks/useHealthData";
import { commonStyles } from "../../../theme/commonStyles";
import GoalsProgressBar from "./GoalsProgressBar";
import { View } from "react-native";
import colors from "@/app/theme/colors";

interface GoalsCardProps {
  userProfile: UserProfile | null | undefined;
}

export default function GoalsCard({ userProfile }: GoalsCardProps) {
  const [dailyFitnessTime, setDailyFitnessTime] = useState(0);
  const [weeklyFitnessTime, setWeeklyFitnessTime] = useState(0);
  const [mode, setMode] = useState<"daily" | "weekly">("daily");

  const [dailyStepGoal, setDailyStepGoal] = useState(10000);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [tempGoal, setTempGoal] = useState(dailyStepGoal.toString());

  const GOALS = {
    daily: {
      steps: dailyStepGoal,
      fitness: 30,
      mindfulness: 10,
    },
    weekly: {
      steps: dailyStepGoal * 7,
      fitness: 210,
      mindfulness: 70,
    },
  };

  useEffect(() => {
    if (userProfile?.stepGoal) {
      setDailyStepGoal(userProfile.stepGoal);
      setTempGoal(userProfile.stepGoal.toString());
    }
  }, [userProfile]);

  useEffect(() => {
    const loadWeeklyTotal = async () => {
      const sessions = await getWeeklyActiveBreaks();
      if (!sessions) return;
      const totalSeconds = sessions.reduce(
        (sum, s) => sum + (s.fitnessTime || 0),
        0,
      );
      setWeeklyFitnessTime(Math.round(totalSeconds / 60));
    };

    loadWeeklyTotal();
  }, []);

  useEffect(() => {
    const loadDailyTotal = async () => {
      const totalSeconds = await getTodaysFitnessTotal();
      setDailyFitnessTime(Math.round(totalSeconds / 60));
    };

    loadDailyTotal();
  }, []);

  const data = useHealthData();

  const handleSaveGoal = async () => {
    const newGoal = parseInt(tempGoal);
    if (newGoal >= 8000 && newGoal <= 50000) {
      try {
        await updateStepGoal(newGoal);
        setDailyStepGoal(newGoal);
        setIsModalVisible(false);
      } catch (error) {
        console.error("Error saving step goal:", error);
      }
    }
  };

  const isInvalid =
    parseInt(tempGoal) < 8000 || parseInt(tempGoal) > 50000 || !tempGoal;

  if (data.loading) return null;

  const g = GOALS[mode];

  return (
    <>
      <Card style={commonStyles.sectionCard}>
        <Card.Content style={commonStyles.sectionCardContent}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={commonStyles.sectionCardTitle}>Goals</Text>
            <IconButton
              icon="pencil-outline"
              size={20}
              onPress={() => {
                setTempGoal(dailyStepGoal.toString());
                setIsModalVisible(true);
              }}
            />
          </View>

          <SegmentedButtons
            value={mode}
            onValueChange={(v) => setMode(v as any)}
            buttons={[
              { value: "daily", label: "Daily" },
              { value: "weekly", label: "Weekly" },
            ]}
            style={commonStyles.sectionControls}
          />

          <GoalsProgressBar
            label="Steps"
            current={mode === "daily" ? data.steps : data.weeklySteps}
            goal={g.steps}
          />
          <GoalsProgressBar
            label="Fitness"
            current={mode === "daily" ? dailyFitnessTime : weeklyFitnessTime}
            goal={g.fitness}
            unit="min"
          />
        </Card.Content>
      </Card>
      <Portal>
        <Modal
          visible={isModalVisible}
          onDismiss={() => setIsModalVisible(false)}
          contentContainerStyle={{
            backgroundColor: colors.white,
            padding: 20,
            margin: 20,
            borderRadius: 8,
          }}
        >
          <Text variant="titleLarge" style={{ marginBottom: 10 }}>
            Set a personal step goal
          </Text>
          <TextInput
            label="Daily Steps"
            value={tempGoal}
            onChangeText={setTempGoal}
            keyboardType="numeric"
            error={isInvalid}
            mode="outlined"
            style={{ backgroundColor: colors.background }}
          />
          <HelperText type="error" visible={isInvalid}>
            Goal must be between 8,000 and 50,000
          </HelperText>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              marginTop: 10,
            }}
          >
            <Button onPress={() => setIsModalVisible(false)}>Cancel</Button>
            <Button disabled={isInvalid} onPress={handleSaveGoal}>
              Save
            </Button>
          </View>
        </Modal>
      </Portal>
    </>
  );
}
