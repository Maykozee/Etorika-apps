import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text } from "react-native";

import { VIP_TIERS } from "@/data/taskData";

interface VIPBadgeProps {
  tier?: "free" | "plus" | "pro" | "premium";
  size?: "sm" | "md";
}

export function VIPBadge({ tier = "free", size = "sm" }: VIPBadgeProps) {
  const tierData = VIP_TIERS.find((t) => t.id === tier) ?? VIP_TIERS[0];
  const isSmall = size === "sm";

  return (
    <LinearGradient
      colors={tierData.gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[
        styles.badge,
        {
          paddingHorizontal: isSmall ? 8 : 12,
          paddingVertical: isSmall ? 3 : 5,
          borderRadius: isSmall ? 6 : 8,
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: isSmall ? 9 : 11 }]}>{tierData.name}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
  },
  text: {
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 1,
  },
});
