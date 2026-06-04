import React from "react";
import { View } from "react-native";
import { Button, Card, List, Text } from "react-native-paper";
import {
  removeFriend,
  acceptFriendRequest,
  Friend,
} from "@/app/services/userService";
import { commonStyles } from "@/app/theme/commonStyles";

interface friendsListProps { 
    friendsList: Friend[];
    onListChange: () => void
}

const FriendsList = ({ friendsList, onListChange }: friendsListProps) => {

  const handleAccept = async (friendId: string) => {
    try {
      await acceptFriendRequest(friendId);
      onListChange();
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeclineOrRemove = async (friendId: string) => {
    try {
      await removeFriend(friendId);
      onListChange();
    } catch (error) {
      console.log(error);
    }
  };

return (
    <Card style={commonStyles.sectionCard}>
      <Card.Title title="Friends" />
      <Card.Content>
        {friendsList.length === 0 && (
          <Text style={{ textAlign: 'center', color: 'gray' }}>No friends yet!</Text>
        )}
        
        {friendsList.map((item) => (
          <List.Item
            key={item.uid}
            title={item.username}
            description={
              item.status === "accepted" ? "Friend" : 
              item.status === "incoming" ? "Respond to request" : "Request sent"
            }
            left={(props) => <List.Icon {...props} icon="account" />}
            right={() => {
              if (item.status === "incoming") {
                return (
                  <View style={{ flexDirection: "row", alignItems: 'center' }}>
                    <Button onPress={() => handleAccept(item.uid)}>
                      Accept
                    </Button>
                    <Button
                      onPress={() => handleDeclineOrRemove(item.uid)}
                      textColor="red"
                    >
                      Decline
                    </Button>
                  </View>
                );
              }
              if (item.status === "outgoing") {
                return (
                  <Button onPress={() => handleDeclineOrRemove(item.uid)} textColor="gray">
                    Cancel
                  </Button>
                );
              }
              return (
                <Button onPress={() => handleDeclineOrRemove(item.uid)} textColor="red">
                  Remove
                </Button>
              );
            }}
          />
        ))}
      </Card.Content>
    </Card>
  );
};

export default FriendsList;
