import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface EtorikaLogoProps {
  size?: number;
  showName?: boolean;
}

export function EtorikaLogo({ size = 60, showName = false }: EtorikaLogoProps) {
  const fontSize = size * 0.45;
  const borderRadius = size / 2;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.glowRing,
          {
            width: size + 16,
            height: size + 16,
            borderRadius: (size + 16) / 2,
          },
        ]}
      >
        <LinearGradient
          colors={["#090909", "#141414"]}
          style={[styles.circle, { width: size, height: size, borderRadius }]}
        >
          <LinearGradient
            colors={["#F5C518", "#C9A84C", "#8B7432"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.letterGradientWrapper}
          >
            <Text
              style={[
                styles.letter,
                {
                  fontSize,
                  lineHeight: fontSize * 1.2,
                },
              ]}
            >
              E
            </Text>
          </LinearGradient>
        </LinearGradient>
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
    gap: 10,
  },
  glowRing: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 20,
  },
  circle: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(201,168,76,0.4)",
  },
  letterGradientWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
    borderRadius: 999,
    backgroundColor: "transparent",
  },
  letter: {
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 2,
    color: "transparent",
    // On native, Text inside LinearGradient shows gradient via mask trick
    // We use a workaround with a gold color instead
    color: "#C9A84C",
  },
  appName: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 6,
    color: "#C9A84C",
  },
});
