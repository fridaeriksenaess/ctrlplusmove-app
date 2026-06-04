import { signOut } from "firebase/auth";
import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "react-native-paper";
import { auth } from "../../../firebase";
import { commonStyles } from "../theme/commonStyles";

export default function LogOutButton() {
  const handleLogOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleLogOut}
      style={commonStyles.logoutButton}
      activeOpacity={0.7}
    >
      <View style={commonStyles.logoutButtonContent}>
        <Text style={commonStyles.logoutButtonText}>Log out</Text>
      </View>
    </TouchableOpacity>
  );
}
