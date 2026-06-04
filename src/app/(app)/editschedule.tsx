import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Button } from "react-native-paper";
import { auth } from "../../../firebase";
import { ManualSession } from "../components/GenerateSchedule/AddBlockModal";
import DayCard from "../components/GenerateSchedule/DayCard";
import { WEEKDAYS } from '../constants/activites';
import { useSaveUserSchedule, useScheduleData } from "../services/scheduleService";
import { commonStyles } from "../theme/commonStyles";
import { addDays, addWeeks, formatWeekLabel, getMondayOf, toDateStr } from '../utils/dateUtils';
import { activityToCalendarEvent, createManualSessionActivity, getDayEventsForCurrentWorkWeek } from '../utils/scheduleGeneration';

export default function EditSchedule() {
    const router = useRouter();
    const { schedule: allEvents, workStart: currentWorkStart, workEnd: currentWorkEnd, preferences: savedPreferences, isLoading } = useScheduleData();
    const { mutateAsync: saveSchedule } = useSaveUserSchedule();

    const [isSaving, setIsSaving] = useState(false);
    const [statusText, setStatusText] = useState("");
    const [draftScheduledEvents, setDraftScheduledEvents] = useState<typeof allEvents | null>(null);
    const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
    const workStart = currentWorkStart;
    const workEnd = currentWorkEnd;
    const scheduledEvents = draftScheduledEvents ?? allEvents;
    const hasUnsavedChanges = draftScheduledEvents !== null;

    const selectedWeekStart = addWeeks(getMondayOf(new Date()), selectedWeekIndex);
    const selectedWeekLabel = formatWeekLabel(selectedWeekStart);

    const updateScheduledEvents = (
        updater: (events: typeof allEvents) => typeof allEvents
    ) => {
        setDraftScheduledEvents((prev) => updater(prev ?? allEvents));
    };

    const handleAddSession = (session: ManualSession, dayIndex: number) => {
        const targetDate = toDateStr(addDays(selectedWeekStart, dayIndex));
        const newActivity = createManualSessionActivity(session, targetDate);

        if (!newActivity) {
            Alert.alert("Invalid session", "Please use a valid time range for the session.");
            return;
        }

        updateScheduledEvents((prev) =>
            [...prev, newActivity].sort((a, b) =>
                `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`)
            )
        );
    };

    const handleToggleCanBeInterrupted = (eventId: string, canBeInterrupted: boolean) => {
        const event = scheduledEvents.find((e) => e.id === eventId);
        if (event?.type === 'break') {
            Alert.alert("Info", "Breaks cannot be interrupted.");
            return;
        }
        updateScheduledEvents((prev) =>
            prev.map((e) => e.id === eventId ? { ...e, canBeInterrupted } : e)
        );
    };

    const handleDeleteEvent = (eventId: string) => {
        const event = scheduledEvents.find((e) => e.id === eventId);
        if (!event) return;

        const isBreak = event.type === 'break';
        Alert.alert(
            `Delete ${isBreak ? 'Break' : 'Activity'}`,
            `Are you sure you want to delete "${event.title}"?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    onPress: () => updateScheduledEvents((prev) => prev.filter((e) => e.id !== eventId)),
                    style: "destructive",
                },
            ]
        );
    };

    const handleSaveChanges = async () => {
        if (isSaving) return;

        setIsSaving(true);

        try {
            setStatusText("Saving your changes...");

            await saveSchedule({
                userId: auth.currentUser!.uid,
                activities: scheduledEvents,
                workStart,
                workEnd,
                preferences: savedPreferences,
            });
            Alert.alert("Success", "Your plan has been updated!");
            router.replace("./schedule");
        } catch (err: any) {
            console.error("Failed to save schedule:", err);
            Alert.alert("Save failed", err?.message || String(err));
        } finally {
            setIsSaving(false);
            setStatusText("");
        }
    };

    const calendarEvents =
        scheduledEvents.map((activity) => activityToCalendarEvent(activity, () => handleDeleteEvent(activity.id || '')));

    if (isLoading) {
        return (
            <ScrollView
                style={commonStyles.generateScrollStyle}
                contentContainerStyle={commonStyles.generateScrollContent}
            >
                <Text>Loading schedule...</Text>
            </ScrollView>
        );
    }

    return (
        <View style={commonStyles.generateScreen}>
            <ScrollView
                style={commonStyles.generateScrollStyle}
                contentContainerStyle={commonStyles.editScheduleScrollContent}
            >
                <View>
                <Button
                    mode="text"
                    onPress={() => router.push("./schedule")}
                    style={{ alignSelf: 'flex-start', marginBottom: 10 }}
                >
                    ← Back to Schedule
                </Button>
                <Text style={commonStyles.headerTitle2}>Edit Your Schedule</Text>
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
                    const dayEvents = getDayEventsForCurrentWorkWeek(calendarEvents, [], index, selectedWeekStart);

                    return (
                        <DayCard
                            key={`${selectedWeekIndex}-${day}`}
                            day={`${day} • ${toDateStr(addDays(selectedWeekStart, index))}`}
                            events={dayEvents}
                            onAddSession={(session) => handleAddSession(session, index)}
                            onToggleCanBeInterrupted={handleToggleCanBeInterrupted}
                            onDeleteEvent={handleDeleteEvent}
                            isBreak={(event) => scheduledEvents.find((e) => e.id === event.id)?.type === 'break'}
                        />
                    );
                })}

                {statusText ? (
                    <View style={commonStyles.statusTextContainer}>
                        <Text style={commonStyles.generateStatusText}>{statusText}</Text>
                    </View>
                ) : null}

                </View>
            </ScrollView>

            <View style={commonStyles.editScheduleStickyBar}>
                <View style={commonStyles.editScheduleStickyTextWrap}>
                    <Text style={commonStyles.editScheduleStickyTitle}>
                        {hasUnsavedChanges ? "You have unsaved changes" : "All changes saved"}
                    </Text>
                    <Text style={commonStyles.editScheduleStickySubtitle}>
                        {hasUnsavedChanges
                            ? "Save before leaving edit mode."
                            : "Your edited plan is ready."}
                    </Text>
                </View>
                <Button
                    mode="contained"
                    onPress={handleSaveChanges}
                    style={commonStyles.editScheduleStickyButton}
                    contentStyle={commonStyles.primaryButtonContent}
                    labelStyle={commonStyles.editScheduleSaveButtonLabel}
                    loading={isSaving}
                    disabled={isSaving || !hasUnsavedChanges}
                >
                    {isSaving ? "Saving..." : "Save changes"}
                </Button>
            </View>
        </View>
    );
}
