import colors from "@/app/theme/colors";
import { commonStyles } from "@/app/theme/commonStyles";
import { badgeDefinitions } from "@/app/utils/badges";
import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  View
} from "react-native";
import { Card, Icon, Text } from "react-native-paper";

type AchievementFilter = "unlocked" | "locked";

type AchievementsCardProps = {
  completedBadgeIds?: string[];
};

const COLLAPSED_BADGE_COUNT = 2;

export default function AchievementsCard({
  completedBadgeIds = [],
}: AchievementsCardProps) {
  const [activeFilter, setActiveFilter] = useState<AchievementFilter>("unlocked");
  const [showAll, setShowAll] = useState(false);
  const completedBadgeIdSet = useMemo(
    () => new Set(completedBadgeIds),
    [completedBadgeIds]
  );

  const unlockedBadges = useMemo(
    () => badgeDefinitions.filter((badge) => completedBadgeIdSet.has(badge.id)),
    [completedBadgeIdSet]
  );

  const lockedBadges = useMemo(
    () => badgeDefinitions.filter((badge) => !completedBadgeIdSet.has(badge.id)),
    [completedBadgeIdSet]
  );

  const visibleBadges = activeFilter === "unlocked" ? unlockedBadges : lockedBadges;
  const displayedBadges = showAll
    ? visibleBadges
    : visibleBadges.slice(0, COLLAPSED_BADGE_COUNT);
  const hasMoreBadges = visibleBadges.length > COLLAPSED_BADGE_COUNT;

  return (
    <Card style={commonStyles.achievementCard}>
      <Card.Content style={commonStyles.achievementCardContent}>
        <View style={commonStyles.achievementHeaderRow}>
          <Text style={commonStyles.bodyText}>Achievements</Text>
          <Text style={commonStyles.achievementCountText}>
            {unlockedBadges.length}/{badgeDefinitions.length} unlocked
          </Text>
        </View>

        <Text style={commonStyles.achievementHelperText}>
          Only badges you have actually completed are shown as unlocked.
        </Text>

        <View style={commonStyles.achievementToggleRow}>
          <FilterButton
            label={`Unlocked (${unlockedBadges.length})`}
            isActive={activeFilter === "unlocked"}
            onPress={() => {
              setActiveFilter("unlocked");
              setShowAll(false);
            }}
          />
          <FilterButton
            label={`Locked (${lockedBadges.length})`}
            isActive={activeFilter === "locked"}
            onPress={() => {
              setActiveFilter("locked");
              setShowAll(false);
            }}
          />
        </View>

        <View style={commonStyles.achievementBadgesFrame}>
          {displayedBadges.length > 0 ? (
            <View style={commonStyles.achievementBadgesGrid}>
              {displayedBadges.map((badge) => {
                const isLocked = activeFilter === "locked";

                return (
                  <View key={badge.id} style={commonStyles.achievementBadgeItem}>
                    <View style={commonStyles.achievementBadgeImageWrap}>
                      <Image
                        source={badge.source}
                        style={[
                          commonStyles.achievementBadgeImage,
                          isLocked && commonStyles.achievementBadgeImageLocked,
                        ]}
                        resizeMode="contain"
                        accessibilityLabel={badge.label}
                      />
                      {isLocked ? (
                        <View style={commonStyles.achievementLockBadge}>
                          <Icon source="lock" size={14} color={colors.white} />
                        </View>
                      ) : null}
                    </View>
                    <Text style={commonStyles.achievementBadgeLabel}>{badge.label}</Text>
                    {isLocked ? (
                      <Text style={commonStyles.achievementUnlockHint}>{badge.unlockHint}</Text>
                    ) : (
                      <Text style={commonStyles.achievementUnlockedText}>Unlocked</Text>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={commonStyles.achievementEmptyState}>
              <Icon source="trophy-outline" size={28} color={colors.primary} />
              <Text style={commonStyles.achievementEmptyTitle}>
                {activeFilter === "unlocked"
                  ? "No unlocked badges yet"
                  : "No locked badges left"}
              </Text>
              <Text style={commonStyles.achievementEmptyText}>
                {activeFilter === "unlocked"
                  ? "Complete a few more activities and your first achievements will show up here."
                  : "You have unlocked every badge in this set."}
              </Text>
            </View>
          )}
        </View>

        {(hasMoreBadges || showAll) && (
          <Pressable
            onPress={() => setShowAll((current) => !current)}
            style={commonStyles.achievementExpandButton}
          >
            <Text style={commonStyles.achievementExpandButtonText}>
              {showAll ? "Show fewer achievements" : "Expand achievements"}
            </Text>
            <Icon
              source={showAll ? "chevron-up" : "chevron-down"}
              size={18}
              color={colors.primary}
            />
          </Pressable>
        )}
      </Card.Content>
    </Card>
  );
}

function FilterButton({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        commonStyles.achievementFilterButton,
        isActive && commonStyles.achievementFilterButtonActive,
      ]}
    >
      <Text
        style={[
          commonStyles.achievementFilterButtonText,
          isActive && commonStyles.achievementFilterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
