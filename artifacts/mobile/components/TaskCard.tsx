import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  AppStateStatus,
  Easing,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { SuspiciousModal } from "@/components/SuspiciousModal";
import { VerificationModal } from "@/components/VerificationModal";
import { useApp } from "@/context/AppContext";
import { Task } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

interface TaskCardProps {
  task: Task;
}

// Min time on TikTok before returning (ms)
const MIN_TIME_MS: Record<string, number> = {
  follow: 8000,
  like: 4000,
  repost: 5000,
};

type CardPhase =
  | "idle"
  | "awaiting_return"   // user is on TikTok, waiting for them to come back
  | "verifying"         // VerificationModal open
  | "suspicious"        // SuspiciousModal open
  | "done";

function getInitials(displayName: string): string {
  return displayName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

const PLATFORM_COLORS: Record<string, { bg: string; label: string }> = {
  tiktok: { bg: "#010101", label: "TikTok" },
  instagram: { bg: "#C13584", label: "Instagram" },
};

const ACTION_LABELS: Record<string, string> = {
  follow: "Follow & Earn +8 Coins",
  like: "Like & Earn +2 Coins",
  repost: "Repost & Earn +3 Coins",
};

const ACTION_ICONS: Record<string, string> = {
  follow: "user-plus",
  like: "heart",
  repost: "repeat",
};

export function TaskCard({ task }: TaskCardProps) {
  const colors = useColors();
  const { isTaskCompleted, markTaskOpened, markTaskCompleted, addCoins, getTaskOpenTime } =
    useApp();

  const [phase, setPhase] = useState<CardPhase>("idle");
  const [abuseCount, setAbuseCount] = useState(0);

  // Animations
  const cardScale = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const waitingPulse = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const doneOpacity = useRef(new Animated.Value(0)).current;

  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const appStateSub = useRef<ReturnType<typeof AppState.addEventListener> | null>(null);
  const openedAtRef = useRef<number | null>(null);

  const completed = isTaskCompleted(task.id);

  // Pulsing glow when awaiting return
  const startWaitingPulse = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, { toValue: 0.7, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(glowOpacity, { toValue: 0.2, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(waitingPulse, { toValue: 1.04, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(waitingPulse, { toValue: 1, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ])
    ).start();
  }, [glowOpacity, waitingPulse]);

  const stopWaitingPulse = useCallback(() => {
    glowOpacity.stopAnimation();
    waitingPulse.stopAnimation();
    Animated.timing(glowOpacity, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  }, [glowOpacity, waitingPulse]);

  const removeAppStateListener = useCallback(() => {
    appStateSub.current?.remove();
    appStateSub.current = null;
  }, []);

  const subscribeAppState = useCallback(() => {
    removeAppStateListener();
    appStateRef.current = AppState.currentState;

    appStateSub.current = AppState.addEventListener("change", (nextState) => {
      const prev = appStateRef.current;
      appStateRef.current = nextState;

      // User returned to foreground from background/inactive
      if (
        nextState === "active" &&
        (prev === "background" || prev === "inactive")
      ) {
        removeAppStateListener();
        stopWaitingPulse();

        const openedAt = openedAtRef.current;
        const elapsed = openedAt ? Date.now() - openedAt : 0;
        const minTime = MIN_TIME_MS[task.type] ?? 5000;

        if (elapsed < minTime) {
          // Too fast — suspicious
          setAbuseCount((c) => c + 1);
          setPhase("suspicious");
        } else {
          // Good — start verification
          setPhase("verifying");
        }
      }
    });
  }, [removeAppStateListener, stopWaitingPulse, task.type]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      removeAppStateListener();
      stopWaitingPulse();
    };
  }, []);

  const handlePressButton = useCallback(async () => {
    if (completed || phase !== "idle") return;

    // Haptics
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Animate button press
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.94, duration: 80, useNativeDriver: true }),
      Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true, friction: 6 }),
    ]).start();

    // Record open time and mark in context
    openedAtRef.current = Date.now();
    markTaskOpened(task.id);
    setPhase("awaiting_return");
    startWaitingPulse();

    // Subscribe to AppState BEFORE opening URL
    subscribeAppState();

    // Open TikTok URL
    try {
      await Linking.openURL(task.url);
    } catch {
      // Fallback: if URL fails, open TikTok homepage
      await Linking.openURL("https://www.tiktok.com");
    }
  }, [completed, phase, task, markTaskOpened, startWaitingPulse, subscribeAppState, buttonScale]);

  const handleVerifySuccess = useCallback(() => {
    setPhase("done");
    markTaskCompleted(task.id);
    addCoins(task.reward);
    Animated.timing(doneOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [task, markTaskCompleted, addCoins, doneOpacity]);

  const handleVerifyFail = useCallback(() => {
    // VerificationModal failed — treat as suspicious
    setAbuseCount((c) => c + 1);
    setPhase("suspicious");
  }, []);

  const handleSuspiciousDismiss = useCallback(() => {
    setPhase("idle");
    openedAtRef.current = null;
  }, []);

  const handleSuspiciousTryAgain = useCallback(() => {
    setPhase("idle");
    openedAtRef.current = null;
  }, []);

  // ─── Completed / Done state ─────────────────────────────────────────────────
  if (completed || phase === "done") {
    return (
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius + 2,
            borderColor: colors.success + "40",
            opacity: doneOpacity.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }),
          },
        ]}
      >
        <View style={styles.row}>
          <View style={[styles.avatarCircle, { backgroundColor: task.thumbnailColor + "22", borderColor: task.thumbnailColor + "44" }]}>
            <Text style={[styles.avatarInitials, { color: task.thumbnailColor }]}>
              {getInitials(task.displayName)}
            </Text>
          </View>
          <View style={styles.info}>
            <Text style={[styles.username, { color: colors.text }]}>{task.username}</Text>
            <Text style={[styles.displayName, { color: colors.mutedForeground }]}>{task.displayName}</Text>
          </View>
          <View style={[styles.doneChip, { backgroundColor: colors.success + "18", borderColor: colors.success + "44" }]}>
            <Feather name="check-circle" size={13} color={colors.success} />
            <Text style={[styles.doneText, { color: colors.success }]}>+{task.reward} coins</Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  // ─── Active card ─────────────────────────────────────────────────────────────
  const platformMeta = PLATFORM_COLORS[task.platform] ?? PLATFORM_COLORS.tiktok;
  const actionIcon = ACTION_ICONS[task.type] as any;
  const actionLabel = ACTION_LABELS[task.type];
  const isAwaiting = phase === "awaiting_return";

  return (
    <>
      {/* Glow layer */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.glowLayer,
          {
            borderRadius: colors.radius + 6,
            opacity: glowOpacity,
          },
        ]}
      />

      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius + 2,
            borderColor: isAwaiting ? colors.gold + "55" : colors.border,
            transform: [{ scale: isAwaiting ? waitingPulse : cardScale }],
            shadowColor: isAwaiting ? colors.gold : "#000",
            shadowOpacity: isAwaiting ? 0.18 : 0.08,
          },
        ]}
      >
        {/* Subtle gold top edge when awaiting */}
        {isAwaiting && (
          <LinearGradient
            colors={["rgba(201,168,76,0.25)", "transparent"]}
            style={styles.awaitingTopGlow}
          />
        )}

        {/* ── Top row: Avatar + Info + Reward badge ── */}
        <View style={styles.row}>
          {/* Avatar */}
          <View style={styles.avatarWrapper}>
            <LinearGradient
              colors={[task.thumbnailColor + "33", task.thumbnailColor + "11"]}
              style={[styles.avatarCircle, { borderColor: task.thumbnailColor + "55" }]}
            >
              <Text style={[styles.avatarInitials, { color: task.thumbnailColor }]}>
                {getInitials(task.displayName)}
              </Text>
            </LinearGradient>
            {/* Platform dot */}
            <View style={[styles.platformDot, { backgroundColor: platformMeta.bg }]}>
              <Text style={styles.platformDotText}>
                {task.platform === "tiktok" ? "TT" : "IG"}
              </Text>
            </View>
          </View>

          {/* Info */}
          <View style={styles.info}>
            <View style={styles.usernameRow}>
              <Text style={[styles.username, { color: colors.text }]} numberOfLines={1}>
                {task.username}
              </Text>
              {isAwaiting && (
                <View style={[styles.liveDot, { backgroundColor: colors.gold }]} />
              )}
            </View>
            <Text style={[styles.displayName, { color: colors.mutedForeground }]} numberOfLines={1}>
              {task.displayName}
            </Text>
            {task.followers && (
              <View style={styles.followersRow}>
                <Feather name="users" size={10} color={colors.mutedForeground} />
                <Text style={[styles.followers, { color: colors.mutedForeground }]}>
                  {task.followers}
                </Text>
              </View>
            )}
          </View>

          {/* Reward badge */}
          <LinearGradient
            colors={["#C9A84C", "#F5C518"]}
            style={styles.rewardBadge}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.rewardText}>+{task.reward}</Text>
            <Text style={styles.rewardSub}>coins</Text>
          </LinearGradient>
        </View>

        {/* ── Divider ── */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* ── Action area ── */}
        {isAwaiting ? (
          <View style={[styles.awaitingRow, { borderColor: colors.gold + "30", backgroundColor: colors.gold + "08" }]}>
            <View style={[styles.awaitingDot, { backgroundColor: colors.gold }]} />
            <Text style={[styles.awaitingText, { color: colors.gold }]}>
              Complete your task on {platformMeta.label}…
            </Text>
          </View>
        ) : (
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              onPress={handlePressButton}
              activeOpacity={0.82}
              style={styles.actionBtn}
            >
              <LinearGradient
                colors={["#C9A84C", "#E8B84B", "#F5C518"]}
                style={styles.actionGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.actionIconCircle}>
                  <Feather name={actionIcon} size={15} color="#090909" />
                </View>
                <Text style={styles.actionLabel}>{actionLabel}</Text>
                <Feather name="arrow-right" size={14} color="#090909" style={{ opacity: 0.7 }} />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.View>

      {/* ── Modals (self-contained) ── */}
      <VerificationModal
        visible={phase === "verifying"}
        taskType={task.type}
        reward={task.reward}
        onSuccess={handleVerifySuccess}
        onFail={handleVerifyFail}
      />

      <SuspiciousModal
        visible={phase === "suspicious"}
        abuseCount={abuseCount}
        onDismiss={handleSuspiciousDismiss}
        onTryAgain={handleSuspiciousTryAgain}
      />
    </>
  );
}

