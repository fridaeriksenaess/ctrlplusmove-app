import { router } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useState } from "react";
import { Alert, View } from "react-native";
import "react-native-get-random-values";
import { Button, Text, TextInput } from "react-native-paper";
import { v4 as uuidv4 } from "uuid";
import { auth, db } from "../../../firebase";
import SnackBarErrorMessage from "../components/Snackbar";
import { isUsernameAvailable } from "../services/userService";
import colors from "../theme/colors";
import { commonStyles } from "../theme/commonStyles";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");

  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const handleSignUp = async () => {
    const usernameClean = username.trim().toLowerCase();

    if (usernameClean.length < 3 || usernameClean.length > 15) {
      Alert.alert("Error", "Username must be between 3 and 15 characters long");
      return;
    }

    const alphaNumericRegex = /^[a-zA-Z0-9]+$/;
    if (!alphaNumericRegex.test(usernameClean)) {
      Alert.alert(
        "Error",
        "Username can only contain letters and numbers (no spaces or special characters)",
      );
      return;
    }

    const usernameTaken = await isUsernameAvailable(usernameClean);

    if (!usernameTaken) {
      Alert.alert("Error", "Username is already taken");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      const user = userCredential.user;
      const newUuid = uuidv4();

      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        username: username,
        streak: 0,
        createdAt: new Date(),
        uuid: newUuid,
      });
      setSnackbarMessage("Account created successfully!");
      setSnackbarVisible(true);
    } catch (error: any) {
      setSnackbarMessage(error.message);
      setSnackbarVisible(true);
    }
  };

  return (
    <View style={commonStyles.textFieldContainer}>
      <View style={commonStyles.headerSection}>
        <Text style={commonStyles.title}> Create Account </Text>
      </View>
      <Text>Username</Text>
      <TextInput
        value={username}
        maxLength={15}
        onChangeText={(text) => {
          const noSpaces = text.replace(/\s/g, "");
          setUsername(noSpaces);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        style={commonStyles.inputGap}
        mode="outlined"
        activeOutlineColor={colors.primary}
      />
      <Text>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={commonStyles.inputGap}
        mode="outlined"
        activeOutlineColor={colors.primary}
      />

      <Text>Password</Text>
      <TextInput
        value={password}
        mode="outlined"
        onChangeText={setPassword}
        secureTextEntry
        style={commonStyles.inputGap}
        onSubmitEditing={handleSignUp}
        activeOutlineColor={colors.primary}
      />

      <Button
        onPress={handleSignUp}
        style={commonStyles.logInSignUpButton}
        mode="contained"
      >
        Sign Up
      </Button>
      <View style={commonStyles.footer}>
        <Text>Already have an account?</Text>
        <Button
          onPress={() => router.push("/auth/login")}
          textColor={colors.primary}
          style={commonStyles.transparentButton}
        >
          Log in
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
