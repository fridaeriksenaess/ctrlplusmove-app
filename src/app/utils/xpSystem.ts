/**
 * XP System: 100 levels with linear difficulty increase
 * Level 1→2: 50 XP
 * Level 2→3: 60 XP
 * Level 3→4: 70 XP
 * Level 4→5: 80 XP
 * Each level increases by 10 XP
 */

import { SoloChallenge } from "../types/challenge";

const BASE_XP = 50; // XP needed to go from level 1 to 2
const LEVEL_INCREMENT = 10; // Amount that increases per level
const MAX_LEVEL = 100;

export const getXpForNextLevel = (currentLevel: number): number => {
  if (currentLevel >= MAX_LEVEL) return 0;
  return BASE_XP + (currentLevel - 1) * LEVEL_INCREMENT;
};

export const getTotalXpForLevel = (targetLevel: number): number => {
  if (targetLevel <= 1) return 0;

  let totalXp = 0;
  for (let level = 1; level < targetLevel; level++) {
    totalXp += getXpForNextLevel(level);
  }
  return totalXp;
};

export const getLevelFromXp = (
  totalXp: number,
): { level: number; xpInLevel: number; xpNeeded: number } => {
  let accumulatedXp = 0;

  for (let level = 1; level < MAX_LEVEL; level++) {
    const xpRequiredForNext = getXpForNextLevel(level);

    if (totalXp < accumulatedXp + xpRequiredForNext) {
      return {
        level: level,
        xpInLevel: totalXp - accumulatedXp,
        xpNeeded: xpRequiredForNext,
      };
    }
    accumulatedXp += xpRequiredForNext;
  }

  return { level: MAX_LEVEL, xpInLevel: 0, xpNeeded: 0 };
};

export const calculateXpReward = (durationSeconds: number): number => {
  const minutes = Math.max(1, Math.round(durationSeconds / 60)); // Minimum 1 minute
  return Math.round(minutes * 5);
};

export const checkLevelUp = (previousTotalXp: number, xpGained: number) => {
  const previousLevelData = getLevelFromXp(previousTotalXp);
  const newTotalXp = previousTotalXp + xpGained;
  const newLevelData = getLevelFromXp(newTotalXp);

  return {
    leveledUp: newLevelData.level > previousLevelData.level,
    previousLevel: previousLevelData.level,
    newLevel: newLevelData.level,
    totalXp: newTotalXp,
    xpInLevel: newLevelData.xpInLevel,
    xpNeeded: newLevelData.xpNeeded,
  };
};

export const soloChallengeXpReward = (challenge: SoloChallenge): number => {
  const baseXp = 20; // Base XP for completing a solo challenge
  const durationMultiplier = (challenge.durationDays || 1) * 10; // More days = more XP
  const intensityMultiplier = challenge.goalValue >= 10000 ? 15 : 0; // Higher goals = more XP
  return baseXp + durationMultiplier + intensityMultiplier;
};

export const duoChallengeXpReward = (
  winnerId: string | "draw",
  currentUserId: string,
) => {
  const baseXp = 30;
  if (winnerId === "draw") return baseXp + 10; // Both get a small reward for a draw
  return winnerId === currentUserId ? baseXp + 20 : baseXp; // Winner gets more XP
};
