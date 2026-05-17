import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { Task } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

interface TaskCardProps {
  task: Task;
  onSuspicious: () => void;
}

const MIN_TIME_MS: Record<string, number> = {
  follow: 5000,
  like: 3000,
  repost: 4000,
};

export function TaskCard({ task, onSuspicious }: TaskCardProps) {
  const colors = useColors();
  const { t } = useLanguage();
  const { isTaskCompleted, markTaskOpened, markTaskCompleted, addCoins, getTaskOpenTime } = useApp();
  const [phase, setPhase] = useState<"idle" | "opened" | "verifying" | "done">("idle");

  const completed = isTaskCompleted(task.id);

  const handleOpen = async () => {
    if (completed || phase !== "idle") return;
    markTaskOpened(task.id);
    setPhase("opened");
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await Linking.openURL(task.url);
  };

  const handleVerify = async () => {
    if (phase !== "opened") return;
    setPhase("verifying");
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const openTime = getTaskOpenTime(task.id);
    const elapsed = openTime ? Date.now() - openTime : 0;
    const minTime = MIN_TIME_MS[task.type];

    // Simulate realistic verification delay
    const verifyDelay = 2000 + Math.random() * 2000;
    await new Promise((r) => setTimeout(r, verifyDelay));

    if (elapsed < minTime) {
      setPhase("opened");
      onSuspicious();
      return;
    }

    markTaskCompleted(task.id);
    addCoins(task.reward);
    setPhase("done");
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const typeIcon = task.type === "follow" ? "user-plus" : task.type === "like" ? "heart" : "repeat";
  const platformColor = task.platform === "tiktok" ? "#000000" : "#E1306C";

  const rewardColor: [string, string] = ["#C9A84C", "#F5C518"];

  if (completed || phase === "done") {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            borderColor: colors.success + "44",
          },
        ]}
      >
        <View style={styles.row}>
          <View style={[styles.avatar, { backgroundColor: task.thumbnailColor + "33" }]}>
            <Feather name={typeIcon as any} size={18} color={task.thumbnailColor} />
          </View>
          <View style={styles.info}>
            <Text style={[styles.username, { color: colors.text }]}>{task.username}</Text>
            <Text style={[styles.displayName, { color: colors.mutedForeground }]}>{task.displayName}</Text>
          </View>
          <View style={styles.doneChip}>
            <Feather name="check-circle" size={16} color={colors.success} />
            <Text style={[styles.doneText, { color: colors.success }]}>+{task.reward}</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={[styles.avatar, { backgroundColor: task.thumbnailColor + "22" }]}>
          <Feather name={typeIcon as any} size={20} color={task.thumbnailColor} />
        </View>
        <View style={styles.info}>
          <View style={styles.usernameRow}>
            <Text style={[styles.username, { color: colors.text }]}>{task.username}</Text>
            <View style={[styles.platformBadge, { backgroundColor: platformColor }]}>
              <Text style={styles.platformText}>
                {task.platform === "tiktok" ? "TT" : "IG"}
              </Text>
            </View>
          </View>
          <Text style={[styles.displayName, { color: colors.mutedForeground }]}>{task.displayName}</Text>
          {task.followers && (
            <Text style={[styles.followers, { color: colors.mutedForeground }]}>
              {task.followers} followers
            </Text>
          )}
        </View>
        <LinearGradient
          colors={rewardColor}
          style={styles.rewardBadge}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.rewardText}>+{task.reward}</Text>
        </LinearGradient>
      </View>

      <View style={styles.actions}>
        {phase === "idle" ? (
          <TouchableOpacity
            style={[styles.openBtn, { borderColor: colors.gold + "66" }]}
            onPress={handleOpen}
            activeOpacity={0.75}
          >
            <Feather name="external-link" size={14} color={colors.gold} />
            <Text style={[styles.openBtnText, { color: colors.gold }]}>{t("openAndEarn")}</Text>
          </TouchableOpacity>
        ) : phase === "opened" ? (
          <TouchableOpacity
            style={styles.verifyBtn}
            onPress={handleVerify}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#C9A84C", "#F5C518"]}
              style={styles.verifyGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Feather name="check" size={14} color="#090909" />
              <Text style={styles.verifyBtnText}>{t("verifyTask")}</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.verifyingRow}>
            <ActivityIndicator size="small" color={colors.gold} />
            <Text style={[styles.verifyingText, { color: colors.mutedForeground }]}>
              {t("verifying")}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  usernameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  username: {
    fontSize: 14,
    fontWeight: "700",
  },
  platformBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  platformText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  displayName: {
    fontSize: 12,
    fontWeight: "500",
  },
  followers: {
    fontSize: 11,
    fontWeight: "400",
    marginTop: 1,
  },
  rewardBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  rewardText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#090909",
  },
  actions: {
    marginTop: 12,
  },
  openBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  openBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  verifyBtn: {
    borderRadius: 10,
    overflow: "hidden",
  },
  verifyGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
  },
  verifyBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#090909",
  },
  verifyingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
  },
  verifyingText: {
    fontSize: 13,
    fontWeight: "500",
  },
  doneChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  doneText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
