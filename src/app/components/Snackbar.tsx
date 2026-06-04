import * as React from 'react';
import { View } from 'react-native';
import { Snackbar } from 'react-native-paper';

interface SnackBarErrorMessageProps {
  visible: boolean;
  message: string;
  onDismiss: () => void;
}

const SnackBarErrorMessage = ({ visible, message, onDismiss }: SnackBarErrorMessageProps) => {
  return (
    <View>
      <Snackbar
        visible={visible}
        onDismiss={onDismiss}
        duration={3000}
        action={{
          label: 'OK',
          onPress: () => onDismiss(),
        }}>
        {message}
      </Snackbar>
    </View>
  );
};



export default SnackBarErrorMessage;