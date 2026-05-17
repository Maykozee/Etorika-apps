import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DailyRewardCard } from "@/components/DailyRewardCard";
import { EtorikaLogo } from "@/components/EtorikaLogo";
import { GlassCard } from "@/components/GlassCard";
import { VIPBadge } from "@/components/VIPBadge";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

const WELCOME_BONUS = 50;

export default function HomeScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { user, coins } = useApp();
  const insets = useSafeAreaInsets();

  const quickActions = [
    { label: t("tasks"), icon: "check-circle", color: "#C9A84C", route: "/(tabs)/tasks" },
    { label: t("orderFollowers"), icon: "users", color: "#4A90E2", route: "/(tabs)/wallet" },
    { label: t("trends"), icon: "trending-up", color: "#10B981", route: "/(tabs)/trends" },
    { label: t("vipTitle"), icon: "star", color: "#F5C518", route: "/vip" },
  ];

  const recentActivity = [
    { icon: "user-plus", label: "Follow task completed", coins: "+8", color: "#C9A84C" },
    { icon: "heart", label: "Like task completed", coins: "+2", color: "#EF4444" },
    { icon: "repeat", label: "Repost task completed", coins: "+3", color: "#4A90E2" },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
          paddingBottom: 100 + insets.bottom,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <EtorikaLogo size={36} />
          <View>
            <Text style={[styles.welcomeText, { color: colors.mutedForeground }]}>{t("welcome")}</Text>
            <Text style={[styles.userName, { color: colors.text }]}>{user?.name ?? "User"}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push("/vip")}>
          <VIPBadge tier={user?.vipTier ?? "free"} size="md" />
        </TouchableOpacity>
      </View>

      {/* Coin Balance Card */}
      <GlassCard goldBorder style={styles.balanceCard}>
        <LinearGradient
          colors={["rgba(201,168,76,0.08)", "transparent"]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.balanceContent}>
          <View>
            <Text style={[styles.balanceLabel, { color: colors.mutedForeground }]}>{t("coinBalance")}</Text>
            <View style={styles.coinRow}>
              <Feather name="dollar-sign" size={22} color={colors.gold} />
              <Text style={[styles.balanceAmount, { color: colors.text }]}>{coins.toLocaleString()}</Text>
            </View>
            <Text style={[styles.bonusNote, { color: colors.mutedForeground }]}>
              Welcome bonus: {WELCOME_BONUS} coins
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/(tabs)/tasks")}>
            <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.earnBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={styles.earnBtnText}>{t("earnCoins")}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Daily Reward */}
      <DailyRewardCard />

      {/* Quick Actions */}
      <View>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("quickActions")}</Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={[styles.actionItem, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
              onPress={() => router.push(action.route as any)}
              activeOpacity={0.75}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + "18" }]}>
                <Feather name={action.icon as any} size={20} color={action.color} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.text }]}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* VIP Promo Banner */}
      <TouchableOpacity onPress={() => router.push("/vip")} activeOpacity={0.9}>
        <LinearGradient
          colors={["#1a1200", "#2a1f00", "#1a1200"]}
          style={[styles.vipBanner, { borderRadius: colors.radius, borderColor: "rgba(201,168,76,0.4)" }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.vipBannerContent}>
            <Feather name="star" size={20} color="#F5C518" />
            <View style={{ flex: 1 }}>
              <Text style={styles.vipBannerTitle}>{t("vipTitle")}</Text>
              <Text style={styles.vipBannerSub}>Faster growth, viral tools & more</Text>
            </View>
            <Feather name="chevron-right" size={18} color="#C9A84C" />
          </View>
        </LinearGradient>
      </TouchableOpacity>

      {/* Recent Activity */}
      <View>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("recentActivity")}</Text>
        <GlassCard noPadding>
          {recentActivity.map((item, idx) => (
            <View
              key={idx}
              style={[
                styles.activityRow,
                {
                  borderBottomWidth: idx < recentActivity.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={[styles.activityIcon, { backgroundColor: item.color + "18" }]}>
                <Feather name={item.icon as any} size={16} color={item.color} />
              </View>
              <Text style={[styles.activityLabel, { color: colors.text }]}>{item.label}</Text>
              <Text style={[styles.activityCoins, { color: colors.gold }]}>{item.coins}</Text>
            </View>
          ))}
        </GlassCard>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    gap: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  welcomeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  userName: {
    fontSize: 17,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  balanceCard: {
    overflow: "hidden",
  },
  balanceContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 4,
  },
  coinRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
  },
  bonusNote: {
    fontSize: 11,
    marginTop: 4,
  },
  earnBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  earnBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#090909",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  actionItem: {
    width: "47%",
    padding: 14,
    borderWidth: 1,
    gap: 8,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  vipBanner: {
    padding: 16,
    borderWidth: 1,
  },
  vipBannerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  vipBannerTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#F5C518",
    letterSpacing: 0.5,
  },
  vipBannerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    marginTop: 2,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  activityIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  activityLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
  },
  activityCoins: {
    fontSize: 14,
    fontWeight: "700",
  },
});
