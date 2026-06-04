import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { ActivityIndicator, Button, Modal, Portal } from "react-native-paper";
import { auth } from "../../../firebase";
import { ManualSession } from "../components/GenerateSchedule/AddBlockModal";
import DayCard from "../components/GenerateSchedule/DayCard";
import PreferenceSelection from '../components/GenerateSchedule/PreferenceSelection';
import ScheduleHeader from '../components/GenerateSchedule/ScheduleHeader';
import { WEEKDAYS } from '../constants/activites';
import { CalendarEvent, useCalendarSync } from "../hooks/useCalendarSync";
import { generateBreaksWithAI } from '../services/aiService';
import { saveUserSchedule } from "../services/scheduleService";
import { commonStyles } from "../theme/commonStyles";
import { Preferences } from '../types/schedule';
import { addDays, addWeeks, formatWeekLabel, getMondayOf, toDateStr } from '../utils/dateUtils';
import {
  canGeneratePlan,
  createManualSessionEvent,
  ensureThreeWeekBreakCoverage,
  getDayEventsForCurrentWorkWeek,
  normalizeScheduleEvents,
} from '../utils/scheduleGeneration';

export default function GenerateSchedule() {
  const loadingQuotes = [
    "A few minutes active can change your whole workday",
    "A short pause can reset your focus",
    "Small moments of movement make long days easier",
    "Take a moment to breathe and reset",
    "Even a short break can make a difference",
    "A short reset helps the rest of the day",
    "Focus returns after a pause",
    "A moment away can sharpen your attention",
  ];
  const router = useRouter();
  const { syncedEvents, syncCalendar, updateEventInterrupted } = useCalendarSync();
  const [step, setStep] = useState(1);
  const [workStart, setWorkStart] = useState("08:00");
  const [workEnd, setWorkEnd] = useState("16:00");
  const [preferences, setPreferences] = useState<Preferences>({
    activities: [],
    goals: [],
    frequency: ""
  });
  const [manualSessions, setManualSessions] = useState<CalendarEvent[]>([]);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const selectedWeekStart = addWeeks(getMondayOf(new Date()), selectedWeekIndex);
  const selectedWeekLabel = formatWeekLabel(selectedWeekStart);

  useEffect(() => {
    if (!isSaving) {
      setQuoteIndex(0);
      return;
    }

    const intervalId = setInterval(() => {
      setQuoteIndex((current) => (current + 1) % loadingQuotes.length);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [isSaving, loadingQuotes.length]);

  const canGenerate = canGeneratePlan({
    syncedEvents,
    manualSessions,
    preferences,
    workStart,
    workEnd,
  });

  const handleAddSession = (session: ManualSession, day: string) => {
    const normalizedSession = { ...session, day };
    const newEvent = createManualSessionEvent(normalizedSession, selectedWeekStart);
    if (!newEvent) return;
    setManualSessions((prev) => [...prev, newEvent]);
  };

  const handleToggleCanBeInterrupted = (eventId: string, canBeInterrupted: boolean) => {
    updateEventInterrupted(eventId, canBeInterrupted);
    setManualSessions((prev) =>
      prev.map((event) =>
        event.id === eventId ? { ...event, canBeInterrupted } : event
      )
    );
  };

  const onToggle = (category: 'activities' | 'goals' | 'frequency', item: string) => {
    setPreferences((prev) => {
      if (category === 'frequency') {
        return { ...prev, frequency: item };
      } else {
        const list = prev[category] as string[];
        const updatedList = list.includes(item)
          ? list.filter((i) => i !== item)
          : [...list, item];
        return { ...prev, [category]: updatedList };
      }
    });
  };

  const handleCalendarSync = async () => {
    const syncedCount = await syncCalendar(workStart, workEnd);
    Alert.alert("Calendar synced", `Synced ${syncedCount} events from calendar.`);
  };

  const handleGenerate = async () => {
    if (isSaving) return;

    if (!canGenerate) {
      return;
    }

    setIsSaving(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Error", "No user logged in");
        setIsSaving(false);
        return;
      }

      const normalizedEvents = normalizeScheduleEvents(syncedEvents, manualSessions);

      const eventsForAI = normalizedEvents.map(e => ({
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        title: e.title || "Untitled",
        canBeInterrupted: e.canBeInterrupted ?? false,
      }));

      const generatedBreaks = await generateBreaksWithAI(
        eventsForAI,
        preferences,
        workStart,
        workEnd
      );

      const completedBreaks = ensureThreeWeekBreakCoverage(
        generatedBreaks,
        normalizedEvents,
        preferences,
        workStart,
        workEnd
      );

      if (completedBreaks.length === 0) {
        Alert.alert("Warning", "AI returned no breaks. Please try again.");
        setIsSaving(false);
        return;
      }


      const allActivities = [...normalizedEvents, ...completedBreaks];

      await saveUserSchedule(user.uid, allActivities, workStart, workEnd, preferences);
      router.push("/schedule");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      Alert.alert("Generation failed", message);
      setIsSaving(false);
    }
  };

  return (
    <>
      {isSaving ? (
        <View style={{ flex: 1, backgroundColor: "white" }} />
      ) : (
        <ScrollView
          style={commonStyles.generateScrollStyle}
          contentContainerStyle={[
            commonStyles.generateScrollContent,
            step === 2 ? commonStyles.generateScrollContentStep2 : null,
          ]}
        >
          {step === 1 ? (
            <View>
              <ScheduleHeader
                workStart={workStart} setWorkStart={setWorkStart}
                workEnd={workEnd} setWorkEnd={setWorkEnd}
                syncCalendar={handleCalendarSync}
              />
              <View style={[commonStyles.weekNavRow, { marginBottom: 16 }]}>
                <TouchableOpacity
                  onPress={() => setSelectedWeekIndex((current) => Math.max(0, current - 1))}
                  style={[commonStyles.weekNavArrow, selectedWeekIndex === 0 && { opacity: 0.3 }]}
                  disabled={selectedWeekIndex === 0}
                >
                  <Text style={commonStyles.weekNavArrowText}>‹</Text>
                </TouchableOpacity>
                <Text style={commonStyles.weekNavLabel}>
                  {`Week ${selectedWeekIndex + 1} of 3  •  ${selectedWeekLabel}`}
                </Text>
                <TouchableOpacity
                  onPress={() => setSelectedWeekIndex((current) => Math.min(2, current + 1))}
                  style={[commonStyles.weekNavArrow, selectedWeekIndex === 2 && { opacity: 0.3 }]}
                  disabled={selectedWeekIndex === 2}
                >
                  <Text style={commonStyles.weekNavArrowText}>›</Text>
                </TouchableOpacity>
              </View>
              {WEEKDAYS.map((day, index) => {
                const dayEvents = getDayEventsForCurrentWorkWeek(
                  syncedEvents,
                  manualSessions,
                  index,
                  selectedWeekStart
                );

                return (
                  <DayCard
                    key={`${selectedWeekIndex}-${day}`}
                    day={`${day} • ${toDateStr(addDays(selectedWeekStart, index))}`}
                    events={dayEvents}
                    onAddSession={(session) => handleAddSession(session, day)}
                    onToggleCanBeInterrupted={handleToggleCanBeInterrupted}
                  />
                );
              })}
              <Button
                mode="contained"
                onPress={() => setStep(2)}
                style={commonStyles.nextButton}
              >
                Next: Preferences
              </Button>
            </View>
          ) : (
            <View style={{ flex: 1, justifyContent: 'space-between', minHeight: '80%' }}>
              <View>
                <Text style={commonStyles.headerTitle2}>Personalize your plan</Text>
                <PreferenceSelection
                  preferences={preferences}
                  onToggle={onToggle}
                />
              </View>

              <View style={{ marginBottom: 20 }}>
                {!canGenerate && (
                  <View style={commonStyles.validationContainer}>
                    <Text style={commonStyles.generateValidationText}>
                      Almost there! Complete your schedule and preferences to unlock your plan.
                    </Text>
                  </View>
                )}

                <View style={commonStyles.generateActionsRow}>
                  <Button
                    mode="outlined"
                    style={commonStyles.backToScheduleButton}
                    onPress={() => setStep(1)}
                    disabled={isSaving}
                  >
                    Back
                  </Button>
                  <Button
                    mode="contained"
                    style={commonStyles.generateButton}
                    onPress={handleGenerate}
                    loading={isSaving}
                    disabled={isSaving || !canGenerate}
                  >
                    {isSaving ? "Generating..." : "Generate Plan"}
                  </Button>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      )}

      <Portal>
        <Modal
          visible={isSaving}
          dismissable={false}
          contentContainerStyle={commonStyles.generateLoadingModal}
        >
          <ActivityIndicator size="large" color="#208AEF" />
          <Text style={commonStyles.generateLoadingTitle}>Generating your plan</Text>
          <Text style={commonStyles.generateLoadingBody}>
            Please do not close the app while your plan is being generated. It can take some time depending on how many users are generating at the same time.
          </Text>
          <Text style={commonStyles.generateLoadingQuote}>
            {loadingQuotes[quoteIndex]}
          </Text>
        </Modal>
      </Portal>
    </>
  );
}
