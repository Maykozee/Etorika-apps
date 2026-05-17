import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { DAILY_REWARDS } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

export function DailyRewardCard() {
  const colors = useColors();
  const { t } = useLanguage();
  const { dailyRewardDay, canClaimDailyReward, claimDailyReward } = useApp();
  const [justClaimed, setJustClaimed] = useState<number | null>(null);
  const canClaim = canClaimDailyReward();

  const handleClaim = async () => {
    const reward = claimDailyReward();
    if (reward !== null) {
      setJustClaimed(reward);
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setTimeout(() => setJustClaimed(null), 2500);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: "rgba(201,168,76,0.25)",
        },
      ]}
    >
      <LinearGradient
        colors={["rgba(201,168,76,0.08)", "transparent"]}
        style={styles.gradient}
      />
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Feather name="gift" size={16} color={colors.gold} />
          <Text style={[styles.title, { color: colors.text }]}>{t("dailyReward")}</Text>
        </View>
        {canClaim ? (
          <TouchableOpacity onPress={handleClaim} activeOpacity={0.8}>
            <LinearGradient
              colors={["#C9A84C", "#F5C518"]}
              style={styles.claimBtn}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.claimText}>
                {justClaimed !== null ? `+${justClaimed} ${t("coins")}!` : t("claim")}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={[styles.claimedChip, { backgroundColor: colors.muted }]}>
            <Feather name="check" size={12} color={colors.mutedForeground} />
            <Text style={[styles.claimedText, { color: colors.mutedForeground }]}>{t("claimed")}</Text>
          </View>
        )}
      </View>
      <View style={styles.days}>
        {DAILY_REWARDS.map((coins, idx) => {
          const isCurrent = idx === dailyRewardDay;
          const isPast = idx < dailyRewardDay;
          return (
            <View key={idx} style={styles.dayItem}>
              <View
                style={[
                  styles.dayCircle,
                  {
                    backgroundColor: isPast
                      ? colors.gold + "22"
                      : isCurrent
                      ? colors.gold
                      : colors.muted,
                    borderColor: isCurrent ? colors.gold : "transparent",
                    borderWidth: isCurrent ? 1.5 : 0,
                  },
                ]}
              >
                {isPast ? (
                  <Feather name="check" size={12} color={colors.gold} />
                ) : (
                  <Text
                    style={[
                      styles.dayCoins,
                      { color: isCurrent ? "#090909" : colors.mutedForeground },
                    ]}
                  >
                    {coins}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.dayLabel,
                  { color: isCurrent ? colors.gold : colors.mutedForeground },
                ]}
              >
                {t("day")} {idx + 1}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
  },
  claimBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
  },
  claimText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#090909",
  },
  claimedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  claimedText: {
    fontSize: 12,
    fontWeight: "600",
  },
  days: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayItem: {
    alignItems: "center",
    gap: 4,
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCoins: {
    fontSize: 11,
    fontWeight: "700",
  },
  dayLabel: {
    fontSize: 9,
    fontWeight: "600",
  },
});
