import { StyleProp, TextStyle } from "react-native";
import { Text } from "react-native-paper";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>; // Add this line
};

export default function SectionTitle({ children }: Props) {
  return (
    <Text
      variant="titleMedium"
      style={{
        marginBottom: 12,
        textAlign: "center",
        fontWeight: "500",
      }}
    >
      {children}
    </Text>
  );
}