import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/src/theme";

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.secondary,
        tabBarInactiveTintColor: "rgba(233,226,203,0.55)",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: [
          styles.bar,
          { height: 60 + insets.bottom, paddingBottom: insets.bottom + 6 },
        ],
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            index: "home",
            packages: "cube",
            bookings: "calendar",
            wallet: "wallet",
            profile: "person-circle",
          };
          return <Ionicons name={map[route.name] ?? "ellipse"} color={color} size={size} />;
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="packages" options={{ title: "Paket" }} />
      <Tabs.Screen name="bookings" options={{ title: "Booking" }} />
      <Tabs.Screen name="wallet" options={{ title: "Wallet" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.primary,
    borderTopColor: colors.secondary,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
    ...(Platform.OS === "web" ? {} : {}),
  },
});
