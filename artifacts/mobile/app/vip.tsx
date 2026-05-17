import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { VIP_TIERS } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

const VIP_BENEFITS = [
  { icon: "zap", key: "fasterGrowth" as const },
  { icon: "hash", key: "viralTools" as const },
  { icon: "edit-3", key: "aiCaptions" as const },
  { icon: "bar-chart-2", key: "analytics" as const },
  { icon: "trending-up", key: "engagementBoost" as const },
  { icon: "star", key: "priorityDelivery" as const },
  { icon: "eye", key: "trendingPredictions" as const },
];

export default function VIPScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { user, updateVip, spendCoins } = useApp();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(user?.vipTier ?? "free");

  const handleUpgrade = () => {
    if (selected === "free") {
      updateVip("free");
      router.back();
      return;
    }
    const tier = VIP_TIERS.find((v) => v.id === selected);
    Alert.alert(
      `Upgrade to ${tier?.name}`,
      `Contact us via Telebirr or CBE to complete your VIP upgrade.\n\nPrice: ${tier?.price} ETB/month`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            updateVip(selected as any);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t("vipTitle")}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* VIP Tiers */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("selectPackage")}</Text>
        <View style={styles.tiersGrid}>
          {VIP_TIERS.map((tier) => {
            const isSelected = selected === tier.id;
            const isCurrent = user?.vipTier === tier.id;
            return (
              <TouchableOpacity
                key={tier.id}
                style={[
                  styles.tierCard,
                  {
                    borderColor: isSelected ? tier.color : colors.border,
                    backgroundColor: colors.card,
                    borderRadius: colors.radius,
                    shadowColor: isSelected ? tier.color : "transparent",
                  },
                ]}
                onPress={() => setSelected(tier.id)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[tier.gradientColors[0] + "15", "transparent"]}
                  style={StyleSheet.absoluteFill}
                />
                <LinearGradient
                  colors={tier.gradientColors}
                  style={[styles.tierBadge, { borderRadius: 8 }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.tierBadgeText}>{tier.name}</Text>
                </LinearGradient>
                {tier.id !== "free" ? (
                  <Text style={[styles.tierPrice, { color: tier.color }]}>
                    {tier.price} ETB{t("perMonth")}
                  </Text>
                ) : (
                  <Text style={[styles.tierPrice, { color: colors.mutedForeground }]}>Free forever</Text>
                )}
                {isCurrent && (
                  <View style={[styles.currentChip, { backgroundColor: colors.success + "18", borderColor: colors.success + "33" }]}>
                    <Feather name="check" size={10} color={colors.success} />
                    <Text style={[styles.currentText, { color: colors.success }]}>{t("currentPlan")}</Text>
                  </View>
                )}
                {isSelected && (
                  <View style={[styles.selectedDot, { backgroundColor: tier.color }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Benefits */}
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("vipBenefits")}</Text>
          <View style={[styles.benefitsCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            {VIP_BENEFITS.map((benefit, idx) => {
              const selectedTierIdx = VIP_TIERS.findIndex((v) => v.id === selected);
              const unlocked = selectedTierIdx > 0 || (selectedTierIdx === 0 && idx < 1);
              return (
                <View
                  key={benefit.key}
                  style={[
                    styles.benefitRow,
                    { borderBottomWidth: idx < VIP_BENEFITS.length - 1 ? 1 : 0, borderBottomColor: colors.border },
                  ]}
                >
                  <View style={[styles.benefitIcon, { backgroundColor: unlocked ? colors.gold + "18" : colors.muted }]}>
                    <Feather name={benefit.icon as any} size={15} color={unlocked ? colors.gold : colors.mutedForeground} />
                  </View>
                  <Text style={[styles.benefitText, { color: unlocked ? colors.text : colors.mutedForeground }]}>
                    {t(benefit.key)}
                  </Text>
                  <Feather
                    name={unlocked ? "check-circle" : "lock"}
                    size={15}
                    color={unlocked ? colors.success : colors.mutedForeground}
                  />
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={[styles.ctaBar, { paddingBottom: insets.bottom + 12, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity style={styles.upgradeBtn} onPress={handleUpgrade} activeOpacity={0.85}>
          <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.upgradeGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Feather name="star" size={16} color="#090909" />
            <Text style={styles.upgradeBtnText}>
              {selected === user?.vipTier ? t("currentPlan") : t("upgradeNow")} — {VIP_TIERS.find((v) => v.id === selected)?.name}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4, width: 36 },
  headerTitle: { fontSize: 17, fontWeight: "700" },
  container: { paddingHorizontal: 18, paddingTop: 20, gap: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  tiersGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tierCard: {
    width: "47%",
    padding: 14,
    borderWidth: 1.5,
    gap: 8,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
    overflow: "hidden",
  },
  tierBadge: { paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start" },
  tierBadgeText: { fontSize: 12, fontWeight: "800", color: "#fff", letterSpacing: 1 },
  tierPrice: { fontSize: 13, fontWeight: "700" },
  currentChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  currentText: { fontSize: 9, fontWeight: "700" },
  selectedDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  benefitsCard: { borderWidth: 1, overflow: "hidden" },
  benefitRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  benefitIcon: { width: 34, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  benefitText: { flex: 1, fontSize: 14, fontWeight: "500" },
  ctaBar: {
    paddingHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  upgradeBtn: { borderRadius: 14, overflow: "hidden" },
  upgradeGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
  },
  upgradeBtnText: { fontSize: 16, fontWeight: "800", color: "#090909" },
});
