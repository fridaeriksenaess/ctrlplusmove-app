import { UserProfile } from "@/app/services/userService";
import colors from "@/app/theme/colors";
import { commonStyles } from "@/app/theme/commonStyles";
import * as React from "react";
import { View } from "react-native";
import { Card, Icon, Text } from "react-native-paper";

type StreakCardProps = {
  userProfile?: UserProfile | null;
};

export default function StreakCard({ userProfile }: StreakCardProps) {
  const streak = userProfile?.streak || 0;

  return (
    <Card style={[commonStyles.sectionCard, { paddingVertical: 16 }]}>
      <Card.Content style={{ alignItems: "center" }}>
        <View style={[commonStyles.row, { justifyContent: "flex-start" }]}>
          <Icon source="fire" size={56} color={colors.primary} />
          <Text
            style={[
              { textAlign: "center" },
              { fontSize: 48, fontWeight: "bold", color: colors.primary },
            ]}
          >
            {streak}
          </Text>
        </View>
        <Text
          style={[
            commonStyles.subtitle,
            { textAlign: "center", marginLeft: 8 },
          ]}
        >
          days active
        </Text>
      </Card.Content>
    </Card>
  );
}
