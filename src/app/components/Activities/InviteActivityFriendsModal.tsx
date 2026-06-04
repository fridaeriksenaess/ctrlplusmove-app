import ActivityParticipantsCard from "@/app/components/Activities/ActivityParticipantsCard";
import {
    ActivityParticipant,
    createActivityInvitation,
    CreateActivityInvitationInput,
    getActivityInvitationsForActivity,
} from "@/app/services/challengeService";
import { Friend } from "@/app/services/userService";
import { Activity } from "@/app/types/schedule";
import { getLocalDateString } from "@/app/utils/dateUtils";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Button, Checkbox, Divider, HelperText } from "react-native-paper";

interface InviteActivityFriendsModalProps {
    friends: Friend[];
    activity: Activity;
    currentUserUsername: string;
    canInviteFriends: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function InviteActivityFriendsModal({
    friends,
    activity,
    currentUserUsername,
    canInviteFriends,
    onClose,
    onSuccess,
}: InviteActivityFriendsModalProps) {
    const [selectedFriends, setSelectedFriends] = useState<Set<string>>(
        new Set()
    );
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const rootActivityId = activity.originalActivityId ?? activity.id ?? "";

    const { data: existingInvitations = [] } = useQuery({
        queryKey: ["activityInvitations", "activity", rootActivityId],
        queryFn: () => getActivityInvitationsForActivity(rootActivityId),
        enabled: !!activity.id && canInviteFriends,
    });

    const invitationStatusByFriendId = new Map(
        existingInvitations.map((invitation) => [invitation.inviteeId, invitation.status])
    );
    const invitedParticipants: ActivityParticipant[] = existingInvitations.map((invitation) => ({
        id: invitation.id ?? `${invitation.activityId}-${invitation.inviteeId}`,
        userId: invitation.inviteeId,
        username: invitation.inviteeUsername,
        status: invitation.status,
    }));

    const toggleFriend = (friendId: string) => {
        if (invitationStatusByFriendId.has(friendId)) {
            return;
        }

        const newSelected = new Set(selectedFriends);
        if (newSelected.has(friendId)) {
            newSelected.delete(friendId);
        } else {
            newSelected.add(friendId);
        }
        setSelectedFriends(newSelected);
        setError("");
    };

    const handleSendInvitations = async () => {
        if (!canInviteFriends) {
            setError("Only the activity creator can invite other people.");
            return;
        }

        if (!rootActivityId) {
            setError("Activity not found.");
            return;
        }

        if (selectedFriends.size === 0) {
            setError("Please select at least one friend.");
            return;
        }

        const selectedFriendRecords = Array.from(selectedFriends)
            .map((friendId) => friends.find((friend) => friend.uid === friendId))
            .filter((friend): friend is Friend => Boolean(friend));

        if (selectedFriendRecords.length !== selectedFriends.size) {
            setError("One or more selected friends are no longer available.");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const invitationResults = await Promise.allSettled(
                selectedFriendRecords.map((selectedFriend) => {
                    const invitationData: CreateActivityInvitationInput = {
                        activityId: activity.id ?? "",
                        activityTitle: activity.title ?? "Untitled Activity",
                        activityDescription: activity.description,
                        activityType: activity.type,
                        activityBreakType: activity.breakType,
                        activityDate: activity.date,
                        activityStartTime: activity.startTime,
                        activityEndTime: activity.endTime,
                        friendId: selectedFriend.uid,
                        friendUsername: selectedFriend.username,
                        senderUsername: currentUserUsername,
                    };

                    return createActivityInvitation(invitationData);
                })
            );

            const failedResults = invitationResults.filter(
                (result): result is PromiseRejectedResult => result.status === "rejected"
            );
            const sentCount = invitationResults.length - failedResults.length;
            const duplicateFailures = failedResults.filter(
                (result) =>
                    result.reason?.message ===
                    "You have already invited this friend to this activity" ||
                    result.reason?.message ===
                    "This friend has already been invited to this activity."
            );

            if (sentCount > 0) {
                onSuccess();
                onClose();
                return;
            }

            if (duplicateFailures.length > 0) {
                setError("One or more selected friends are already part of this activity.");
                return;
            }

            throw failedResults[0]?.reason;
        } catch (err: any) {
            console.log(err);
            setError(err?.message || "Failed to send invitations. Try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Filter friends with "accepted" status only
    const acceptedFriends = friends.filter((f) => f.status === "accepted");
    const availableFriends = acceptedFriends.filter(
        (friend) => !invitationStatusByFriendId.has(friend.uid)
    );
    const isActivityToday = activity.date === getLocalDateString();

    return (
        <View style={{ gap: 10, width: "100%" }}>
            <Text style={{ fontSize: 16, fontWeight: "600" }}>
                Invite Friends to {activity.title}
            </Text>
            <Text style={{ color: "#6b7280", fontSize: 13 }}>
                Note: Both participants must complete the session for it to count.
            </Text>
            <Divider />

            {invitedParticipants.length > 0 ? (
                <ScrollView
                    style={{ maxHeight: 200, flexGrow: 0 }}
                    showsVerticalScrollIndicator={false}
                >
                    <ActivityParticipantsCard
                        embedded
                        participants={invitedParticipants}
                        subtitle=""
                    />
                </ScrollView>
            ) : (
                <Text style={{ color: "#6b7280" }}>
                    No invitations sent yet.
                </Text>
            )}

            <Divider />

            {!canInviteFriends ? (
                <Text style={{ textAlign: "center", color: "red", fontWeight: "500" }}>
                    Only the activity creator can invite other people.
                </Text>
            ) : !isActivityToday ? (
                <Text style={{ textAlign: "center", color: "red", fontWeight: "500" }}>
                    You can only invite friends to activities happening today.
                </Text>
            ) : acceptedFriends.length === 0 ? (
                <Text style={{ textAlign: "center", color: "gray" }}>
                    You do not have any friends to invite yet.
                </Text>
            ) : availableFriends.length === 0 ? (
                <Text style={{ textAlign: "center", color: "gray" }}>
                    All your available friends have already been invited.
                </Text>
            ) : (
                <ScrollView
                    style={{ maxHeight: 180, flexGrow: 0 }}
                    contentContainerStyle={{ gap: 2 }}
                    showsVerticalScrollIndicator={false}
                >
                    {availableFriends.map((friend) => (
                        <View
                            key={friend.uid}
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 8,
                                paddingVertical: 2,
                            }}
                        >
                            <View>
                                <Checkbox
                                    status={selectedFriends.has(friend.uid) ? "checked" : "unchecked"}
                                    onPress={() => toggleFriend(friend.uid)}
                                />
                            </View>
                            <Text
                                style={{ flex: 1, fontSize: 16 }}
                                onPress={() => toggleFriend(friend.uid)}
                            >
                                {friend.username}
                            </Text>
                        </View>
                    ))}
                </ScrollView>
            )}

            {error ? (
                <HelperText type="error" visible>
                    {error}
                </HelperText>
            ) : null}

            <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
                <Button
                    mode="outlined"
                    onPress={onClose}
                    style={{ flex: 1 }}
                    disabled={isLoading}
                >
                    Cancel
                </Button>
                <Button
                    mode="contained"
                    onPress={handleSendInvitations}
                    style={{ flex: 1 }}
                    disabled={
                        isLoading ||
                        selectedFriends.size === 0 ||
                        !isActivityToday ||
                        !canInviteFriends ||
                        availableFriends.length === 0
                    }
                >
                    Send Invites
                </Button>
            </View>
        </View>
    );
}
