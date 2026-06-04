import { commonStyles } from "@/app/theme/commonStyles";
import React from "react";
import { Card, Text } from "react-native-paper";

type TotalActivitiesProps = {
  activityCount?: number;
};

export default function TotalActivities({
  activityCount = 0,
}: TotalActivitiesProps) {
  return (
    <Card style={commonStyles.sectionCard}>
      <Card.Content style={commonStyles.sectionCardContent}>
        <Text style={[commonStyles.bodyText, { textAlign: "center" }]}>
          Total Activities
        </Text>
        <Text style={[commonStyles.commentText, { fontSize: 24 }]}>
          {activityCount}
        </Text>
        <Text style={[commonStyles.subtitle, { textAlign: "center" }]}>
          completed
        </Text>
      </Card.Content>
    </Card>
  );
}
