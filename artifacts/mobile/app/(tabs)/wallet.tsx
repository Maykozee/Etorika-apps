import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { DAILY_REWARDS, ORDER_PACKAGES } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

type OrderType = "followers" | "likes" | "reposts";
type PlatformType = "tiktok" | "instagram";

interface ActiveOrder {
  id: string;
  type: OrderType;
  platform: PlatformType;
  total: number;
  remaining: number;
  target: string;
  placedAt: number;
}

interface SuccessNotif {
  type: OrderType | "daily";
  count: number;
  platform?: PlatformType;
}

const ORDER_TYPE_META: Record<OrderType, { icon: string; label: string; color: string }> = {
  followers: { icon: "user-plus", label: "Followers", color: "#C9A84C" },
  likes: { icon: "heart", label: "Likes", color: "#EF4444" },
  reposts: { icon: "repeat", label: "Reposts", color: "#4A90E2" },
};

export default function WalletScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { coins, spendCoins, user, claimDailyReward, canClaimDailyReward, dailyRewardDay } =
    useApp();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  // Order form state
  const [platform, setPlatform] = useState<PlatformType>("tiktok");
  const [orderType, setOrderType] = useState<OrderType>("followers");
  const [videoLink, setVideoLink] = useState("");
  const [selectedPkgIdx, setSelectedPkgIdx] = useState<number | null>(null);

  // Orders
  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>([]);

  // UI state
  const [successNotif, setSuccessNotif] = useState<SuccessNotif | null>(null);
  const [dailyClaiming, setDailyClaiming] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Animations
  const notifAnim = useRef(new Animated.Value(0)).current;
  const coinPulse = useRef(new Animated.Value(1)).current;

  const isInstagramVipLocked = platform === "instagram" && user?.vipTier === "free";
  const needsLink = orderType === "likes" || orderType === "reposts";
  const canPlaceOrder =
    selectedPkgIdx !== null &&
    !isInstagramVipLocked &&
    (!needsLink || videoLink.trim().length > 0);

  // Order countdown engine
  useEffect(() => {
    if (activeOrders.every((o) => o.remaining === 0)) return;

    const timer = setInterval(() => {
      setActiveOrders((prev) => {
        let completed: ActiveOrder | null = null;

        const updated = prev.map((order) => {
          if (order.remaining <= 0) return order;
          const next = Math.max(0, order.remaining - 1);
          if (next === 0 && order.remaining > 0) {
            completed = { ...order, remaining: 0 };
          }
          return { ...order, remaining: next };
        });

        if (completed) {
          const c = completed as ActiveOrder;
          setTimeout(() => {
            showSuccess({ type: c.type, count: c.total, platform: c.platform });
          }, 200);
        }

        return updated;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeOrders.map((o) => o.id).join(",")]);

  const showSuccess = (notif: SuccessNotif) => {
    setSuccessNotif(notif);
    notifAnim.setValue(0);
    Animated.sequence([
      Animated.spring(notifAnim, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }),
      Animated.delay(2500),
      Animated.timing(notifAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setSuccessNotif(null));
  };

  const pulseCoin = () => {
    Animated.sequence([
      Animated.timing(coinPulse, { toValue: 1.18, duration: 150, useNativeDriver: true }),
      Animated.timing(coinPulse, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  };

  // Daily reward
  const handleClaimDaily = async () => {
    if (!canClaimDailyReward() || dailyClaiming) return;
    setDailyClaiming(true);
    await new Promise((r) => setTimeout(r, 400));
    const reward = claimDailyReward();
    setDailyClaiming(false);
    if (reward) {
      pulseCoin();
      showSuccess({ type: "daily", count: reward });
    }
  };

  // Place order
  const handlePlaceOrder = async () => {
    if (!canPlaceOrder || placingOrder) return;
    const pkg = ORDER_PACKAGES[selectedPkgIdx!];

    if (!spendCoins(pkg.cost)) {
      Alert.alert(t("insufficientCoins"), `You need ${pkg.cost} coins for this order.`);
      return;
    }

    setPlacingOrder(true);
    await new Promise((r) => setTimeout(r, 500));
    setPlacingOrder(false);

    const target =
      orderType === "followers" && platform === "tiktok"
        ? user?.tiktokUsername ?? ""
        : videoLink.trim();

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newOrder: ActiveOrder = {
      id,
      type: orderType,
      platform,
      total: pkg.count,
      remaining: pkg.count,
      target,
      placedAt: Date.now(),
    };

    setActiveOrders((prev) => [newOrder, ...prev]);
    setVideoLink("");
    setSelectedPkgIdx(null);
  };

  // Daily reward display helpers
  const canClaim = canClaimDailyReward();
  const alreadyClaimedToday = !canClaim;
  const currentDayIdx = alreadyClaimedToday
    ? (dailyRewardDay === 0 ? DAILY_REWARDS.length - 1 : dailyRewardDay - 1)
    : dailyRewardDay;

  const getDayState = (idx: number): "earned" | "current" | "upcoming" => {
    if (alreadyClaimedToday) {
      if (idx < dailyRewardDay) return "earned";
      if (idx === currentDayIdx) return "earned";
      return "upcoming";
    }
    if (idx < dailyRewardDay) return "earned";
    if (idx === dailyRewardDay) return "current";
    return "upcoming";
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* ── Success Notification Toast ── */}
      {successNotif && (
        <Animated.View
          style={[
            styles.toast,
            {
              top: insets.top + 16,
              transform: [
                {
                  translateY: notifAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-80, 0],
                  }),
                },
              ],
              opacity: notifAnim,
            },
          ]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={["#1A1400", "#141414"]}
            style={[styles.toastGradient, { borderColor: colors.gold + "55" }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={[styles.toastIcon, { backgroundColor: colors.gold + "20" }]}>
              {successNotif.type === "daily" ? (
                <Feather name="sun" size={16} color={colors.gold} />
              ) : (
                <Feather
                  name={ORDER_TYPE_META[successNotif.type as OrderType]?.icon as any ?? "check"}
                  size={16}
                  color={colors.gold}
                />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.toastTitle}>
                {successNotif.type === "daily"
                  ? `+${successNotif.count} coins claimed!`
                  : `${successNotif.count} ${successNotif.type} delivered!`}
              </Text>
              <Text style={styles.toastSub}>
                {successNotif.type === "daily"
                  ? "Daily reward collected"
                  : `Order complete — ${successNotif.platform}`}
              </Text>
            </View>
            <Feather name="check-circle" size={18} color={colors.success} />
          </LinearGradient>
        </Animated.View>
      )}

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + (isWeb ? 67 : 16), paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header ── */}
        <View style={styles.pageHeader}>
          <View>
            <Text style={[styles.pageTitle, { color: colors.text }]}>{t("wallet")}</Text>
            <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>
              Coins & Growth Orders
            </Text>
          </View>
        </View>

        {/* ── Coin Balance Hero ── */}
        <View
          style={[
            styles.balanceCard,
            { borderColor: "rgba(201,168,76,0.3)" },
          ]}
        >
          <LinearGradient
            colors={["#1A1200", "#0F0F0F"]}
            style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
          />
          <LinearGradient
            colors={["rgba(201,168,76,0.15)", "transparent"]}
            style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.6 }}
          />

          <View style={styles.balanceTop}>
            <View>
              <Text style={styles.balanceLabel}>ETORIKA WALLET</Text>
              <Text style={[styles.balanceSub, { color: "rgba(201,168,76,0.7)" }]}>
                {user?.tiktokUsername ?? "Welcome"}
              </Text>
            </View>
            <View style={[styles.balanceBadge, { borderColor: "rgba(201,168,76,0.3)" }]}>
              <Feather name="dollar-sign" size={12} color="#C9A84C" />
              <Text style={styles.balanceBadgeText}>Coins</Text>
            </View>
          </View>

          <Animated.View
            style={[styles.balanceAmountRow, { transform: [{ scale: coinPulse }] }]}
          >
            <Text style={styles.balanceAmount}>{coins.toLocaleString()}</Text>
          </Animated.View>

          <View style={styles.balanceBottom}>
            <View style={[styles.balanceStat, { borderColor: "rgba(201,168,76,0.2)" }]}>
              <Feather name="trending-up" size={12} color="rgba(201,168,76,0.7)" />
              <Text style={styles.balanceStatText}>
                {activeOrders.filter((o) => o.remaining > 0).length} active orders
              </Text>
            </View>
            <View style={[styles.balanceStat, { borderColor: "rgba(201,168,76,0.2)" }]}>
              <Feather name="check" size={12} color="rgba(201,168,76,0.7)" />
              <Text style={styles.balanceStatText}>
                {activeOrders.filter((o) => o.remaining === 0).length} completed
              </Text>
            </View>
          </View>
        </View>

        {/* ── Daily Reward ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionCardHeader}>
            <View style={[styles.sectionIconWrap, { backgroundColor: colors.gold + "16" }]}>
              <Feather name="sun" size={15} color={colors.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionCardTitle, { color: colors.text }]}>
                {t("dailyReward")}
              </Text>
              <Text style={[styles.sectionCardSub, { color: colors.mutedForeground }]}>
                Claim every day to build your streak
              </Text>
            </View>
          </View>

          {/* Day cells */}
          <View style={styles.dayRow}>
            {DAILY_REWARDS.map((reward, idx) => {
              const state = getDayState(idx);
              return (
                <View
                  key={idx}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor:
                        state === "earned"
                          ? colors.gold + "18"
                          : state === "current"
                          ? colors.gold + "22"
                          : colors.background,
                      borderColor:
                        state === "earned"
                          ? colors.gold + "55"
                          : state === "current"
                          ? colors.gold
                          : colors.border,
                      borderWidth: state === "current" ? 1.5 : 1,
                    },
                  ]}
                >
                  {state === "earned" ? (
                    <Feather name="check" size={13} color={colors.gold} />
                  ) : (
                    <Text
                      style={[
                        styles.dayCoin,
                        { color: state === "current" ? colors.gold : colors.mutedForeground },
                      ]}
                    >
                      +{reward}
                    </Text>
                  )}
                  <Text
                    style={[
                      styles.dayLabel,
                      { color: state === "current" ? colors.gold : colors.mutedForeground },
                    ]}
                  >
                    {t("day")} {idx + 1}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Claim button */}
          <TouchableOpacity
            style={[styles.claimBtn, { opacity: canClaim ? 1 : 0.55 }]}
            onPress={handleClaimDaily}
            activeOpacity={0.85}
            disabled={!canClaim || dailyClaiming}
          >
            <LinearGradient
              colors={canClaim ? ["#C9A84C", "#F5C518"] : [colors.muted, colors.muted]}
              style={styles.claimGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Feather
                name={dailyClaiming ? "loader" : canClaim ? "gift" : "check-circle"}
                size={15}
                color={canClaim ? "#090909" : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.claimText,
                  { color: canClaim ? "#090909" : colors.mutedForeground },
                ]}
              >
                {dailyClaiming
                  ? "Claiming…"
                  : canClaim
                  ? `${t("claim")} +${DAILY_REWARDS[Math.min(dailyRewardDay, DAILY_REWARDS.length - 1)]} Coins`
                  : t("claimed")}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* ── Order System ── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionCardHeader}>
            <View style={[styles.sectionIconWrap, { backgroundColor: colors.gold + "16" }]}>
              <Feather name="trending-up" size={15} color={colors.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionCardTitle, { color: colors.text }]}>
                Order Engagement
              </Text>
              <Text style={[styles.sectionCardSub, { color: colors.mutedForeground }]}>
                Grow your followers, likes, and reposts
              </Text>
            </View>
          </View>

          {/* Platform tabs */}
          <View style={[styles.platformRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
            {(["tiktok", "instagram"] as PlatformType[]).map((p) => {
              const active = platform === p;
              const isInstagram = p === "instagram";
              return (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.platformBtn,
                    active && {
                      backgroundColor: colors.card,
                      borderColor: active ? colors.gold + "44" : "transparent",
                    },
                  ]}
                  onPress={() => setPlatform(p)}
                  activeOpacity={0.8}
                >
                  <Feather
                    name={isInstagram ? "instagram" : "music"}
                    size={13}
                    color={active ? colors.gold : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.platformBtnText,
                      { color: active ? colors.gold : colors.mutedForeground },
                    ]}
                  >
                    {isInstagram ? "Instagram" : "TikTok"}
                  </Text>
                  {isInstagram && user?.vipTier === "free" && (
                    <View style={[styles.vipLockDot, { backgroundColor: colors.gold }]}>
                      <Feather name="lock" size={7} color="#090909" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* VIP lock for Instagram */}
          {isInstagramVipLocked ? (
            <View
              style={[
                styles.vipLockCard,
                { backgroundColor: colors.background, borderColor: colors.gold + "30" },
              ]}
            >
              <LinearGradient
                colors={["rgba(201,168,76,0.07)", "transparent"]}
                style={StyleSheet.absoluteFill}
              />
              <View style={[styles.vipLockIcon, { backgroundColor: colors.gold + "14", borderColor: colors.gold + "30" }]}>
                <Feather name="lock" size={22} color={colors.gold} />
              </View>
              <Text style={[styles.vipLockTitle, { color: colors.text }]}>
                {t("vipRequired")}
              </Text>
              <Text style={[styles.vipLockSub, { color: colors.mutedForeground }]}>
                {t("instagramVipOnly")}
              </Text>
              <TouchableOpacity
                style={[styles.vipLockBtn]}
                onPress={() => router.push("/vip")}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#C9A84C", "#F5C518"]}
                  style={styles.vipLockBtnGrad}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Feather name="star" size={13} color="#090909" />
                  <Text style={styles.vipLockBtnText}>{t("upgradeNow")}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Order type selector */}
              <View style={styles.orderTypeRow}>
                {(["followers", "likes", "reposts"] as OrderType[]).map((ot) => {
                  const meta = ORDER_TYPE_META[ot];
                  const active = orderType === ot;
                  return (
                    <TouchableOpacity
                      key={ot}
                      style={[
                        styles.orderTypeBtn,
                        {
                          backgroundColor: active ? meta.color + "18" : colors.background,
                          borderColor: active ? meta.color + "55" : colors.border,
                        },
                      ]}
                      onPress={() => {
                        setOrderType(ot);
                        setVideoLink("");
                      }}
                      activeOpacity={0.8}
                    >
                      <Feather
                        name={meta.icon as any}
                        size={14}
                        color={active ? meta.color : colors.mutedForeground}
                      />
                      <Text
                        style={[
                          styles.orderTypeBtnText,
                          { color: active ? meta.color : colors.mutedForeground },
                        ]}
                      >
                        {meta.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Target input */}
              {orderType === "followers" && platform === "tiktok" ? (
                <View
                  style={[
                    styles.autoFillBox,
                    { backgroundColor: colors.background, borderColor: colors.gold + "30" },
                  ]}
                >
                  <LinearGradient
                    colors={["rgba(201,168,76,0.05)", "transparent"]}
                    style={StyleSheet.absoluteFill}
                  />
                  <Feather name="user" size={14} color={colors.gold} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.autoFillLabel, { color: colors.mutedForeground }]}>
                      Your TikTok
                    </Text>
                    <Text style={[styles.autoFillValue, { color: colors.text }]}>
                      {user?.tiktokUsername ?? "Not set"}
                    </Text>
                  </View>
                  <View style={[styles.autoFillCheck, { backgroundColor: colors.gold + "18" }]}>
                    <Feather name="check" size={11} color={colors.gold} />
                  </View>
                </View>
              ) : (
                <View>
                  <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>
                    {platform === "instagram" && orderType === "followers"
                      ? "Instagram Username"
                      : platform === "instagram"
                      ? `Instagram ${orderType === "likes" ? "Post" : "Reel"} URL`
                      : `TikTok ${orderType === "likes" ? "Video" : "Video"} URL`}
                  </Text>
                  <TextInput
                    style={[
                      styles.linkInput,
                      {
                        backgroundColor: colors.background,
                        borderColor: videoLink.length > 0 ? colors.gold + "44" : colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder={
                      platform === "instagram" && orderType === "followers"
                        ? "@your.instagram"
                        : "https://..."
                    }
                    placeholderTextColor={colors.mutedForeground}
                    value={videoLink}
                    onChangeText={setVideoLink}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="url"
                  />
                </View>
              )}

              {/* Package selection */}
              <Text style={[styles.pkgSectionLabel, { color: colors.mutedForeground }]}>
                Select Package
              </Text>
              <View style={styles.pkgGrid}>
                {ORDER_PACKAGES.map((pkg, idx) => {
                  const active = selectedPkgIdx === idx;
                  return (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        styles.pkgCard,
                        {
                          backgroundColor: active ? "#1A1200" : colors.background,
                          borderColor: active ? colors.gold : colors.border,
                          borderWidth: active ? 1.5 : 1,
                        },
                      ]}
                      onPress={() => setSelectedPkgIdx(idx)}
                      activeOpacity={0.8}
                    >
                      {active && (
                        <LinearGradient
                          colors={["rgba(201,168,76,0.12)", "transparent"]}
                          style={[StyleSheet.absoluteFill, { borderRadius: 10 }]}
                        />
                      )}
                      <Text
                        style={[
                          styles.pkgCount,
                          { color: active ? colors.gold : colors.text },
                        ]}
                      >
                        {pkg.count}
                      </Text>
                      <Text style={[styles.pkgUnit, { color: colors.mutedForeground }]}>
                        {orderType}
                      </Text>
                      <View
                        style={[
                          styles.pkgCostBadge,
                          {
                            backgroundColor: active ? colors.gold + "20" : colors.card,
                            borderColor: active ? colors.gold + "44" : colors.border,
                          },
                        ]}
                      >
                        <Text style={[styles.pkgCostText, { color: active ? colors.gold : colors.mutedForeground }]}>
                          {pkg.cost}
                        </Text>
                        <Text style={[styles.pkgCostUnit, { color: colors.mutedForeground }]}>
                          coins
                        </Text>
                      </View>
                      {active && (
                        <View style={[styles.pkgSelectedDot, { backgroundColor: colors.gold }]} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Balance check */}
              {selectedPkgIdx !== null && (
                <View style={[styles.balanceCheck, { borderColor: colors.border, backgroundColor: colors.background }]}>
                  <Feather
                    name={coins >= ORDER_PACKAGES[selectedPkgIdx].cost ? "check-circle" : "alert-circle"}
                    size={13}
                    color={coins >= ORDER_PACKAGES[selectedPkgIdx].cost ? colors.success : colors.destructive}
                  />
                  <Text
                    style={[
                      styles.balanceCheckText,
                      { color: coins >= ORDER_PACKAGES[selectedPkgIdx].cost ? colors.mutedForeground : colors.destructive },
                    ]}
                  >
                    {coins >= ORDER_PACKAGES[selectedPkgIdx].cost
                      ? `${coins - ORDER_PACKAGES[selectedPkgIdx].cost} coins remaining after order`
                      : `Need ${ORDER_PACKAGES[selectedPkgIdx].cost - coins} more coins`}
                  </Text>
                </View>
              )}

              {/* Place Order CTA */}
              <TouchableOpacity
                style={[styles.orderCta, { opacity: canPlaceOrder ? 1 : 0.5 }]}
                onPress={handlePlaceOrder}
                activeOpacity={0.88}
                disabled={!canPlaceOrder || placingOrder}
              >
                <LinearGradient
                  colors={canPlaceOrder ? ["#C9A84C", "#F5C518"] : [colors.muted, colors.muted]}
                  style={styles.orderCtaGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Feather
                    name={placingOrder ? "loader" : "send"}
                    size={15}
                    color={canPlaceOrder ? "#090909" : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.orderCtaText,
                      { color: canPlaceOrder ? "#090909" : colors.mutedForeground },
                    ]}
                  >
                    {placingOrder
                      ? "Placing Order…"
                      : selectedPkgIdx !== null
                      ? `Order ${ORDER_PACKAGES[selectedPkgIdx].count} ${orderType} — ${ORDER_PACKAGES[selectedPkgIdx].cost} coins`
                      : t("orderNow")}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* ── Active Orders ── */}
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Orders</Text>
          {activeOrders.length === 0 ? (
            <View
              style={[
                styles.emptyOrders,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="inbox" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyOrdersText, { color: colors.mutedForeground }]}>
                No active orders yet
              </Text>
              <Text style={[styles.emptyOrdersSub, { color: colors.mutedForeground }]}>
                Orders you place will appear here
              </Text>
            </View>
          ) : (
            activeOrders.map((order) => {
              const meta = ORDER_TYPE_META[order.type];
              const progress = (order.total - order.remaining) / order.total;
              const isDone = order.remaining === 0;

              return (
                <View
                  key={order.id}
                  style={[
                    styles.orderCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: isDone ? colors.success + "44" : colors.border,
                    },
                  ]}
                >
                  {isDone && (
                    <LinearGradient
                      colors={[colors.success + "08", "transparent"]}
                      style={[StyleSheet.absoluteFill, { borderRadius: 14 }]}
                    />
                  )}

                  <View style={styles.orderCardTop}>
                    {/* Icon + type */}
                    <View
                      style={[
                        styles.orderCardIcon,
                        { backgroundColor: (isDone ? colors.success : meta.color) + "16" },
                      ]}
                    >
                      <Feather
                        name={isDone ? "check" : (meta.icon as any)}
                        size={15}
                        color={isDone ? colors.success : meta.color}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={styles.orderCardTitleRow}>
                        <Text style={[styles.orderCardType, { color: colors.text }]}>
                          {meta.label} Order
                        </Text>
                        {/* Platform badge */}
                        <View
                          style={[
                            styles.platformBadge,
                            { backgroundColor: colors.secondary, borderColor: colors.border },
                          ]}
                        >
                          <Feather
                            name={order.platform === "instagram" ? "instagram" : "music"}
                            size={9}
                            color={colors.mutedForeground}
                          />
                          <Text style={[styles.platformBadgeText, { color: colors.mutedForeground }]}>
                            {order.platform === "instagram" ? "Instagram" : "TikTok"}
                          </Text>
                        </View>
                      </View>
                      {order.target ? (
                        <Text
                          style={[styles.orderCardTarget, { color: colors.mutedForeground }]}
                          numberOfLines={1}
                        >
                          {order.target}
                        </Text>
                      ) : null}
                    </View>

                    {/* Count */}
                    <View style={styles.orderCardCount}>
                      {isDone ? (
                        <Text style={[styles.orderCountDone, { color: colors.success }]}>
                          Done ✓
                        </Text>
                      ) : (
                        <>
                          <Text style={[styles.orderCountNum, { color: colors.gold }]}>
                            {order.remaining}
                          </Text>
                          <Text style={[styles.orderCountOf, { color: colors.mutedForeground }]}>
                            /{order.total}
                          </Text>
                        </>
                      )}
                    </View>
                  </View>

                  {/* Progress bar */}
                  <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
                    <Animated.View
                      style={[
                        styles.progressFill,
                        {
                          width: `${progress * 100}%`,
                          backgroundColor: isDone ? colors.success : colors.gold,
                        },
                      ]}
                    />
                  </View>

                  {/* Status */}
                  <View style={styles.orderStatusRow}>
                    <View style={styles.orderStatusLeft}>
                      {!isDone && (
                        <>
                          <View style={[styles.statusDot, { backgroundColor: colors.gold }]} />
                          <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
                            Delivering…
                          </Text>
                        </>
                      )}
                      {isDone && (
                        <>
                          <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
                          <Text style={[styles.statusText, { color: colors.success }]}>
                            Completed
                          </Text>
                        </>
                      )}
                    </View>
                    <Text style={[styles.orderProgress, { color: colors.mutedForeground }]}>
                      {order.total - order.remaining}/{order.total} delivered
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    gap: 16,
  },
  pageHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  pageSub: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: "400",
  },
  // Balance card
  balanceCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    overflow: "hidden",
    gap: 14,
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  balanceTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  balanceLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 3,
    color: "rgba(201,168,76,0.8)",
  },
  balanceSub: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 3,
  },
  balanceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  balanceBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#C9A84C",
  },
  balanceAmountRow: {
    alignItems: "flex-start",
  },
  balanceAmount: {
    fontSize: 54,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -2,
    lineHeight: 58,
  },
  balanceBottom: {
    flexDirection: "row",
    gap: 8,
  },
  balanceStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  balanceStatText: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(201,168,76,0.7)",
  },
  // Section cards
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  sectionCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionCardTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  sectionCardSub: {
    fontSize: 11,
    marginTop: 1,
  },
  // Daily reward
  dayRow: {
    flexDirection: "row",
    gap: 6,
  },
  dayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  dayCoin: {
    fontSize: 11,
    fontWeight: "800",
  },
  dayLabel: {
    fontSize: 8,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  claimBtn: {
    borderRadius: 12,
    overflow: "hidden",
  },
  claimGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
  },
  claimText: {
    fontSize: 14,
    fontWeight: "800",
  },
  // Platform tabs
  platformRow: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  platformBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    position: "relative",
  },
  platformBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  vipLockDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    top: 3,
    right: 8,
  },
  // VIP lock card
  vipLockCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
    overflow: "hidden",
  },
  vipLockIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  vipLockTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  vipLockSub: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  vipLockBtn: {
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 4,
  },
  vipLockBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  vipLockBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#090909",
  },
  // Order type
  orderTypeRow: {
    flexDirection: "row",
    gap: 7,
  },
  orderTypeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
  },
  orderTypeBtnText: {
    fontSize: 11,
    fontWeight: "700",
  },
  // Auto-fill box
  autoFillBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 13,
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
  autoFillLabel: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  autoFillValue: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 1,
  },
  autoFillCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  // Link input
  inputLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  linkInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: "500",
  },
  // Package grid
  pkgSectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  pkgGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  pkgCard: {
    width: "47%",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
    overflow: "hidden",
    position: "relative",
  },
  pkgCount: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  pkgUnit: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "capitalize",
    marginTop: -4,
  },
  pkgCostBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 4,
  },
  pkgCostText: {
    fontSize: 13,
    fontWeight: "800",
  },
  pkgCostUnit: {
    fontSize: 10,
    fontWeight: "500",
  },
  pkgSelectedDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  // Balance check
  balanceCheck: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  balanceCheckText: {
    fontSize: 12,
    fontWeight: "500",
  },
  // Order CTA
  orderCta: {
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  orderCtaGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  orderCtaText: {
    fontSize: 14,
    fontWeight: "800",
  },
  // Active orders
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.2,
    marginBottom: 8,
  },
  emptyOrders: {
    padding: 32,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
  },
  emptyOrdersText: {
    fontSize: 14,
    fontWeight: "600",
  },
  emptyOrdersSub: {
    fontSize: 12,
    opacity: 0.7,
  },
  orderCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    overflow: "hidden",
  },
  orderCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },
  orderCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  orderCardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flexWrap: "wrap",
  },
  orderCardType: {
    fontSize: 14,
    fontWeight: "700",
  },
  orderCardTarget: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: "400",
  },
  platformBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
  },
  platformBadgeText: {
    fontSize: 9,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  orderCardCount: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 1,
  },
  orderCountNum: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  orderCountOf: {
    fontSize: 13,
    fontWeight: "500",
  },
  orderCountDone: {
    fontSize: 13,
    fontWeight: "800",
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  orderStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderStatusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  orderProgress: {
    fontSize: 11,
    fontWeight: "500",
  },
  // Toast
  toast: {
    position: "absolute",
    left: 18,
    right: 18,
    zIndex: 999,
  },
  toastGradient: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 10,
  },
  toastIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  toastTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  toastSub: {
    fontSize: 11,
    color: "rgba(255,255,255,0.55)",
    marginTop: 2,
    fontWeight: "500",
    textTransform: "capitalize",
  },
});
