import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { VIP_TIERS } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

const TIER_BENEFITS: Record<string, { icon: string; label: string; minTier: number }[]> = {
  all: [
    { icon: "check-circle", label: "TikTok Tasks", minTier: 0 },
    { icon: "instagram", label: "Instagram Tasks", minTier: 1 },
    { icon: "hash", label: "AI Hashtags", minTier: 1 },
    { icon: "bar-chart-2", label: "Analytics Dashboard", minTier: 2 },
    { icon: "zap", label: "Faster Growth", minTier: 2 },
    { icon: "trending-up", label: "Viral Tools", minTier: 2 },
    { icon: "activity", label: "Engagement Boost", minTier: 3 },
    { icon: "star", label: "Priority Delivery", minTier: 3 },
    { icon: "eye", label: "Trending Predictions", minTier: 3 },
  ],
};

export default function VIPScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { user } = useApp();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(user?.vipTier ?? "free");

  const selectedIdx = VIP_TIERS.findIndex((v) => v.id === selected);
  const selectedTier = VIP_TIERS[selectedIdx];

  const handleContinue = () => {
    if (selected === "free" || selected === user?.vipTier) {
      router.back();
      return;
    }
    router.push({
      pathname: "/payment",
      params: {
        tierId: selected,
        tierName: selectedTier?.name ?? "",
        priceUSD: selectedTier?.priceUSD ?? "",
        priceBIRR: selectedTier?.priceBIRR ?? "",
      },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 14,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.back()}
          activeOpacity={0.75}
        >
          <Feather name="arrow-left" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t("vipTitle")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <LinearGradient
            colors={["rgba(201,168,76,0.14)", "transparent"]}
            style={[StyleSheet.absoluteFill, { borderRadius: 16 }]}
          />
          <LinearGradient
            colors={["#C9A84C", "#F5C518"]}
            style={styles.crownCircle}
          >
            <Feather name="award" size={24} color="#090909" />
          </LinearGradient>
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            {t("upgradeNow")}
          </Text>
          <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
            Unlock Instagram tasks, AI tools, and premium growth features
          </Text>
        </View>

        {/* Tier selection */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          {t("selectPackage")}
        </Text>

        {VIP_TIERS.map((tier, idx) => {
          const isSelected = selected === tier.id;
          const isCurrent = user?.vipTier === tier.id;
          const isPro = tier.id === "pro";
          const isPremium = tier.id === "premium";

          return (
            <TouchableOpacity
              key={tier.id}
              onPress={() => setSelected(tier.id)}
              activeOpacity={0.85}
              style={[
                styles.tierCard,
                {
                  backgroundColor: colors.card,
                  borderColor: isSelected ? tier.color : colors.border,
                  borderWidth: isSelected ? 2 : 1,
                  borderRadius: colors.radius + 2,
                  shadowColor: isSelected ? tier.color : "transparent",
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: isSelected ? 0.4 : 0,
                  shadowRadius: 16,
                  elevation: isSelected ? 10 : 2,
                },
              ]}
            >
              {/* Gradient tint */}
              <LinearGradient
                colors={[tier.gradientColors[0] + "16", "transparent"]}
                style={[StyleSheet.absoluteFill, { borderRadius: colors.radius + 2 }]}
              />

              {/* Badge labels */}
              {isPro && (
                <View style={[styles.popularBadge, { backgroundColor: tier.color + "22", borderColor: tier.color + "55" }]}>
                  <Feather name="trending-up" size={9} color={tier.color} />
                  <Text style={[styles.popularBadgeText, { color: tier.color }]}>{t("mostPopular")}</Text>
                </View>
              )}
              {isPremium && (
                <View style={[styles.popularBadge, { backgroundColor: tier.color + "22", borderColor: tier.color + "55" }]}>
                  <Feather name="star" size={9} color={tier.color} />
                  <Text style={[styles.popularBadgeText, { color: tier.color }]}>{t("bestValue")}</Text>
                </View>
              )}

              <View style={styles.tierCardInner}>
                {/* Left: Name + price */}
                <View style={styles.tierLeft}>
                  <LinearGradient
                    colors={tier.gradientColors}
                    style={styles.tierNameBadge}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.tierNameText}>{tier.name}</Text>
                  </LinearGradient>
                  {tier.id === "free" ? (
                    <Text style={[styles.tierFreeLabel, { color: colors.mutedForeground }]}>
                      Free forever
                    </Text>
                  ) : (
                    <View style={styles.priceRow}>
                      <Text style={[styles.priceUSD, { color: tier.color }]}>
                        {tier.priceUSD}
                      </Text>
                      <Text style={[styles.priceSep, { color: colors.mutedForeground }]}>/</Text>
                      <Text style={[styles.priceBIRR, { color: colors.mutedForeground }]}>
                        {tier.priceBIRR}
                      </Text>
                    </View>
                  )}
                  {tier.id !== "free" && (
                    <Text style={[styles.perMonth, { color: colors.mutedForeground }]}>
                      {t("perMonth")}
                    </Text>
                  )}
                </View>

                {/* Right: Check + current indicator */}
                <View style={styles.tierRight}>
                  {isCurrent && (
                    <View style={[styles.currentChip, { backgroundColor: colors.success + "16", borderColor: colors.success + "35" }]}>
                      <Feather name="check" size={10} color={colors.success} />
                      <Text style={[styles.currentText, { color: colors.success }]}>
                        {t("currentPlan")}
                      </Text>
                    </View>
                  )}
                  <View
                    style={[
                      styles.selectCircle,
                      {
                        borderColor: isSelected ? tier.color : colors.border,
                        backgroundColor: isSelected ? tier.color + "22" : "transparent",
                      },
                    ]}
                  >
                    {isSelected && (
                      <Feather name="check" size={12} color={tier.color} />
                    )}
                  </View>
                </View>
              </View>

              {/* Feature pills */}
              {tier.id !== "free" && (
                <View style={styles.tierFeatures}>
                  {TIER_BENEFITS.all
                    .filter((b) => b.minTier <= idx)
                    .slice(0, 4)
                    .map((b) => (
                      <View
                        key={b.label}
                        style={[styles.featurePill, { backgroundColor: tier.color + "12", borderColor: tier.color + "28" }]}
                      >
                        <Feather name={b.icon as any} size={10} color={tier.color} />
                        <Text style={[styles.featurePillText, { color: tier.color }]}>
                          {b.label}
                        </Text>
                      </View>
                    ))}
                  {TIER_BENEFITS.all.filter((b) => b.minTier <= idx).length > 4 && (
                    <View style={[styles.featurePill, { backgroundColor: tier.color + "12", borderColor: tier.color + "28" }]}>
                      <Text style={[styles.featurePillText, { color: tier.color }]}>
                        +{TIER_BENEFITS.all.filter((b) => b.minTier <= idx).length - 4} more
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* Benefits table */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          {t("vipBenefits")}
        </Text>
        <View style={[styles.benefitsCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          {TIER_BENEFITS.all.map((benefit, idx) => {
            const unlocked = benefit.minTier <= selectedIdx;
            return (
              <View
                key={benefit.label}
                style={[
                  styles.benefitRow,
                  {
                    borderBottomWidth: idx < TIER_BENEFITS.all.length - 1 ? StyleSheet.hairlineWidth : 0,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.benefitIcon, { backgroundColor: unlocked ? colors.gold + "16" : colors.muted }]}>
                  <Feather
                    name={benefit.icon as any}
                    size={15}
                    color={unlocked ? colors.gold : colors.mutedForeground}
                  />
                </View>
                <Text style={[styles.benefitText, { color: unlocked ? colors.text : colors.mutedForeground }]}>
                  {benefit.label}
                </Text>
                <Feather
                  name={unlocked ? "check-circle" : "lock"}
                  size={15}
                  color={unlocked ? colors.success : colors.mutedForeground + "80"}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* CTA Bar */}
      <View
        style={[
          styles.ctaBar,
          { paddingBottom: insets.bottom + 14, backgroundColor: colors.background, borderTopColor: colors.border },
        ]}
      >
        <TouchableOpacity style={styles.ctaBtn} onPress={handleContinue} activeOpacity={0.88}>
          <LinearGradient
            colors={
              selected === "free" || selected === user?.vipTier
                ? [colors.card, colors.card]
                : [selectedTier?.gradientColors[0] ?? "#C9A84C", selectedTier?.gradientColors[1] ?? "#F5C518"]
            }
            style={styles.ctaGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Feather
              name={selected === user?.vipTier ? "check" : "arrow-right"}
              size={16}
              color={selected === "free" || selected === user?.vipTier ? colors.mutedForeground : "#090909"}
            />
            <Text
              style={[
                styles.ctaText,
                { color: selected === "free" || selected === user?.vipTier ? colors.mutedForeground : "#090909" },
              ]}
            >
              {selected === user?.vipTier
                ? t("currentPlan")
                : selected === "free"
                ? "Continue Free"
                : `${t("continueWith")} ${selectedTier?.name} — ${selectedTier?.priceUSD}`}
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
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 20,
    gap: 12,
  },
  hero: {
    alignItems: "center",
    padding: 24,
    borderRadius: 16,
    gap: 10,
    marginBottom: 4,
    overflow: "hidden",
  },
  crownCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  heroSub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginLeft: 2,
    marginBottom: -4,
  },
  tierCard: {
    padding: 16,
    overflow: "hidden",
    gap: 12,
  },
  popularBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-end",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    position: "absolute",
    top: 12,
    right: 12,
  },
  popularBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  tierCardInner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  tierLeft: {
    flex: 1,
    gap: 6,
  },
  tierNameBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  tierNameText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 1.5,
  },
  tierFreeLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  priceUSD: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  priceSep: {
    fontSize: 14,
    fontWeight: "400",
  },
  priceBIRR: {
    fontSize: 14,
    fontWeight: "600",
  },
  perMonth: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: -4,
  },
  tierRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  currentChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  currentText: {
    fontSize: 9,
    fontWeight: "700",
  },
  selectCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  tierFeatures: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  featurePillText: {
    fontSize: 10,
    fontWeight: "600",
  },
  benefitsCard: {
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 8,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  benefitIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  ctaBar: {
    paddingHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  ctaBtn: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
