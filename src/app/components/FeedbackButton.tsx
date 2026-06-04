import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Alert, ScrollView, TouchableOpacity, View } from "react-native";
import {
    Button,
    Divider,
    IconButton,
    Modal,
    Portal,
    RadioButton,
    Text,
    TextInput,
} from "react-native-paper";
import { submitFeedback } from "../services/feedbackService";
import { commonStyles } from "../theme/commonStyles";

export default function FeedbackButton() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const [feedbackType, setFeedbackType] = useState("general");
  const [description, setDescription] = useState("");

  const hideModal = () => {
    setVisible(false);
    setDescription("");
    setFeedbackType("general");
  };

  const handleSendFeedback = async () => {
    if (!description.trim()) {
      Alert.alert("Required", "Please provide a description of your feedback.");
      return;
    }

    setLoading(true);
    try {
      await submitFeedback(feedbackType, description);
      Alert.alert("Success", "Thank you! Your feedback has been sent.");
      hideModal();
    } catch {
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={commonStyles.logoutButton}
        activeOpacity={0.7}
      >
        <View style={commonStyles.logoutButtonContent}>
          <MaterialCommunityIcons
            name="bullhorn-outline"
            size={14}
            color="white"
            style={{ marginRight: 4 }}
          />
          <Text style={commonStyles.logoutButtonText}>
            Report an issue
          </Text>
        </View>
      </TouchableOpacity>
      <Portal>
        <Modal
          visible={visible}
          onDismiss={hideModal}
          contentContainerStyle={{
            backgroundColor: "white",
            margin: 20,
            padding: 24,
            borderRadius: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text variant="headlineSmall" style={{ fontWeight: "bold" }}>
              Help us improve!
            </Text>
            <IconButton icon="close" onPress={hideModal} />
          </View>

          <Divider style={{ marginVertical: 12 }} />

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text variant="labelLarge" style={{ marginBottom: 8 }}>
              Type of Feedback
            </Text>

            <RadioButton.Group
              onValueChange={(value) => setFeedbackType(value)}
              value={feedbackType}
            >
              <View style={{ marginBottom: 16 }}>
                {[
                  { label: "Issue", value: "issue" },
                  { label: "General feedback", value: "general" },
                  { label: "Question", value: "question" },
                  { label: "Other", value: "other" },
                ].map((item) => (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => setFeedbackType(item.value)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      height: 40,
                    }}
                  >
                    <RadioButton value={item.value} color="#2196F3" />
                    <Text variant="bodyLarge">{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </RadioButton.Group>

            <TextInput
              label="Please describe your feedback"
              placeholder="Explain the issue or share your thoughts"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              mode="outlined"
              style={{ backgroundColor: "white", marginBottom: 20 }}
            />

            <Button
              mode="contained"
              onPress={handleSendFeedback}
              loading={loading}
              disabled={loading}
              style={{ borderRadius: 8 }}
            >
              Send feedback
            </Button>
          </ScrollView>
        </Modal>
      </Portal>
    </>
  );
}
