import React from "react";
import { Text, TouchableOpacity } from "react-native";
import colors from "../../theme/colors";
import { commonStyles } from "../../theme/commonStyles"; // Adjust path as needed

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
};

export default function SelectableTag({ label, onPress, selected = false }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        commonStyles.tagButton,
        {
          backgroundColor: selected ? colors.buttonBackground : colors.white,
          borderColor: colors.buttonBackground, 
        }
      ]}
    >
      <Text style={[commonStyles.tagText, { color: selected ? colors.white : colors.textPrimary}]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}