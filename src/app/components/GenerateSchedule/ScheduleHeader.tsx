import { commonStyles } from "@/app/theme/commonStyles";
import { formatTimeInput } from "@/app/utils/formatters";
import React from 'react';
import { Pressable, View } from 'react-native';
import { Button, IconButton, Text, TextInput } from "react-native-paper";
import colors from "../../theme/colors";
import SectionTitle from "./SectionTitle";

type Props = {
  workStart: string;
  setWorkStart: (text: string) => void;
  workEnd: string;
  setWorkEnd: (text: string) => void;
  syncCalendar: () => void;
};

export default function ScheduleHeader({ workStart, setWorkStart, workEnd, setWorkEnd, syncCalendar }: Props) {
  const [showInfo, setShowInfo] = React.useState(false);

  return (
    <View style={commonStyles.scheduleHeaderBlock}>
      <Text style={commonStyles.headerTitle2}>Generate your weekly plan</Text>
      <View style={{ gap: 8 }}>
        <View>
          <SectionTitle>When is your work day?</SectionTitle>
        </View>
        <View style={commonStyles.scheduleHeaderInputsWrap}>
          <View style={commonStyles.scheduleHeaderInfoAnchor}>
            <Pressable
              onPress={() => setShowInfo((prev) => !prev)}
              onHoverIn={() => setShowInfo(true)}
              onHoverOut={() => setShowInfo(false)}
              style={commonStyles.scheduleHeaderInfoPressable}
            >
              <IconButton
                icon="information-outline"
                size={18}
                iconColor={colors.buttonBackground}
                style={commonStyles.scheduleHeaderInfoIcon}
              />
            </Pressable>
            {showInfo ? (
              <View style={commonStyles.scheduleHeaderTooltip}>
                <Text style={commonStyles.scheduleHeaderTooltipText}>
                  Default work day is 08:00-16:00. Change these only if your normal day starts earlier or ends later.
                </Text>
              </View>
            ) : null}
          </View>
          <View style={commonStyles.timeInputContainer}>
            <TimeInput label="Start time" value={workStart} onChange={setWorkStart} defaultText="Default: 08:00" />
            <TimeInput label="End time" value={workEnd} onChange={setWorkEnd} defaultText="Default: 16:00" />
          </View>
        </View>

        <Text style={commonStyles.syncDescription}>
          Add your weekly schedule to generate your personalized plan. Or import your calendar!
        </Text>

        <Button
          icon="calendar-sync"
          mode="contained"
          onPress={syncCalendar}
          style={[commonStyles.syncButton, { backgroundColor: colors.buttonBackground }]}
        >
          Sync calendar from device
        </Button>
      </View>
    </View>
  );
}

const TimeInput = ({ label, value, onChange, defaultText }: any) => (
  <View style={commonStyles.inputWrapper}>
    <Text style={commonStyles.inputLabel}>{label}</Text>
    <TextInput
      mode="outlined"
      style={commonStyles.compactInput}
      outlineStyle={commonStyles.compactInputOutline}
      value={value}
      onChangeText={(text) => onChange(formatTimeInput(text))}
      keyboardType="number-pad"
      maxLength={5}
      placeholder={label.includes("Start") ? "08:00" : "16:00"}
      outlineColor="#A5C8E4"
      activeOutlineColor={colors.buttonBackground}
      returnKeyType="done"
      blurOnSubmit
      autoCorrect={false}
      autoComplete="off"
      textContentType="none"
      autoCapitalize="none"
      spellCheck={false}
      right={<TextInput.Icon icon="clock-outline" size={18} />}
    />
    <Text style={commonStyles.timeInputDefaultText}>{defaultText}</Text>
  </View>
);