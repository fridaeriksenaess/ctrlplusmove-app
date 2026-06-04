import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import { onAuthStateChanged, User } from "firebase/auth";
import { useEffect, useState } from "react";
import { PaperProvider } from "react-native-paper";
import { auth } from "../../firebase";
import {
  configureNotifications,
  registerForBreakNotifications,
} from "./services/notificationService";
import { paperTheme } from "./theme/paperTheme";

const queryClient = new QueryClient();

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    configureNotifications();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === "auth";

    if (user) {
      registerForBreakNotifications().catch((error) => {
        console.error("Failed to register for notifications:", error);
      });
    }

    if (!user && !inAuthGroup) {
      router.replace("/auth/login");
    }

    if (user && inAuthGroup) {
      router.replace("/(app)/home");
    }
  }, [user, loading, router, segments]);

  if (loading) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={paperTheme}>
        <Stack screenOptions={{ headerShown: false }} />
      </PaperProvider>
    </QueryClientProvider>
  );
}
