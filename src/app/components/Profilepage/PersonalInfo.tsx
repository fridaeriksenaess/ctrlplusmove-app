import * as Clipboard from "expo-clipboard";
import { UserProfile } from "@/app/services/userService";
import { commonStyles } from "@/app/theme/commonStyles";
import { useState } from "react";
import { TouchableOpacity } from "react-native";
import { Card, Divider, Snackbar, Text } from "react-native-paper";

type PersonalInformationProps = {
  userProfile?: UserProfile | null;
};

export default function PersonalInformation({
  userProfile,
}: PersonalInformationProps) {
  const [copiedMessageVisible, setCopiedMessageVisible] = useState(false);

  const handleCopyUuid = async () => {
    const uuid = userProfile?.uuid;
    if (!uuid) return;

    await Clipboard.setStringAsync(uuid);
    setCopiedMessageVisible(true);
  };

  return (
    <Card style={commonStyles.sectionCard}>
      <Card.Content style={commonStyles.sectionCardContent}>
        <Text
          style={{
            ...commonStyles.statValueText,
            textAlign: "center",
          }}
        >
          {userProfile?.username}
        </Text>
        <Text style={{ ...commonStyles.subtitle, textAlign: "center" }}>
          {" "}
          {userProfile?.email}{" "}
        </Text>
        <Divider style={{ marginVertical: 12 }} />
        <Text
          style={{
            ...commonStyles.subtitle,
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          Personal code to use in the Google Form:
        </Text>
        <TouchableOpacity
          onPress={handleCopyUuid}
          activeOpacity={0.7}
          style={{ alignSelf: "center", paddingVertical: 4, paddingHorizontal: 8 }}
        >
          <Text style={{ ...commonStyles.subtitle, textAlign: "center", color: "#1F6FB2" }}>
            {userProfile?.uuid}
          </Text>
          <Text style={{ textAlign: "center", fontSize: 12, color: "#5C7183" }}>
            Tap to copy
          </Text>
        </TouchableOpacity>
      </Card.Content>
      <Snackbar
        visible={copiedMessageVisible}
        onDismiss={() => setCopiedMessageVisible(false)}
        duration={1800}
      >
        Personal code copied
      </Snackbar>
    </Card>
  );
}
