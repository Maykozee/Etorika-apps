import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { EtorikaLogo } from "@/components/EtorikaLogo";
import { useApp } from "@/context/AppContext";

export default function SplashRoute() {
  const { isAuthenticated, loaded } = useApp();

  // Keep always-current refs so the navigation timer reads latest values
  // without needing to be in the effect dependency array
  const isAuthRef = useRef(isAuthenticated);
  const loadedRef = useRef(loaded);
  isAuthRef.current = isAuthenticated;
  loadedRef.current = loaded;

  // Individual section animations
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const wordmarkOpacity = useRef(new Animated.Value(0)).current;
  const wordmarkY = useRef(new Animated.Value(12)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const platformOpacity = useRef(new Animated.Value(0)).current;
  const dotsOpacity = useRef(new Animated.Value(0)).current;

  // Loading dots
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  const loopRef = useRef<Animated.CompositeAnimation | null>(null);
  const navigatedRef = useRef(false);

  const startDotsAnimation = () => {
    const dotAnim = (dot: Animated.Value, delay: number) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(dot, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(dot, {
          toValue: 0.3,
          duration: 280,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]);

    loopRef.current = Animated.loop(
      Animated.parallel([
        dotAnim(dot1, 0),
        dotAnim(dot2, 200),
        dotAnim(dot3, 400),
      ])
    );
    loopRef.current.start();
  };

  useEffect(() => {
    // Hide native splash immediately — custom splash takes over
    SplashScreen.hideAsync().catch(() => {});

    // Sequence: logo → wordmark → tagline → platform chips → dots
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 7,
          tension: 80,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(wordmarkOpacity, {
          toValue: 1,
          duration: 380,
          useNativeDriver: true,
        }),
        Animated.spring(wordmarkY, {
          toValue: 0,
          friction: 8,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 340,
          useNativeDriver: true,
        }),
        Animated.timing(platformOpacity, {
          toValue: 1,
          duration: 340,
          delay: 80,
          useNativeDriver: true,
        }),
        Animated.timing(dotsOpacity, {
          toValue: 1,
          duration: 280,
          delay: 160,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      startDotsAnimation();
    });

    const doNavigate = () => {
      if (navigatedRef.current) return;
      navigatedRef.current = true;
      loopRef.current?.stop();
      // Use refs — always reflects the latest loaded/isAuthenticated values
      router.replace(loadedRef.current && isAuthRef.current ? "/(tabs)" : "/(auth)/signin");
    };

    // Navigate after animations finish (~1.8s)
    const animTimer = setTimeout(doNavigate, 1800);
    // Hard cap: navigate regardless after 2.5s even if AsyncStorage never resolves
    const hardCap = setTimeout(doNavigate, 2500);

    return () => {
      clearTimeout(animTimer);
      clearTimeout(hardCap);
      loopRef.current?.stop();
    };
  }, []); // Run exactly once on mount — refs keep values current

  return (
    <View style={styles.container}>
      {/* Glossy background gradient */}
      <LinearGradient
        colors={["#141414", "#090909", "#090909", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      {/* Subtle gold radial at center */}
      <LinearGradient
        colors={["rgba(201,168,76,0.06)", "transparent"]}
        style={[StyleSheet.absoluteFill, styles.radialGlow]}
        start={{ x: 0.5, y: 0.35 }}
        end={{ x: 0.5, y: 0.75 }}
        pointerEvents="none"
      />

      {/* Content */}
      <View style={styles.content}>
        {/* Logo */}
        <Animated.View
          style={[
            styles.logoWrapper,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <EtorikaLogo size={86} glowIntensity="high" />
        </Animated.View>

        {/* ETORIKA wordmark */}
        <Animated.View
          style={[
            styles.wordmarkRow,
            {
              opacity: wordmarkOpacity,
              transform: [{ translateY: wordmarkY }],
            },
          ]}
        >
          <Text style={styles.wordmark}>ETORIKA</Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={[styles.taglineRow, { opacity: taglineOpacity }]}>
          <View style={[styles.taglineLine, { backgroundColor: "rgba(201,168,76,0.3)" }]} />
          <Text style={styles.tagline}>Social Growth Platform</Text>
          <View style={[styles.taglineLine, { backgroundColor: "rgba(201,168,76,0.3)" }]} />
        </Animated.View>

        {/* Platform chips */}
        <Animated.View style={[styles.platformRow, { opacity: platformOpacity }]}>
          <View style={styles.platformChip}>
            <View style={[styles.platformDot, { backgroundColor: "#010101" }]} />
            <Text style={styles.platformChipText}>TikTok</Text>
          </View>
          <View style={[styles.platformSeparator, { backgroundColor: "rgba(201,168,76,0.3)" }]} />
          <View style={styles.platformChip}>
            <Feather name="instagram" size={10} color="#E1306C" />
            <Text style={styles.platformChipText}>Instagram</Text>
          </View>
        </Animated.View>
      </View>

      {/* Loading dots at bottom */}
      <Animated.View style={[styles.dotsContainer, { opacity: dotsOpacity }]}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              { opacity: dot, transform: [{ scale: dot.interpolate({ inputRange: [0.3, 1], outputRange: [0.7, 1.1] }) }] },
            ]}
          />
        ))}
      </Animated.View>

      {/* Watermark */}
      <Text style={styles.watermark}>MAYKOZEE</Text>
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
  radialGlow: {
    top: "20%",
    bottom: "20%",
  },
  content: {
    alignItems: "center",
    gap: 18,
  },
  logoWrapper: {
    marginBottom: 4,
  },
  wordmarkRow: {
    alignItems: "center",
  },
  wordmark: {
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 10,
    color: "#C9A84C",
    textAlign: "center",
  },
  taglineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: -4,
  },
  taglineLine: {
    flex: 1,
    height: 1,
    maxWidth: 36,
    borderRadius: 1,
  },
  tagline: {
    fontSize: 11,
    color: "rgba(255,255,255,0.45)",
    letterSpacing: 2.5,
    fontWeight: "500",
    textTransform: "uppercase",
  },
  platformRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  platformChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  platformDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  platformChipText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  platformSeparator: {
    width: 1,
    height: 14,
    borderRadius: 1,
  },
  dotsContainer: {
    position: "absolute",
    bottom: 90,
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#C9A84C",
  },
  watermark: {
    position: "absolute",
    bottom: 34,
    fontSize: 8,
    letterSpacing: 4,
    color: "rgba(255,255,255,0.12)",
    fontWeight: "600",
  },
});
