import { commonStyles } from "@/app/theme/commonStyles";
import { Activity } from "@/app/types/schedule";
import { addWeeks, formatWeekLabel, getMondayOf, isoWeekDay, toDateStr } from "@/app/utils/dateUtils";
import { getActivityDateStr } from "@/app/utils/scheduleGeneration";
import React, { useState } from "react";
import { Dimensions, ScrollView, Text, TouchableOpacity, View } from "react-native";

const COLUMN_WIDTH = (Dimensions.get('window').width - 80) / 5;
const HOUR_HEIGHT = 60;

export default function WeekView({ events }: { events: Activity[] }) {
  const today = new Date();
  const [weekStart, setWeekStart] = useState(() => getMondayOf(today));

  const isCurrentWeek = toDateStr(weekStart) === toDateStr(getMondayOf(today));

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const columnDates = dayLabels.map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  const weekLabel = formatWeekLabel(weekStart);

  const getDayIndex = isoWeekDay;

  return (
    <View style={commonStyles.weekViewOuter}>
      <View style={commonStyles.weekNavRow}>
        <TouchableOpacity onPress={() => setWeekStart(w => addWeeks(w, -1))} style={commonStyles.weekNavArrow}>
          <Text style={commonStyles.weekNavArrowText}>‹</Text>
        </TouchableOpacity>
        <Text style={commonStyles.weekNavLabel}>
          {isCurrentWeek ? `This week  •  ${weekLabel}` : weekLabel}
        </Text>
        <TouchableOpacity onPress={() => setWeekStart(w => addWeeks(w, 1))} style={commonStyles.weekNavArrow}>
          <Text style={commonStyles.weekNavArrowText}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={commonStyles.weekScrollContent}>
        <View style={commonStyles.weekTimeCol}>
          {["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"].map(time => (
            <Text key={time} style={[commonStyles.weekTimeText, { height: HOUR_HEIGHT }]}>{time}</Text>
          ))}
        </View>

        <View style={commonStyles.weekColumnsRow}>
          {columnDates.map((colDate, index) => {
            const dayIndex = index + 1;
            const colDateStr = toDateStr(colDate);
            const isToday = colDateStr === toDateStr(today);

            return (
              <View key={dayLabels[index]} style={[commonStyles.weekDayColumnOuter, { width: COLUMN_WIDTH }]}>
                <View style={commonStyles.weekDayHeaderContainer}>
                  <Text style={[commonStyles.weekDayLabel, isToday ? commonStyles.weekDayLabelToday : commonStyles.weekDayLabelDefault]}>
                    {dayLabels[index]}
                  </Text>
                </View>

                <View style={[commonStyles.weekDayColumn, { height: HOUR_HEIGHT * 9 }]}>
                  {events
                    .filter(ev => {
                      if (ev.recurring) {
                        // For recurring events, show if dayOfWeek matches and colDate >= event's original date
                        const eventDate = getActivityDateStr(ev);
                        return ev.dayOfWeek === dayIndex && colDateStr >= eventDate;
                      } else {
                        // For non-recurring events, show if date matches
                        return getDayIndex(new Date(ev.startTime)) === dayIndex &&
                          toDateStr(new Date(ev.startTime)) === colDateStr;
                      }
                    })
                    .map((ev, idx) => {
                      const start = new Date(ev.startTime);
                      const end = new Date(ev.endTime);
                      const top = (start.getHours() - 8) * HOUR_HEIGHT + (start.getMinutes() / 60 * HOUR_HEIGHT);
                      const durationMinutes = (end.getTime() - start.getTime()) / 60000;
                      const height = (durationMinutes / 60) * HOUR_HEIGHT;

                      return (
                        <View key={idx} style={[
                          commonStyles.weekEventBlock,
                          {
                            top,
                            height: Math.max(height, 20),
                            backgroundColor: ev.type === 'break' ? '#E8F5E9' : '#E3F2FD',
                            borderLeftColor: ev.type === 'break' ? '#27AE60' : '#3498DB',
                          },
                        ]}>
                          <Text numberOfLines={1} style={commonStyles.weekEventTitle}>{ev.title}</Text>
                        </View>
                      );
                    })}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
