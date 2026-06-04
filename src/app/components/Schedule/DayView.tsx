import { commonStyles } from "@/app/theme/commonStyles";
import { Activity } from "@/app/types/schedule";
import { addDays, formatDayHeader, getLocalDateString, toDateStr } from "@/app/utils/dateUtils";
import { formatTime, getDurationText } from "@/app/utils/formatters";
import { getActivityDateStr, getMinEventDate } from "@/app/utils/scheduleGeneration";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

export default function DayView({ events = [] }: { events: Activity[] }) {
  const router = useRouter();
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);

  const minEventDate = getMinEventDate(events);
  const selectedStr = toDateStr(selectedDate);
  const isAtMinDate = selectedStr <= minEventDate;

  const getTimeKey = (ev: Activity) =>
    ev.recurring ? ev.startTime.slice(11, 16) : ev.startTime.slice(11, 16);

  const dayEvents = events
    .filter(ev => {
      if (ev.recurring) {
        const eventDate = getActivityDateStr(ev);
        return ev.dayOfWeek === selectedDate.getDay() && selectedStr >= eventDate;
      } else {
        return ev.date === selectedStr;
      }
    })
    .sort((a, b) => getTimeKey(a).localeCompare(getTimeKey(b)));

  const headerLabel = formatDayHeader(selectedDate, today);
  const todayStr = getLocalDateString();
  const isFutureDay = selectedStr > todayStr;
  const futureAvailabilityLabel = selectedDate.toLocaleDateString("en-GB", {
    weekday: "long",
  });

  return (
    <ScrollView style={commonStyles.dayViewScroll}>
      <View style={commonStyles.dayNavRow}>
        <TouchableOpacity
          onPress={() => !isAtMinDate && setSelectedDate(d => addDays(d, -1))}
          style={[commonStyles.dayNavArrow, isAtMinDate && { opacity: 0.3 }]}
          disabled={isAtMinDate}
        >
          <Text style={commonStyles.dayNavArrowText}>‹</Text>
        </TouchableOpacity>
        <Text style={commonStyles.dayNavLabel}>{headerLabel}</Text>
        <TouchableOpacity onPress={() => setSelectedDate(d => addDays(d, 1))} style={commonStyles.dayNavArrow}>
          <Text style={commonStyles.dayNavArrowText}>›</Text>
        </TouchableOpacity>
      </View>

      {dayEvents.length > 0 ? (
        dayEvents.map((event, i) => (
          <View key={`${event.startTime}-${i}`} style={commonStyles.dayEventRow}>
            <View style={commonStyles.dayEventTimeCol}>
              <Text style={commonStyles.dayEventTimeText}>{formatTime(event.startTime)}</Text>
              <Text style={commonStyles.dayEventDurationText}>{getDurationText(event.startTime, event.endTime)}</Text>
            </View>
            {(() => {
              const isBreakAvailableToday =
                event.type === "break" &&
                !event.isCompleted &&
                selectedStr === todayStr;
              const showFutureBreakHint =
                event.type === "break" &&
                !event.isCompleted &&
                isFutureDay;
              const subtitle = showFutureBreakHint
                ? `${formatTime(event.startTime)} — ${formatTime(event.endTime)} • Available on ${futureAvailabilityLabel}`
                : `${formatTime(event.startTime)} — ${formatTime(event.endTime)}`;

              return (
                <TouchableOpacity
                  disabled={!isBreakAvailableToday}
                  onPress={() =>
                    isBreakAvailableToday &&
                    router.push({
                      pathname: "/activity",
                      params: {
                        activityId: event.id,
                        date: event.date,
                        startTime: event.startTime,
                        endTime: event.endTime,
                        type: event.type,
                      },
                    })
                  }
                  activeOpacity={isBreakAvailableToday ? 0.7 : 1}
                  style={commonStyles.dayEventCardTouchable}
                >
                  <View
                    style={[
                      commonStyles.dayEventCard,
                      event.isCompleted && { opacity: 0.5 },
                      {
                        borderLeftColor:
                          event.type === 'break' && event.isCompleted
                            ? '#BDBDBD' // gray when break is completed
                            : event.type === 'break'
                              ? '#27AE60' // green for break
                              : '#3498DB' // blue for other events
                      },
                    ]}
                  >
                    <Text style={commonStyles.dayEventTitle}>{event.title || "Untitled"}</Text>
                    <Text
                      style={commonStyles.dayEventSubtitle}
                      numberOfLines={1}
                    >
                      {subtitle}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })()}
          </View>
        ))
      ) : (
        <Text style={commonStyles.dayViewEmpty}>No events scheduled for this day.</Text>
      )}
    </ScrollView>
  );
}