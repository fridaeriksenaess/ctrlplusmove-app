import {
    createDuoChallenge,
    CreateDuoChallengeInput,
} from "@/app/services/challengeService";
import { Friend } from "@/app/services/userService";
import colors from "@/app/theme/colors";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Divider, HelperText, Menu } from "react-native-paper";

interface CreateChallengeProps {
  friends: Friend[];
  onClose: () => void;
  onRefresh: (newBadgeIds?: string[]) => void;
}

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (date: Date, days: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

export default function CreateChallenge({
  friends,
  onClose,
  onRefresh,
}: CreateChallengeProps) {
  const [category, setCategory] = useState<"steps" | "activities">("steps");
  const [selectedFriend, setSelectedFriend] = useState<Friend>();
  const [showFriendMenu, setFriendMenu] = useState(false);
  const [showActivityMenu, setShowActivityMenu] = useState(false);
  const [startDate, setStartDate] = useState<Date>(today());
  const [endDate, setEndDate] = useState<Date>(addDays(today(), 1));
  const [error, setError] = useState("");

  const adjustStart = (delta: number) => {
    const next = addDays(startDate, delta);
    if (next < today()) return;
    setStartDate(next);

    if (endDate > addDays(next, 7)) setEndDate(addDays(next, 7));
    if (endDate < next) setEndDate(addDays(next, 1));
  };

  const adjustEnd = (delta: number) => {
    const next = addDays(endDate, delta);
    if (next < startDate) return;
    if (next > addDays(startDate, 7)) return;
    setEndDate(next);
  };

  const handleSaveChallenge = async () => {
    if (!selectedFriend) {
      setError("Please select a friend.");
      return;
    }
    setError("");
    const challengeData: CreateDuoChallengeInput = {
      title: category === "steps" ? "Steps challenge" : "Activities challenge",
      description:
        category === "steps"
          ? "Let's compete on number of steps together!"
          : "Let's compete on number of completed activities together!",
      category,
      unit: category === "steps" ? "steps" : "activities",
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      friendId: selectedFriend.uid,
    };

    try {
      const result = await createDuoChallenge(challengeData);
      onRefresh(result.newBadgeIds);
      onClose();
    } catch (err) {
      console.log(err);
      setError("Failed to create challenge. Try again.");
    }
  };

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 16, fontWeight: "600" }}>
        Create a Challenge With a Friend!
      </Text>
      <Divider style={{ marginVertical: 4 }} />

      <Menu
        visible={showActivityMenu}
        onDismiss={() => setShowActivityMenu(false)}
        contentStyle={{ backgroundColor: colors.background }}
        anchor={
          <Button
            mode="outlined"
            onPress={() => setShowActivityMenu(true)}
            style={{
              backgroundColor: colors.background,
              borderColor: colors.primary,
            }}
          >
            Activity: {category.toUpperCase()}
          </Button>
        }
      >
        <Menu.Item
          onPress={() => {
            setCategory("steps");
            setShowActivityMenu(false);
          }}
          title="Steps"
        />
        <Menu.Item
          onPress={() => {
            setCategory("activities");
            setShowActivityMenu(false);
          }}
          title="Activities"
        />
      </Menu>

      <Menu
        visible={showFriendMenu}
        onDismiss={() => setFriendMenu(false)}
        contentStyle={{ backgroundColor: colors.background }}
        anchor={
          <Button
            mode="outlined"
            onPress={() => setFriendMenu(true)}
            style={{
              backgroundColor: colors.background,
              borderColor: colors.primary,
            }}
          >
            {selectedFriend
              ? `Invited: ${selectedFriend.username}`
              : "Select a Friend"}
          </Button>
        }
      >
        {friends.map((friend: Friend) => (
          <Menu.Item
            key={friend.uid}
            onPress={() => {
              setSelectedFriend(friend);
              setFriendMenu(false);
            }}
            title={friend.username}
          />
        ))}
      </Menu>

      <View style={{ alignItems: "center" }}>
        <Text style={{ fontWeight: "600" }}>
          Start date: {startDate.toLocaleDateString()}
        </Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
          <Button
            mode="outlined"
            compact
            onPress={() => adjustStart(-1)}
            style={{ borderColor: colors.primary }}
          >
            −
          </Button>
          <Button
            mode="outlined"
            compact
            onPress={() => adjustStart(1)}
            style={{ borderColor: colors.primary }}
          >
            +
          </Button>
        </View>
      </View>

      <View style={{ alignItems: "center" }}>
        <Text style={{ fontWeight: "600" }}>
          End date: {endDate.toLocaleDateString()}
        </Text>
        <Text style={{ color: "gray", fontSize: 12 }}>
          Max 7 days from start
        </Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
          <Button
            mode="outlined"
            compact
            onPress={() => adjustEnd(-1)}
            style={{ borderColor: colors.primary }}
          >
            −
          </Button>
          <Button
            mode="outlined"
            compact
            onPress={() => adjustEnd(1)}
            style={{ borderColor: colors.primary }}
          >
            +
          </Button>
        </View>
      </View>

      {error ? (
        <HelperText type="error" visible>
          {error}
        </HelperText>
      ) : null}

      <Divider style={{ marginVertical: 4 }} />

      <Button
        mode="contained"
        onPress={handleSaveChallenge}
        disabled={!selectedFriend}
      >
        Save Challenge
      </Button>
    </View>
  );
}
