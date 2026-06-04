import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { IconButton } from "react-native-paper";
import { CalendarEvent } from "../../hooks/useCalendarSync";
import colors from "../../theme/colors";
import { commonStyles } from "../../theme/commonStyles";
import { formatTime } from "../../utils/formatters";
import AddBlockModal, { ManualSession } from "./AddBlockModal";

type Props = {
  day: string;
  children?: React.ReactNode;
  events?: CalendarEvent[];
  onAddSession?: (session: ManualSession) => void;
  onToggleCanBeInterrupted?: (eventId: string, canBeInterrupted: boolean) => void;
  onDeleteEvent?: (eventId: string) => void;
  isBreak?: (event: CalendarEvent) => boolean;
  showAddButton?: boolean;
};

export default function DayCard({
  day,
  children,
  events = [],
  onAddSession,
  onToggleCanBeInterrupted,
  onDeleteEvent,
  isBreak,
  showAddButton = true,
}: Props) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [weekdayLabel, dateLabel] = day.split("•").map((part) => part.trim());

  return (
    <View style={[commonStyles.dayCardContainer, { padding: 8 }]}>
      <View style={[commonStyles.dayCardHeader, { marginBottom: 8 }]}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{
            flex: 1,
            flexShrink: 1,
            paddingRight: 8,
            color: colors.textPrimary,
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: "700" }}>
            {weekdayLabel}
          </Text>
          {dateLabel ? (
            <Text style={{ fontSize: 13, fontWeight: "600", color: colors.textSecondary }}>
              {` • ${dateLabel}`}
            </Text>
          ) : null}
        </Text>

        {showAddButton ? (
          <TouchableOpacity
            onPress={() => setIsModalVisible(true)}
            style={[
              commonStyles.secondaryButton,
              { paddingVertical: 2, paddingHorizontal: 8, flexShrink: 0 },
            ]}
          >
            <IconButton icon="plus" size={14} iconColor="#fff" style={{ margin: 0 }} />
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 11 }}>
              Add session
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {events.map((event: CalendarEvent) => {
        if (!event.id) return null;
        const eventIsBreak = isBreak?.(event) ?? (event as any).isBreak ?? false;

        return (
          <View key={event.id} style={[commonStyles.compactEventItem, { borderLeftColor: colors.primary }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={commonStyles.compactEventTitle}>{event.title}</Text>
                <Text style={commonStyles.compactEventTime}>
                  {formatTime(event.startDate)} - {formatTime(event.endDate)}
                </Text>
              </View>
              {onDeleteEvent && (
                <IconButton
                  icon="trash-can"
                  size={18}
                  iconColor={colors.textPrimary}
                  onPress={() => onDeleteEvent(event.id)}
                  style={{ margin: 0 }}
                />
              )}
            </View>

            {!eventIsBreak && (
              <TouchableOpacity
                onPress={() => onToggleCanBeInterrupted?.(event.id, !event.canBeInterrupted)}
                style={[
                  commonStyles.interruptToggleButton,
                  event.canBeInterrupted ? commonStyles.interruptToggleButtonActive : commonStyles.interruptToggleButtonInactive,
                ]}
              >
                <Text style={[
                  commonStyles.interruptToggleText,
                  event.canBeInterrupted ? commonStyles.interruptToggleTextActive : commonStyles.interruptToggleTextInactive,
                ]}>
                  Can be interrupted by an active break
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      {children}

      {showAddButton ? (
        <AddBlockModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
          day={day}
          onSave={(session) => onAddSession?.(session)}
        />
      ) : null}
    </View>
  );
}
