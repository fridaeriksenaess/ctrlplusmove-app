import {
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useState } from "react";
import { View } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";
import { auth } from "../../../firebase";
import { commonStyles } from "../theme/commonStyles";
import { router } from "expo-router";
import colors from "../theme/colors";
import SnackBarErrorMessage from "../components/Snackbar";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setSnackbarMessage("Logged in successfully!");
      setSnackbarVisible(true);
    } catch (error: any) {
      setSnackbarMessage(error.message);
      setSnackbarVisible(true);
    }
  };

  return (
    <View style={commonStyles.textFieldContainer}>
        <View style={commonStyles.headerSection}>
            <Text style={commonStyles.title}> Welcome </Text>
            <Text style={commonStyles.subtitle}>Enter your credentials to continue</Text>
        </View>
      <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={commonStyles.inputGap}
        mode="outlined"
        activeOutlineColor={colors.primary}
      />

      <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
        Password
      </Text>
      <TextInput
        value={password}
        mode="outlined"
        onChangeText={setPassword}
        secureTextEntry
        style={commonStyles.inputGap}
        onSubmitEditing={handleLogin}
        activeOutlineColor={colors.primary}
      />

      <Button 
        mode="contained" 
        onPress={handleLogin} 
        style={commonStyles.logInSignUpButton}
      >
        Log In
      </Button>

	      <View style={commonStyles.footer}> 
	        <Text style={{ color: colors.textPrimary }}>
	          {"Don't have an account?"}
	        </Text>
	        <Button 
	          onPress={() => router.push('/auth/signup')}
	          textColor={colors.primary}
          style={commonStyles.transparentButton}
        >
            Sign Up
        </Button>
      </View>
      <SnackBarErrorMessage 
        visible={snackbarVisible} 
        message={snackbarMessage} 
        onDismiss={() => setSnackbarVisible(false)} 
      />
    </View>
  );
}
