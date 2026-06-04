import { ChallengeLibrary } from "@/app/constants/challengelibrary";
import {
  joinSoloChallenge,
  SoloChallengeTemplate,
} from "@/app/services/challengeService";
import { commonStyles } from "@/app/theme/commonStyles";
import { useState } from "react";
import { Button, Card, Divider, List } from "react-native-paper";

interface AvailableChallengeProps {
  activeIds: string[];
  onJoinSuccess: (newBadgeIds?: string[]) => void;
}

export default function AvailableChallenges({
  activeIds,
  onJoinSuccess,
}: AvailableChallengeProps) {
  const [showAll, setShowAll] = useState(false);
  const available = ChallengeLibrary.filter(
    (challenge) => !activeIds.includes(challenge.id),
  );
  const previewCount = 3;
  const visibleChallenges = showAll
    ? available
    : available.slice(0, previewCount);

  const handleJoin = async (challenge: SoloChallengeTemplate) => {
    try {
      const newBadgeIds = await joinSoloChallenge(challenge);
      onJoinSuccess(newBadgeIds);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Card style={commonStyles.sectionCard}>
      <Card.Title
        title="Available Challenges"
        titleStyle={{ textAlign: "center", fontSize: 16, marginTop: 8 }}
      />
      <Card.Content>
        <Divider />
        {visibleChallenges.map((challenge) => (
          <List.Item
            key={challenge.id}
            title={challenge.title}
            description={challenge.description}
            descriptionNumberOfLines={2}
            right={() => (
              <Button
                onPress={() => handleJoin(challenge as SoloChallengeTemplate)}
              >
                Start
              </Button>
            )}
          />
        ))}
        {available.length > previewCount ? (
          <Button onPress={() => setShowAll((prev) => !prev)}>
            {showAll ? "View less" : "View more"}
          </Button>
        ) : null}
      </Card.Content>
    </Card>
  );
}
