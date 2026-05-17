import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";

import { EtorikaLogo } from "@/components/EtorikaLogo";
import { useApp } from "@/context/AppContext";

export default function SplashRoute() {
  const { isAuthenticated, loaded } = useApp();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    SplashScreen.hideAsync();

    Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 400,
        delay: 100,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      if (!loaded) return;
      if (isAuthenticated) {
        router.replace("/(tabs)");
      } else {
        router.replace("/(auth)/signin");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [loaded]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity, transform: [{ scale }] }]}>
        <EtorikaLogo size={90} />
        <Animated.View style={{ opacity: subtitleOpacity, alignItems: "center", gap: 8 }}>
          <Text style={styles.appName}>ETORIKA</Text>
          <View style={styles.platformRow}>
            <Feather name="trending-up" size={14} color="#C9A84C" />
            <Text style={styles.tagline}>TikTok & Instagram Growth</Text>
            <Feather name="trending-up" size={14} color="#C9A84C" />
          </View>
        </Animated.View>
      </Animated.View>
      <Text style={styles.maykozee}>MAYKOZEE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090909",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    gap: 20,
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: 8,
    color: "#C9A84C",
  },
  platformRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    letterSpacing: 1,
  },
  maykozee: {
    position: "absolute",
    bottom: 36,
    fontSize: 8,
    letterSpacing: 4,
    color: "rgba(255,255,255,0.18)",
    fontWeight: "600",
  },
});
