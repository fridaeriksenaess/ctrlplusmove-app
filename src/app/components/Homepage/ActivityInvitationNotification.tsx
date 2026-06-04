import {
    acceptActivityInvitation,
    declineActivityInvitation,
    useActivityInvitations,
} from "@/app/services/challengeService";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Text } from "react-native-paper";
import {
    formatActivityDate,
    formatActivityTimeRange,
} from "@/app/utils/activityTimeUtils";
import { commonStyles } from "@/app/theme/commonStyles";

export default function ActivityInvitationNotification() {
    const { data: invitations = [], isLoading, refetch } = useActivityInvitations();
    const [respondingToId, setRespondingToId] = useState<string | null>(null);
    const queryClient = useQueryClient();

    if (isLoading) {
        return null;
    }

    if (invitations.length === 0) {
        return null;
    }

    const handleAccept = async (invitationId: string) => {
        try {
            setRespondingToId(invitationId);
            await acceptActivityInvitation(invitationId);
            await Promise.all([
                refetch(),
                queryClient.invalidateQueries({ queryKey: ["schedule"] }),
                queryClient.invalidateQueries({ queryKey: ["activityParticipants"] }),
            ]);
        } catch (error) {
            console.log("Error accepting invitation:", error);
        } finally {
            setRespondingToId(null);
        }
    };

    const handleDecline = async (invitationId: string) => {
        try {
            setRespondingToId(invitationId);
            await declineActivityInvitation(invitationId);
            await Promise.all([
                refetch(),
                queryClient.invalidateQueries({ queryKey: ["activityParticipants"] }),
            ]);
        } catch (error) {
            console.log("Error declining invitation:", error);
        } finally {
            setRespondingToId(null);
        }
    };

    return (
        <View style={styles.container}>
            {invitations.map((invitation) => (
                <Card
                    key={invitation.id}
                    elevation={0}
                    style={commonStyles.sectionCard}
                >
                    <Card.Content style={commonStyles.sectionCardContent}>
                        <Text style={styles.title}>
                            Activity Invitation
                        </Text>
                        <Text style={styles.message}>
                            You have an invitation to join an activity with {invitation.inviterUsername}.
                        </Text>
                        <Text style={styles.activityName}>
                            {invitation.activityTitle}
                        </Text>
                        <Text style={styles.activityTime}>
                            {formatActivityDate({
                                date: invitation.activityDate,
                                startTime: invitation.activityStartTime,
                                endTime: invitation.activityEndTime,
                                type: invitation.activityType,
                            })}
                            {" · "}
                            {formatActivityTimeRange({
                                date: invitation.activityDate,
                                startTime: invitation.activityStartTime,
                                endTime: invitation.activityEndTime,
                                type: invitation.activityType,
                            })}
                        </Text>

                        <View style={styles.buttonRow}>
                            <Button
                                mode="contained"
                                onPress={() => invitation.id && handleAccept(invitation.id)}
                                disabled={respondingToId === invitation.id}
                                style={styles.acceptButton}
                            >
                                {respondingToId === invitation.id ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    "Accept"
                                )}
                            </Button>
                            <Button
                                mode="outlined"
                                onPress={() => invitation.id && handleDecline(invitation.id)}
                                disabled={respondingToId === invitation.id}
                                style={styles.declineButton}
                            >
                                Decline
                            </Button>
                        </View>
                    </Card.Content>
                </Card>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 12,
    },
    title: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        color: "#1976d2",
    },
    message: {
        fontSize: 14,
        marginBottom: 8,
        color: "#333",
        lineHeight: 20,
    },
    activityName: {
        fontSize: 13,
        fontWeight: "500",
        marginBottom: 4,
        color: "#666",
        fontStyle: "italic",
    },
    activityTime: {
        fontSize: 13,
        color: "#666",
        marginBottom: 12,
    },
    buttonRow: {
        flexDirection: "row",
        gap: 8,
    },
    acceptButton: {
        flex: 1,
    },
    declineButton: {
        flex: 1,
    },
});
