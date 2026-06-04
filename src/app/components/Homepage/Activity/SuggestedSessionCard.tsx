import React, { useState } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import {
    Button,
    Card,
    Divider,
    IconButton,
    Modal,
    Portal,
    Text,
} from "react-native-paper";
import { commonStyles } from "../../../theme/commonStyles";

interface Exercise {
  name: string;
  description: string;
}

export interface Session {
  title: string;
  duration: string;
  description: string;
  location?: string;
  exercises: Exercise[];
}

interface Props {
  sessions: Session[];
}

export default function SuggestedSessionsCard({ sessions }: Props) {
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  if (sessions.length === 0) return null;

  return (
    <>
      <Card style={commonStyles.sectionCard}>
        <Card.Content style={commonStyles.sectionCardContent}>
          <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
            Suggested Activities
          </Text>
          <Text style={commonStyles.sectionSubtitle}>
            Not sure what to do? Try one of these simple movement breaks.
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={commonStyles.suggestedSessionsList}
          >
            {sessions.map((session) => (
              <TouchableOpacity
                key={session.title}
                onPress={() => setSelectedSession(session)}
                activeOpacity={0.7}
              >
                <View style={commonStyles.suggestedSessionItem}>
                  <View style={commonStyles.suggestedSessionHeader}>
                    <Text style={commonStyles.suggestedSessionTitle}>
                      {session.title}
                    </Text>
                    <Text>{session.duration}</Text>
                  </View>
                  <Text
                    numberOfLines={2}
                    style={commonStyles.suggestedSessionDescription}
                  >
                    {session.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card.Content>
      </Card>

      <Portal>
        <Modal
          visible={!!selectedSession}
          onDismiss={() => setSelectedSession(null)}
          contentContainerStyle={{
            ...commonStyles.modalContainer
          }}
        >
          {selectedSession && (
            <View>
              {/* Header */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={commonStyles.title}>
                    {selectedSession.title}
                  </Text>
                  <Text style={commonStyles.subtitle}>
                    {selectedSession.duration} •{" "}
                    {selectedSession.location || "Anywhere"}
                  </Text>
                </View>
                <IconButton
                  icon="close"
                  onPress={() => setSelectedSession(null)}
                />
              </View>

              <Divider style={{ marginVertical: 16 }} />

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={[commonStyles.sectionSubtitle, { marginBottom: 16 }]}>
                
                  {selectedSession.description}
                </Text>

                <Text
                  variant="titleMedium"
                  style={{ fontWeight: "bold", marginBottom: 12 }}
                >
                  Exercises
                </Text>

                {selectedSession.exercises.map((ex, i) => (
                  <View key={ex.name} style={{ marginBottom: 16 }}>
                    <Text style={{fontWeight: "bold"}}>
                      {i + 1}. {ex.name}
                    </Text>
                    <Text>{ex.description}</Text>
                  </View>
                ))}

                <Button
                  mode="contained"
                  onPress={() => setSelectedSession(null)}
                  style={{ marginTop: 8, borderRadius: 8 }}
                >
                  Got it
                </Button>
              </ScrollView>
            </View>
          )}
        </Modal>
      </Portal>
    </>
  );
}
