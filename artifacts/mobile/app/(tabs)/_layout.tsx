import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const TAB_LABELS: Record<string, string> = {
  index: "Home",
  tasks: "Tasks",
  wallet: "Wallet",
  trends: "Trends",
  profile: "Profile",
};

const TAB_ICONS: Record<string, string> = {
  index: "home",
  tasks: "check-circle",
  wallet: "credit-card",
  trends: "trending-up",
  profile: "user",
};

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  const TAB_HEIGHT = 62;
  // Raised higher: extra 12px above safe area inset
  const TAB_BOTTOM = isWeb ? 36 : insets.bottom > 0 ? insets.bottom + 12 : 22;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          position: "absolute",
          bottom: TAB_BOTTOM,
          left: 20,
          right: 20,
          height: TAB_HEIGHT,
          borderRadius: 22,
          backgroundColor: isIOS ? "transparent" : colors.tabBar,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: "rgba(201,168,76,0.18)",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.4,
          shadowRadius: 24,
          elevation: 24,
          paddingBottom: 0,
          paddingTop: 0,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={90}
              tint="dark"
              style={[
                StyleSheet.absoluteFill,
                {
                  borderRadius: 22,
                  overflow: "hidden",
                  borderWidth: 1,
                  borderColor: "rgba(201,168,76,0.18)",
                },
              ]}
            />
          ) : (
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: colors.tabBar,
                  borderRadius: 22,
                },
              ]}
            />
          ),
        tabBarItemStyle: {
          height: TAB_HEIGHT,
          paddingVertical: 10,
        },
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.2,
          marginTop: -2,
        },
      }}
    >
      {(["index", "tasks", "wallet", "trends", "profile"] as const).map((name) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: TAB_LABELS[name],
            tabBarIcon: ({ color, focused }) => (
              <View style={focused ? [styles.activeIconWrap, { backgroundColor: colors.gold + "18" }] : styles.iconWrap}>
                <Feather
                  name={TAB_ICONS[name] as any}
                  size={focused ? 20 : 19}
                  color={color}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    borderRadius: 10,
  },
  activeIconWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.3)",
  },
});
