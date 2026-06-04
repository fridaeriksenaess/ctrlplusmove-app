import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import FriendsList from "../components/Friends/FriendsList";
import SearchBar from "../components/Friends/SearchUsers";
import { retrieveFriendsList } from "../services/userService";
import { commonStyles } from "../theme/commonStyles";

export default function Friends() {
  const [friendsList, setFriendsList] = useState<any[]>([]);

  const updateFriends = async () => {
    const data = await retrieveFriendsList();
    setFriendsList(data || []);
  };

  useEffect(() => {
    updateFriends();
  }, []);

  return (
    <ScrollView>
      <View style={commonStyles.logoutContainer}>
      </View>
      <View style={[commonStyles.headerSection, { marginTop: 24 }]}>
        <Text style={commonStyles.title}> My friends </Text>
        <Text style={commonStyles.subtitle}>
          An overview of your friends
        </Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
      </View>
      <View>
        <Text style={[commonStyles.subtitle, { textAlign: "center" }]}> Missing any friends? Add them!</Text>
        <SearchBar friendsList={friendsList} onFriendAdded={updateFriends} />
      </View>
      <View>
        <FriendsList friendsList={friendsList} onListChange={updateFriends} />
      </View>
    </ScrollView>
  );
}
