import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";
import { Button, Modal, Portal, Text } from "react-native-paper";
import { auth } from "../../../firebase";
import AvailableChallenges from "../components/Challenges/AvailableSoloChallenges";
import CreateChallenge from "../components/Challenges/CreateChallenge";
import ActiveDuoChallenges from "../components/Challenges/DuoChallenges";
import ActiveSoloChallenges from "../components/Challenges/SoloChallenges";
import {
  useActiveSoloChallenges,
  useDuoChallenges,
} from "../services/challengeService";
import { useFriendsList } from "../services/userService";
import colors from "../theme/colors";
import { commonStyles } from "../theme/commonStyles";

export default function Challenges() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const queryClient = useQueryClient();

  const { data: activeChallenges = [] } = useActiveSoloChallenges();
  const { data: duoChallenges = [] } = useDuoChallenges();
  const { data: friendsData } = useFriendsList();
  const friends = friendsData ?? [];

  const refresh = useCallback((_newBadgeIds: string[] = []) => {
    queryClient.invalidateQueries({ queryKey: ["challenges"] });
    queryClient.invalidateQueries({ queryKey: ["user", "badges"] });
  }, [queryClient]);

  return (
    <ScrollView>
      <View style={commonStyles.logoutContainer} />
      <View style={[commonStyles.headerSection, { marginTop: 24 }]}>
        <Text style={commonStyles.title}>Challenges</Text>
        <Text style={[commonStyles.subtitle, { margin: 16, textAlign: "center" }]}>
          Join a challenge - compete with friends, push yourself and win badges
          along the way
        </Text>
      </View>
      <ActiveSoloChallenges
        activeChallenges={activeChallenges}
        onDropSuccess={refresh}
      />
      <AvailableChallenges
        activeIds={activeChallenges.map((challenge) => challenge.id)}
        onJoinSuccess={refresh}
      />
      <ActiveDuoChallenges
        activeChallenges={duoChallenges}
        currentUserId={auth.currentUser?.uid || ""}
        friends={friends}
        onRefresh={refresh}
      />

      <Button
        mode="contained"
        onPress={() => setIsModalVisible(true)}
        style={{
          alignSelf: "center",
          marginVertical: 24,
          backgroundColor: colors.primary,
        }}
        labelStyle={{ fontSize: 16, fontWeight: "600" }}
      >
        Create a new challenge
      </Button>
      <Portal>
        <Modal
          visible={isModalVisible}
          onDismiss={() => setIsModalVisible(false)}
          contentContainerStyle={commonStyles.modalContainer}
          style={{ alignItems: "center" }}
        >
          <CreateChallenge
            friends={friends}
            onClose={() => setIsModalVisible(false)}
            onRefresh={refresh}
          />
        </Modal>
      </Portal>
    </ScrollView>
  );
}