const styles = StyleSheet.create({
  glowLayer: {
    position: "absolute",
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderWidth: 1.5,
    borderColor: "rgba(201,168,76,0.5)",
    zIndex: -1,
  },
  card: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6,
    overflow: "hidden",
  },
  awaitingTopGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 56,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  platformDot: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#090909",
  },
  platformDotText: {
    fontSize: 6,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 0.3,
  },
  info: {
    flex: 1,
    gap: 2,
    overflow: "hidden",
  },
  usernameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  username: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  displayName: {
    fontSize: 12,
    fontWeight: "500",
  },
  followersRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 1,
  },
  followers: {
    fontSize: 11,
    fontWeight: "400",
  },
  rewardBadge: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    alignItems: "center",
    minWidth: 46,
  },
  rewardText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#090909",
    letterSpacing: 0.3,
  },
  rewardSub: {
    fontSize: 8,
    fontWeight: "700",
    color: "#090909",
    opacity: 0.7,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
    marginHorizontal: -14,
  },
  actionBtn: {
    borderRadius: 12,
    overflow: "hidden",
  },
  actionGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 10,
  },
  actionIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(9,9,9,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "800",
    color: "#090909",
    letterSpacing: 0.2,
  },
  awaitingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  awaitingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  awaitingText: {
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  doneChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  doneText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
