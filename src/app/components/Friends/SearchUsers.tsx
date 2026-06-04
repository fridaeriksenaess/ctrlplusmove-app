import {
  sendFriendRequest,
  searchUserByUsersname,
  Friend,
} from "@/app/services/userService";
import { useState } from "react";
import { ActivityIndicator, Button, Card, List, Searchbar } from "react-native-paper";
import { View } from "react-native";
import { commonStyles } from "@/app/theme/commonStyles";
import { auth } from "../../../../firebase";
import { router } from "expo-router";

interface SearchBarProps { 
    friendsList: Friend[]
    onFriendAdded: () => void;
}

const SearchBar = ({friendsList, onFriendAdded}: SearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const [results, setResults] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);

    if (query.length < 3) {
      setResults([]);
      return;
    }

    setLoading(true);

    try {
      const users: Friend[] = await searchUserByUsersname(query);
      setResults(users);
    } catch (error: any) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async (friend: Friend) => {
    try {
      await sendFriendRequest(friend.uid, { username: friend.username });
      onFriendAdded();
      setResults((prev) => prev.filter((user) => user.uid !== friend.uid));
    } catch (error: any) {
      console.log(error);
    }
  };

 return (
    <Card style={commonStyles.sectionCard}>
      <Card.Content style={commonStyles.sectionCardContent}>
        <Searchbar
          placeholder="Search for users"
          onChangeText={handleSearch}
          value={searchQuery}
          style={commonStyles.searchBar}
        />
        {loading && <ActivityIndicator style={{ marginTop: 10 }} />}
        <View style={{ marginTop: 10 }}>
          {results.map((item) => {
            const existingRelation = friendsList.find((f) => f.uid === item.uid);
            const status = existingRelation?.status;
            return (
              <View key={item.uid}>
                <List.Item
                  title={item.username}
                  right={() => {
                    if (item.uid === auth.currentUser?.uid) {
                      return <Button onPress={() => router.push('/(app)/profile')}>Go to profile</Button>;
                    }

                    if (status === "accepted") {
                      return <Button mode="text" disabled icon="check">Friends</Button>;
                    }

                    if (status === "incoming" || status === "outgoing") {
                      return <Button mode="text" disabled>Pending</Button>;
                    }

                    return (
                      <Button onPress={() => handleAddFriend(item)}>
                        Add
                      </Button>
                    );
                  }}
                />
              </View>
            );
          })}
        </View>
      </Card.Content>
    </Card>
  );
};
export default SearchBar;
