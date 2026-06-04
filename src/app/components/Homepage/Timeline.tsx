import React from 'react';
import { View } from 'react-native';
import { Text } from "react-native-paper";
import { commonStyles } from "../../theme/commonStyles";

interface TimelineProps {
    breaks: any[];
    workStart: string;
    workEnd: string;
    currentTimePos: number;
    timeToMinutes: (time: string) => number;
}

export const Timeline = ({ breaks, workStart, workEnd, currentTimePos, timeToMinutes }: TimelineProps) => {
    const VIEW_START = timeToMinutes(workStart);
    const VIEW_END = timeToMinutes(workEnd);
    const TOTAL_DURATION = VIEW_END - VIEW_START;

    return (
        <View>
            <View style={commonStyles.timelineLabelRow}>
                <Text style={commonStyles.timelineLabelTextAlt}>{workStart}</Text>
                <Text style={commonStyles.timelineLabelTextAlt}>12:00</Text>
                <Text style={commonStyles.timelineLabelTextAlt}>{workEnd}</Text>
            </View>

            <View style={commonStyles.timelineTrackOuter}>
                <View style={commonStyles.timelineTrackInner}>
                    {breaks.map((brk, i) => {
                        const start = timeToMinutes(brk.startTime);
                        const end = timeToMinutes(brk.endTime);
                        const left = ((start - VIEW_START) / TOTAL_DURATION) * 100;
                        const width = ((end - start) / TOTAL_DURATION) * 100;

                        return (
                            <View
                                key={i}
                                style={[
                                    commonStyles.timelineBreakBlock,
                                    { left: `${left}%`, width: `${width}%` },
                                ]}
                            />
                        );
                    })}
                </View>

                {currentTimePos >= 0 && currentTimePos <= 100 && (
                    <View style={[commonStyles.timelineNowIndicator, { left: `${currentTimePos}%` }]} />
                )}
            </View>
        </View>
    );
};