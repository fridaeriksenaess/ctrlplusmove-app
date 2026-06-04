import { MaterialCommunityIcons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import * as React from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { auth } from "../../../firebase";
import { useDuoChallenges } from "../services/challengeService";
import { useFriendsList } from "../services/userService";

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();

  const { data: friendsData } = useFriendsList();
  const { data: duoChallenges = [] } = useDuoChallenges();

  const pendingFriendRequestsCount = React.useMemo(() => {
    const friends = friendsData ?? [];
    return friends.filter((f) => f.status === "incoming").length;
  }, [friendsData]);

  const pendingChallengeRequestsCount = React.useMemo(() => {
    const currentUserId = auth.currentUser?.uid;
    if (!currentUserId) return 0;
    return duoChallenges.filter(
      (c) => c.status === "pending" && c.creatorId !== currentUserId,
    ).length;
  }, [duoChallenges]);

  const handleSchedulePress = async () => {
    const user = auth.currentUser;
    if (!user) {
      router.replace("/auth/login");
      return;
    }

    router.replace("/schedule");
  };

  const routes = [
    { key: "home", title: "Home", icon: "home", path: "/home" },
    { key: "friends", title: "Friends", icon: "account-group", path: "/friends" },
    { key: "schedule", title: "Schedule", icon: "calendar", path: "/schedule" },
    { key: "challenges", title: "Challenges", icon: "trophy", path: "/challenges" },
    { key: "profile", title: "Profile", icon: "account", path: "/profile" },
  ];

  const activeIndex = routes.findIndex((r) => pathname.startsWith(r.path));

  const NotificationBadge = ({ count }: { count: number }) => {
    if (count <= 0) return null;
    const text = count > 99 ? "99+" : String(count);

    return (
      <View
        style={{
          position: "absolute",
          top: -6,
          right: -10,
          minWidth: 18,
          height: 18,
          paddingHorizontal: 5,
          borderRadius: 9,
          backgroundColor: "#E53935",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>
          {text}
        </Text>
      </View>
    );
  };

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: "#ffffff",
        height: Platform.OS === "ios" ? 90 : 70,
        paddingBottom: Platform.OS === "ios" ? 25 : 10,
        paddingHorizontal: 10,
        borderTopWidth: 1,
        borderTopColor: "#f0f0f0",
        ...Platform.select({
          ios: {
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.05,
            shadowRadius: 5,
          },
          android: {
            elevation: 8,
          },
        }),
      }}
    >
      {routes.map((r, i) => {
        const isActive = activeIndex === i;
        const color = isActive ? "#66A7DB" : "#999";
        const badgeCount =
          r.key === "friends"
            ? pendingFriendRequestsCount
            : r.key === "challenges"
              ? pendingChallengeRequestsCount
              : 0;

        return (
          <Pressable
            key={r.key}
            onPress={
              r.key === "schedule"
                ? handleSchedulePress
                : () => router.replace(r.path as any)
            }
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View style={{ position: "relative" }}>
              <MaterialCommunityIcons
                name={(isActive ? r.icon : `${r.icon}-outline`) as any}
                size={26}
                color={color}
              />
              <NotificationBadge count={badgeCount} />
            </View>
            <Text
              style={{
                fontSize: 10,
                color,
                marginTop: 4,
                fontWeight: isActive ? "600" : "400",
              }}
            >
              {r.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default Navbar;
