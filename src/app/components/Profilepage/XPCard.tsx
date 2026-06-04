import { UserProfile } from "@/app/services/userService";
import colors from "@/app/theme/colors";
import { commonStyles } from "@/app/theme/commonStyles";
import { getLevelFromXp, getTotalXpForLevel } from "@/app/utils/xpSystem";
import * as React from "react";
import { View } from "react-native";
import { Card, Divider, ProgressBar, Text } from "react-native-paper";

type XPCardProps = {
  userProfile?: UserProfile | null;
};

export default function XPCard({ userProfile }: XPCardProps) {
  const totalXp = userProfile?.totalXp || 0;
  const xpInfo = getLevelFromXp(totalXp);
  const totalXpForNextLevel = getTotalXpForLevel(xpInfo.level + 1);
  const progress = totalXpForNextLevel > 0 ? totalXp / totalXpForNextLevel : 0;

  return (
    <Card style={commonStyles.sectionCard}>
      <Text
        style={[
          commonStyles.commentText,
          { marginLeft: 8, textAlign: "center", marginBottom: 8, fontSize: 16 },
        ]}
      >
        Level {xpInfo.level}
      </Text>
      <Divider style={{ marginHorizontal: 12, marginTop: 8 }} />
      <Card.Content style={commonStyles.sectionCardContent}>
        <View style={{ marginBottom: 12 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text style={[commonStyles.commentText, { fontSize: 14 }]}>
              {totalXp} XP
            </Text>
            <Text style={[commonStyles.commentText, { fontSize: 14 }]}>
              {totalXpForNextLevel} XP
            </Text>
          </View>
          <ProgressBar
            progress={progress}
            color={colors.primary}
            style={{ height: 8, borderRadius: 4 }}
          />
        </View>
        <Text
          style={[commonStyles.subtitle, { textAlign: "center", fontSize: 14 }]}
        >
          {totalXpForNextLevel - totalXp} XP until Level {xpInfo.level + 1}
        </Text>
      </Card.Content>
    </Card>
  );
}
