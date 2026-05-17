import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EtorikaLogo } from "@/components/EtorikaLogo";
import { VIPBadge } from "@/components/VIPBadge";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { user, coins } = useApp();
  const insets = useSafeAreaInsets();
  const [codeCopied, setCodeCopied] = useState(false);

  const handleCopyCode = async () => {
    if (!user?.referralCode) return;
    await Clipboard.setStringAsync(user.referralCode);
    setCodeCopied(true);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const initials = (user?.name ?? "U").charAt(0).toUpperCase();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + 16, paddingBottom: 100 + insets.bottom },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Card */}
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: "rgba(201,168,76,0.25)", borderRadius: colors.radius + 4 }]}>
        <LinearGradient colors={["rgba(201,168,76,0.1)", "transparent"]} style={StyleSheet.absoluteFill} />
        <View style={styles.avatarRow}>
          <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.avatarGradient}>
            <Text style={styles.avatarText}>{initials}</Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={[styles.profileName, { color: colors.text }]}>{user?.name ?? "User"}</Text>
              <VIPBadge tier={user?.vipTier} size="sm" />
            </View>
            <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>{user?.gmail ?? ""}</Text>
            <Text style={[styles.profileTiktok, { color: colors.gold }]}>{user?.tiktokUsername ?? "@user"}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
          {[
            { label: t("coins"), value: coins.toLocaleString(), icon: "dollar-sign" },
            { label: t("followers"), value: user?.followers?.toLocaleString() ?? "0", icon: "users" },
            { label: t("following"), value: user?.following?.toLocaleString() ?? "0", icon: "user-check" },
          ].map((stat, idx) => (
            <View key={stat.label} style={[styles.statItem, { borderRightWidth: idx < 2 ? 1 : 0, borderRightColor: colors.border }]}>
              <Feather name={stat.icon as any} size={13} color={colors.gold} />
              <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Referral Code */}
      <View style={[styles.referralCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <View style={styles.referralHeader}>
          <Feather name="gift" size={16} color={colors.gold} />
          <Text style={[styles.referralLabel, { color: colors.text }]}>{t("referralCode")}</Text>
        </View>
        <View style={styles.referralRow}>
          <Text style={[styles.referralCode, { color: colors.gold }]}>{user?.referralCode ?? "ETK00000"}</Text>
          <TouchableOpacity
            style={[styles.copyBtn, { backgroundColor: codeCopied ? colors.success + "18" : colors.muted, borderColor: codeCopied ? colors.success + "44" : colors.border }]}
            onPress={handleCopyCode}
            activeOpacity={0.75}
          >
            <Feather name={codeCopied ? "check" : "copy"} size={14} color={codeCopied ? colors.success : colors.mutedForeground} />
            <Text style={[styles.copyText, { color: codeCopied ? colors.success : colors.mutedForeground }]}>
              {codeCopied ? t("copy") : t("copyCode")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* VIP Banner */}
      <TouchableOpacity onPress={() => router.push("/vip")} activeOpacity={0.85}>
        <LinearGradient
          colors={["#1a1200", "#2a1f00"]}
          style={[styles.vipBanner, { borderRadius: colors.radius, borderColor: "rgba(201,168,76,0.4)" }]}
        >
          <Feather name="star" size={18} color="#F5C518" />
          <View style={{ flex: 1 }}>
            <Text style={styles.vipBannerTitle}>{t("upgradeNow")}</Text>
            <Text style={styles.vipBannerSub}>{t("vipTitle")} — unlock premium tools</Text>
          </View>
          <Feather name="chevron-right" size={18} color="#C9A84C" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Menu Items */}
      <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        {[
          { label: t("editProfile"), icon: "edit-2", onPress: () => {} },
          { label: t("settings"), icon: "settings", onPress: () => router.push("/settings") },
          { label: t("vipTitle"), icon: "star", onPress: () => router.push("/vip") },
          { label: t("privacy"), icon: "shield", onPress: () => {} },
        ].map((item, idx, arr) => (
          <TouchableOpacity
            key={item.label}
            style={[
              styles.menuItem,
              { borderBottomWidth: idx < arr.length - 1 ? 1 : 0, borderBottomColor: colors.border },
            ]}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <Feather name={item.icon as any} size={18} color={colors.gold} />
            <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    gap: 14,
  },
  profileCard: {
    borderWidth: 1,
    padding: 18,
    gap: 16,
    overflow: "hidden",
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 26,
    fontWeight: "800",
    color: "#090909",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "800",
  },
  profileEmail: {
    fontSize: 13,
    fontWeight: "400",
    marginBottom: 2,
  },
  profileTiktok: {
    fontSize: 13,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 14,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "500",
  },
  referralCard: {
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  referralHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  referralLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  referralRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  referralCode: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 2,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  copyText: {
    fontSize: 12,
    fontWeight: "600",
  },
  vipBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderWidth: 1,
  },
  vipBannerTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#F5C518",
  },
  vipBannerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.55)",
    marginTop: 2,
  },
  menuCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 14,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
});
