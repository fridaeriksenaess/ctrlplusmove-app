import { Image } from "expo-image";
import { View } from "react-native";
import { Text } from "react-native-paper";
import { commonStyles } from "../../theme/commonStyles";

export default function HeaderSection() {
  return (
    <View style={[commonStyles.headerContainer, commonStyles.homeHeaderContainer]}>
      <Image
        source={require("@/assets/images/logo.png")}
        style={commonStyles.headerLogo}
        contentFit="contain"
      />

      <Text style={commonStyles.headerPrompt}>
        Time for a short walk?
      </Text>
    </View>
  );
}
