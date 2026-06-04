import colors from "@/app/theme/colors";
import React from "react";
import { Text, View } from "react-native";
import { ProgressBar } from "react-native-paper";

interface Props {
  label: string;
  current: number;
  goal: number;
  unit?: string;
}

export default function GoalsProgressBar({ label, current, goal, unit = "" }: Props) {
  const progress = goal > 0 ? Math.min(current / goal, 1) : 0;
  const percentage = Math.round(progress * 100);

  return (
    <View style={{ width: "100%", marginTop: 16, marginBottom: 8 }}> 
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
        <Text style={{ fontSize: 16, color: colors.textPrimary }}>{label}:</Text>
        <Text style={{ fontSize: 16, color: colors.textPrimary, fontWeight: "600" }}>
          {current.toLocaleString()} / {goal.toLocaleString()}{unit ? ` ${unit}` : ""}
        </Text>
      </View>

      <View style={{ height: 24, justifyContent: 'center' }}> 
        <ProgressBar
          progress={progress}
          color={colors.primary}
          style={{ height: 8, borderRadius: 8 }}
        />
        <Text style={{ 
          position: 'absolute',
          bottom: -16, 
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 12,
          fontWeight: '700',
          color: colors.textSecondary,
        }}>
          {percentage}%
        </Text>
      </View>
    </View>
  );
}