import { commonStyles } from '@/app/theme/commonStyles';
import React from 'react';
import { View } from 'react-native';
import SectionTitle from './SectionTitle';
import SelectableTag from './SelectableTag';

interface PreferenceSelectionProps {
  preferences: {
    activities: string[];
    goals: string[];
    frequency: string;
  };
  onToggle: (category: 'activities' | 'goals' | 'frequency', item: string) => void;
}

export default function PreferenceSelection({ preferences, onToggle }: PreferenceSelectionProps) {
  const categories = [
    { id: 'activities' as const, title: "What activities do you prefer?", data: ["Yoga", "Walk", "Stretch", "Social breaks"] },
    { id: 'goals' as const, title: "What is your goal with this app?", data: ["Stress reduction", "Take more breaks", "Increase concentration", "Get better focus", "Staying active", "Increase motivation"] },
    { id: 'frequency' as const, title: "How many active breaks would you like every day?", data: ["1", "2", "3"] }
  ];

  return (
    <View style={commonStyles.preferenceContainer}>
      {categories.map((cat, index) => (
        <View
          key={cat.id}
          style={[
            commonStyles.preferenceCategory,
            index === categories.length - 1 ? commonStyles.preferenceCategoryLast : null,
          ]}
        >
          <SectionTitle>{cat.title}</SectionTitle>
          <View style={commonStyles.tagContainer}>
            {cat.data.map((label) => {
              const isSelected = cat.id === 'frequency'
                ? preferences.frequency === label
                : (preferences[cat.id] as string[]).includes(label);

              return (
                <SelectableTag
                  key={label}
                  label={label}
                  selected={isSelected}
                  onPress={() => onToggle(cat.id, label)}
                />
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
