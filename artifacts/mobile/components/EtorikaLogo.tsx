import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface EtorikaLogoProps {
  size?: number;
  showName?: boolean;
  glowIntensity?: "low" | "medium" | "high";
}

export function EtorikaLogo({
  size = 60,
  showName = false,
  glowIntensity = "medium",
}: EtorikaLogoProps) {
  const fontSize = size * 0.44;
  const borderRadius = size / 2;
  const glowSize = size + 20;

  const glowShadowRadius =
    glowIntensity === "high" ? 28 : glowIntensity === "medium" ? 18 : 10;
  const glowShadowOpacity =
    glowIntensity === "high" ? 0.7 : glowIntensity === "medium" ? 0.5 : 0.3;

  return (
    <View style={styles.wrapper}>
      {/* Outer glow ring */}
      <View
        style={[
          styles.outerGlow,
          {
            width: glowSize + 8,
            height: glowSize + 8,
            borderRadius: (glowSize + 8) / 2,
            shadowRadius: glowShadowRadius,
            shadowOpacity: glowShadowOpacity,
          },
        ]}
      >
        {/* Inner glow ring */}
        <View
          style={[
            styles.innerGlow,
            {
              width: glowSize,
              height: glowSize,
              borderRadius: glowSize / 2,
            },
          ]}
        >
          {/* Dark circle base */}
          <LinearGradient
            colors={["#1A1A1A", "#090909"]}
            style={[
              styles.circle,
              { width: size, height: size, borderRadius },
            ]}
          >
            {/* Gold "E" letter */}
            <Text
              style={[
                styles.letter,
                { fontSize, lineHeight: size, color: "#C9A84C" },
              ]}
            >
              E
            </Text>
          </LinearGradient>
        </View>
      </View>

      {showName && (
        <Text style={styles.appName}>ETORIKA</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    gap: 12,
  },
  outerGlow: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 0 },
    elevation: 24,
  },
  innerGlow: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.25)",
    backgroundColor: "transparent",
  },
  circle: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(201,168,76,0.5)",
  },
  letter: {
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 1,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  appName: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 7,
    color: "#C9A84C",
  },
});
