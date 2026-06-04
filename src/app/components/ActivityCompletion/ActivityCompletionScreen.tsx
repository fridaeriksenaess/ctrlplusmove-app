import colors from "@/app/theme/colors";
import { getBadgeDefinitionsByIds } from "@/app/utils/badges";
import { formatNumber } from "@/app/utils/formatters";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, ScrollView, View } from "react-native";
import { Button, Card, Modal, Portal, Text } from "react-native-paper";
import { commonStyles } from "../../theme/commonStyles";

type ActivityCompletionProps = {
    activityTitle: string;
    points: string;
    minutes: string;

    steps: string;
    currentLevel: string;
    xpInLevel: string;
    xpNeeded: string;
    milestoneLevel?: number;
    newAchievementBadgeIds?: string[];

    onClaimReward?: () => void;
    onSeeAllAchievements?: () => void;
};

export default function ActivityCompletionScreen({
    activityTitle,
    points,
    minutes,
    steps,
    currentLevel,
    xpInLevel,
    xpNeeded,
    milestoneLevel,
    newAchievementBadgeIds = [],
    onClaimReward,
    onSeeAllAchievements,
}: ActivityCompletionProps) {
    const [isMilestoneVisible, setIsMilestoneVisible] = useState(false);
    const newAchievements = useMemo(
        () => getBadgeDefinitionsByIds(newAchievementBadgeIds),
        [newAchievementBadgeIds]
    );
    const milestoneMessage =
        milestoneLevel === 5
            ? "You reached level 5. You are now in the draw for a giftcard worth 350kr."
            : milestoneLevel === 10
                ? "You reached level 10. You are now in the draw for a giftcard worth 500kr."
                : null;

    useEffect(() => {
        setIsMilestoneVisible(milestoneLevel === 5 || milestoneLevel === 10);
    }, [milestoneLevel]);

    return (
        <>
            <ScrollView style={commonStyles.scheduleContainer}>
                <View style={commonStyles.completionContainer}>

                    <MaterialCommunityIcons name="check-circle-outline" size={100} color={colors.checkMarkIcon} />
                    <Text style={commonStyles.completionTitle}>Activity Complete</Text>
                    <Text style={commonStyles.completionSubtitle}>
                        {activityTitle}
                    </Text>
                    <Card style={commonStyles.statsGridCard}>
                        <Card.Content style={commonStyles.sectionCardContent}>
                            <View style={commonStyles.row}>
                                <View style={commonStyles.centerContainer}>
                                    <Text style={commonStyles.statsGridValue}>{formatNumber(steps)}</Text>
                                    <Text style={commonStyles.statsGridLabel}>steps</Text>
                                </View>
                                <View style={commonStyles.centerContainer}>
                                    <Text style={commonStyles.statsGridValue}>{formatNumber(minutes)}</Text>
                                    <Text style={commonStyles.statsGridLabel}>minutes</Text>
                                </View>
                            </View>

                            <View style={[commonStyles.centerContainer, commonStyles.statsGridSpacing]}>
                                <Text style={commonStyles.statsGridValue}>+{points}</Text>
                                <Text style={commonStyles.statsGridLabel}>points</Text>
                            </View>

                            <Text style={commonStyles.nextLevelStatusText}>
                                Level {currentLevel} • {xpInLevel}/{xpNeeded} XP
                            </Text>
                        </Card.Content>
                    </Card>

                    <View style={commonStyles.messageBoxContainer}>
                        <Text style={commonStyles.syncDescription}>
                            Movement break completed. You are now ready to return to work with improved mental clarity and focus.
                        </Text>
                    </View>

                    <Button
                        mode="contained"
                        onPress={async () => {
                            onClaimReward?.();
                        }}
                        style={commonStyles.claimRewardButton}
                        labelStyle={commonStyles.claimRewardLabel}
                    >
                        Claim reward
                    </Button>

                    <Card style={commonStyles.achievementCard}>
                        <Card.Content>
                            <Text style={commonStyles.sectionTitleCompact}>New achievements</Text>
                            {newAchievements.length > 0 ? (
                                <View style={commonStyles.achievementBadgesFrame}>
                                    <View style={commonStyles.achievementBadgesGrid}>
                                    {newAchievements.map((badge) => (
                                        <View key={badge.id} style={commonStyles.achievementBadgeItem}>
                                            <View style={commonStyles.achievementBadgeImageWrap}>
                                                <Image
                                                    source={badge.source}
                                                    style={commonStyles.achievementBadgeImage}
                                                    resizeMode="contain"
                                                    accessibilityLabel={badge.label}
                                                />
                                            </View>
                                            <Text style={commonStyles.achievementBadgeLabel}>{badge.label}</Text>
                                            <Text style={commonStyles.achievementUnlockedText}>Unlocked</Text>
                                        </View>
                                    ))}
                                    </View>
                                </View>
                            ) : (
                                <Text style={commonStyles.achievementEmptyText}>
                                    No new badge unlocked from this activity.
                                </Text>
                            )}

                            <Button
                                mode="contained"
                                buttonColor={colors.primary}
                                onPress={onSeeAllAchievements}
                                style={commonStyles.seeAllAchievementsButton}
                                contentStyle={commonStyles.primaryButtonContent}
                                labelStyle={commonStyles.primaryButtonLabel}
                            >
                                See all achievements
                            </Button>
                        </Card.Content>
                    </Card>

                </View>
            </ScrollView>
            <Portal>
                <Modal
                    visible={isMilestoneVisible}
                    onDismiss={() => setIsMilestoneVisible(false)}
                    contentContainerStyle={{
                        ...commonStyles.modalContainer,
                        marginHorizontal: 24,
                        borderRadius: 20,
                        alignItems: "center",
                    }}
                >
                    <MaterialCommunityIcons
                        name={milestoneLevel === 10 ? "trophy-outline" : "star-circle-outline"}
                        size={60}
                        color={colors.primary}
                    />
                    <Text
                        style={[
                            commonStyles.completionTitle,
                            { marginTop: 12, textAlign: "center" },
                        ]}
                    >
                        Level {milestoneLevel} reached
                    </Text>
                    <Text
                        style={[
                            commonStyles.completionSubtitle,
                            { textAlign: "center", marginBottom: 20 },
                        ]}
                    >
                        {milestoneMessage}
                    </Text>
                    <Button
                        mode="contained"
                        onPress={() => setIsMilestoneVisible(false)}
                        style={commonStyles.seeAllAchievementsButton}
                    >
                        Nice
                    </Button>
                </Modal>
            </Portal>
        </>
    );
}
