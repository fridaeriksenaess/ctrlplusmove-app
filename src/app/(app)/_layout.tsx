import { Slot } from "expo-router";
import React from "react";
import { Dimensions, View } from "react-native";
import Navbar from "../components/Navbar";
import { useSyncBreakReminders } from "../services/scheduleService";
import colors from "../theme/colors";

const { height } = Dimensions.get("window");

function AppShell() {
  useSyncBreakReminders();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, minHeight: height }}>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      <Navbar />
    </View>
  );
}

export default function AppLayout() {
  return <AppShell />;
}
