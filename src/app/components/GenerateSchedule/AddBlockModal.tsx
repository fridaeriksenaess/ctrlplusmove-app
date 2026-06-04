import { commonStyles } from '@/app/theme/commonStyles';
import { formatTimeInput } from '@/app/utils/formatters';
import * as React from 'react';
import { Alert, Keyboard, Platform, View } from 'react-native';
import { Button, Modal, Portal, Text, TextInput } from 'react-native-paper';

export type ManualSession = {
  title: string;
  startTime: string;
  endTime: string;
  day: string;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  day: string;
  onSave: (session: ManualSession) => void;
};

export default function AddBlockModal({ visible, onClose, day, onSave }: Props) {
  const [sessionTitle, setSessionTitle] = React.useState('');
  const [startTime, setStartTime] = React.useState('');
  const [endTime, setEndTime] = React.useState('');

  const startInputRef = React.useRef<any>(null);
  const endInputRef = React.useRef<any>(null);
  const closeTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeListenerRef = React.useRef<{ remove: () => void } | null>(null);

  const cleanupCloseHandlers = React.useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    if (closeListenerRef.current) {
      closeListenerRef.current.remove();
      closeListenerRef.current = null;
    }
  }, []);

  const handleClose = React.useCallback(() => {
    cleanupCloseHandlers();
    startInputRef.current?.blur?.();
    endInputRef.current?.blur?.();
    Keyboard.dismiss();

    const closeModal = () => {
      cleanupCloseHandlers();
      onClose();
    };

    if (Platform.OS !== 'ios') {
      closeModal();
      return;
    }

    closeListenerRef.current = Keyboard.addListener('keyboardDidHide', closeModal);
    closeTimeoutRef.current = setTimeout(closeModal, 180);
  }, [cleanupCloseHandlers, onClose]);

  React.useEffect(() => {
    if (!visible) {
      cleanupCloseHandlers();
      return;
    }

    return cleanupCloseHandlers;
  }, [cleanupCloseHandlers, visible]);

  const handleSave = () => {
    const trimmedTitle = sessionTitle.trim();

    if (!startTime || !endTime || !trimmedTitle) {
      Alert.alert('Missing fields', 'Please fill in start time, end time, and session name.');
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
      Alert.alert('Invalid time', 'Please enter times in HH:MM format.');
      return;
    }
    onSave({ title: trimmedTitle, startTime, endTime, day });
    setSessionTitle('');
    setStartTime('');
    setEndTime('');
    handleClose();
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleClose}
        contentContainerStyle={commonStyles.addBlockModalContainer}
      >
        <Text style={commonStyles.addBlockModalTitle}>
          Add session — {day}
        </Text>

        <View style={commonStyles.addBlockTimeRow}>
          <View style={commonStyles.addBlockTimeColumn}>
            <Text style={commonStyles.addBlockLabel}>Start time:</Text>
            <TextInput
              ref={startInputRef}
              mode="outlined"
              value={startTime}
              onChangeText={(t) => setStartTime(formatTimeInput(t))}
              placeholder="e.g. 08:00"
              keyboardType="number-pad"
              maxLength={5}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              autoCorrect={false}
              autoComplete="off"
              textContentType="none"
              autoCapitalize="none"
              spellCheck={false}
              right={<TextInput.Icon icon="clock-outline" size={20} />}
              outlineColor="#A5C8E4"
              activeOutlineColor="#6DA9D2"
              outlineStyle={commonStyles.addBlockInputOutline}
              style={commonStyles.addBlockInput}
              contentStyle={commonStyles.addBlockInputContent}
            />
          </View>
          <View style={commonStyles.addBlockTimeColumn}>
            <Text style={commonStyles.addBlockLabel}>End time:</Text>
            <TextInput
              ref={endInputRef}
              mode="outlined"
              value={endTime}
              onChangeText={(t) => setEndTime(formatTimeInput(t))}
              placeholder="e.g. 10:00"
              keyboardType="number-pad"
              maxLength={5}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              autoCorrect={false}
              autoComplete="off"
              textContentType="none"
              autoCapitalize="none"
              spellCheck={false}
              right={<TextInput.Icon icon="clock-outline" size={20} />}
              outlineColor="#A5C8E4"
              activeOutlineColor="#6DA9D2"
              outlineStyle={commonStyles.addBlockInputOutline}
              style={commonStyles.addBlockInput}
              contentStyle={commonStyles.addBlockInputContent}
            />
          </View>
        </View>

        <View style={commonStyles.addBlockWorkTypeSection}>
          <Text style={commonStyles.addBlockLabel}>Session name:</Text>
          <TextInput
            mode="outlined"
            value={sessionTitle}
            onChangeText={setSessionTitle}
            placeholder="e.g. Thesis writing"
            returnKeyType="done"
            autoCorrect={false}
            autoComplete="off"
            textContentType="none"
            outlineColor="#A5C8E4"
            activeOutlineColor="#6DA9D2"
            outlineStyle={commonStyles.addBlockInputOutline}
            style={commonStyles.addBlockInput}
            contentStyle={commonStyles.addBlockInputContent}
          />
        </View>

        <Button
          mode="contained"
          onPress={handleSave}
          buttonColor="#6DA9D2"
          textColor="#fff"
          style={commonStyles.addBlockSaveButton}
          labelStyle={commonStyles.addBlockSaveButtonLabel}
        >
          Save
        </Button>
      </Modal>
    </Portal>
  );
}
