import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassCard } from "@/components/GlassCard";
import { PaymentMethodCard } from "@/components/PaymentMethodCard";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { COIN_PACKAGES, ORDER_PACKAGES, PAYMENT_METHODS } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

type OrderType = "followers" | "likes" | "reposts";

interface Order {
  type: OrderType;
  total: number;
  remaining: number;
  id: string;
}

export default function WalletScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { coins, spendCoins } = useApp();
  const insets = useSafeAreaInsets();
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [orderModal, setOrderModal] = useState<{ type: OrderType } | null>(null);
  const [tab, setTab] = useState<"overview" | "buy" | "order">("overview");

  const handleOrder = (type: OrderType, count: number, cost: number) => {
    if (!spendCoins(cost)) {
      Alert.alert(t("insufficientCoins"), `You need ${cost} coins.`);
      return;
    }
    const id = Date.now().toString();
    const newOrder: Order = { type, total: count, remaining: count, id };
    setActiveOrders((prev) => [...prev, newOrder]);
    setOrderModal(null);

    // Simulate delivery
    const interval = setInterval(() => {
      setActiveOrders((prev) => {
        const updated = prev.map((o) =>
          o.id === id && o.remaining > 0
            ? { ...o, remaining: Math.max(0, o.remaining - Math.ceil(Math.random() * 3)) }
            : o
        );
        if (updated.find((o) => o.id === id)?.remaining === 0) clearInterval(interval);
        return updated;
      });
    }, 2000);
  };

  const orderTypeIcon: Record<OrderType, string> = {
    followers: "users",
    likes: "heart",
    reposts: "repeat",
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 16, paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={[styles.pageTitle, { color: colors.text }]}>{t("wallet")}</Text>

        {/* Balance */}
        <GlassCard goldBorder>
          <LinearGradient colors={["rgba(201,168,76,0.08)", "transparent"]} style={StyleSheet.absoluteFill} />
          <Text style={[styles.balLabel, { color: colors.mutedForeground }]}>{t("walletBalance")}</Text>
          <View style={styles.balRow}>
            <Feather name="dollar-sign" size={24} color={colors.gold} />
            <Text style={[styles.balAmount, { color: colors.text }]}>{coins.toLocaleString()}</Text>
            <Text style={[styles.balUnit, { color: colors.mutedForeground }]}>{t("coins")}</Text>
          </View>
        </GlassCard>

        {/* Tabs */}
        <View style={[styles.tabRow, { backgroundColor: colors.muted, borderRadius: colors.radius }]}>
          {(["overview", "buy", "order"] as const).map((tabKey) => {
            const labels: Record<string, string> = { overview: "Overview", buy: t("buyCoins"), order: "Order" };
            return (
              <TouchableOpacity
                key={tabKey}
                style={[
                  styles.tabItem,
                  {
                    backgroundColor: tab === tabKey ? colors.gold : "transparent",
                    borderRadius: colors.radius - 2,
                  },
                ]}
                onPress={() => setTab(tabKey)}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, { color: tab === tabKey ? "#090909" : colors.mutedForeground }]}>
                  {labels[tabKey]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {tab === "overview" && (
          <>
            {/* Active Orders */}
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Orders</Text>
              {activeOrders.length === 0 ? (
                <View style={[styles.emptyState, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
                  <Feather name="inbox" size={28} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No active orders</Text>
                </View>
              ) : (
                activeOrders.map((order) => (
                  <View
                    key={order.id}
                    style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
                  >
                    <View style={styles.orderHeader}>
                      <Feather name={orderTypeIcon[order.type] as any} size={16} color={colors.gold} />
                      <Text style={[styles.orderType, { color: colors.text }]}>
                        {order.type.charAt(0).toUpperCase() + order.type.slice(1)} Order
                      </Text>
                      <Text style={[styles.orderCount, { color: order.remaining === 0 ? colors.success : colors.gold }]}>
                        {order.remaining === 0 ? t("completed") : `${t("remaining")}: ${order.remaining}/${order.total}`}
                      </Text>
                    </View>
                    <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${((order.total - order.remaining) / order.total) * 100}%`,
                            backgroundColor: order.remaining === 0 ? colors.success : colors.gold,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))
              )}
            </View>

            {/* Payment Methods */}
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("paymentMethods")}</Text>
              {PAYMENT_METHODS.map((m) => (
                <PaymentMethodCard key={m.id} name={m.name} address={m.address} icon={m.icon} color={m.color} />
              ))}
            </View>
          </>
        )}

        {tab === "buy" && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("buyCoins")}</Text>
            {COIN_PACKAGES.map((pkg) => (
              <TouchableOpacity
                key={pkg.id}
                style={[styles.pkgCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
                activeOpacity={0.8}
              >
                <View style={[styles.pkgIconBox, { backgroundColor: colors.gold + "18" }]}>
                  <Feather name="dollar-sign" size={20} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.pkgCoins, { color: colors.text }]}>{pkg.coins} Coins</Text>
                  {pkg.bonus ? (
                    <Text style={[styles.pkgBonus, { color: colors.success }]}>{pkg.bonus}</Text>
                  ) : null}
                </View>
                <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.pkgPriceBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  <Text style={styles.pkgPriceText}>{pkg.price}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {tab === "order" && (
          <View style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Engagement</Text>
            {(["followers", "likes", "reposts"] as OrderType[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.orderTypeCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
                onPress={() => setOrderModal({ type })}
                activeOpacity={0.8}
              >
                <View style={[styles.orderTypeIcon, { backgroundColor: colors.gold + "18" }]}>
                  <Feather name={orderTypeIcon[type] as any} size={20} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.orderTypeLabel, { color: colors.text }]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                  <Text style={[styles.orderTypeSub, { color: colors.mutedForeground }]}>Starting from 50 coins</Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Order Modal */}
      <Modal visible={!!orderModal} transparent animationType="slide" statusBarTranslucent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderRadius: colors.radius + 6, borderColor: colors.border }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {t("selectPackage")} — {orderModal?.type}
            </Text>
            {ORDER_PACKAGES.map((pkg, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.pkgOption, { borderColor: colors.border, borderRadius: colors.radius }]}
                onPress={() => handleOrder(orderModal!.type, pkg.count, pkg.cost)}
                activeOpacity={0.8}
              >
                <Text style={[styles.pkgOptionCount, { color: colors.text }]}>{pkg.count}</Text>
                <Text style={[styles.pkgOptionUnit, { color: colors.mutedForeground }]}>{orderModal?.type}</Text>
                <Text style={[styles.pkgOptionCost, { color: colors.gold }]}>{pkg.cost} coins</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.cancelBtn, { borderColor: colors.border }]}
              onPress={() => setOrderModal(null)}
            >
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    gap: 18,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
  },
  balLabel: { fontSize: 13, fontWeight: "500", marginBottom: 4 },
  balRow: { flexDirection: "row", alignItems: "flex-end", gap: 4 },
  balAmount: { fontSize: 42, fontWeight: "800", letterSpacing: -1 },
  balUnit: { fontSize: 16, fontWeight: "500", marginBottom: 8 },
  tabRow: { flexDirection: "row", padding: 4, gap: 4 },
  tabItem: { flex: 1, paddingVertical: 9, alignItems: "center" },
  tabText: { fontSize: 13, fontWeight: "600" },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  emptyState: { padding: 28, alignItems: "center", gap: 8, borderWidth: 1 },
  emptyText: { fontSize: 14, fontWeight: "500" },
  orderCard: { padding: 14, borderWidth: 1, marginBottom: 8, gap: 10 },
  orderHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  orderType: { flex: 1, fontSize: 14, fontWeight: "600" },
  orderCount: { fontSize: 12, fontWeight: "700" },
  progressBar: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  pkgCard: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, marginBottom: 8, gap: 12 },
  pkgIconBox: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  pkgCoins: { fontSize: 15, fontWeight: "700" },
  pkgBonus: { fontSize: 12, fontWeight: "600", marginTop: 2 },
  pkgPriceBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  pkgPriceText: { fontSize: 13, fontWeight: "700", color: "#090909" },
  orderTypeCard: { flexDirection: "row", alignItems: "center", padding: 16, borderWidth: 1, gap: 12 },
  orderTypeIcon: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  orderTypeLabel: { fontSize: 15, fontWeight: "700" },
  orderTypeSub: { fontSize: 12, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { padding: 20, borderWidth: 1, gap: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  modalHandle: { width: 40, height: 4, backgroundColor: "#444", borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  modalTitle: { fontSize: 17, fontWeight: "700", textTransform: "capitalize", marginBottom: 4 },
  pkgOption: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, gap: 8 },
  pkgOptionCount: { fontSize: 20, fontWeight: "800", width: 50 },
  pkgOptionUnit: { flex: 1, fontSize: 13, fontWeight: "500", textTransform: "capitalize" },
  pkgOptionCost: { fontSize: 14, fontWeight: "700" },
  cancelBtn: { paddingVertical: 13, alignItems: "center", borderRadius: 12, borderWidth: 1, marginTop: 4 },
  cancelText: { fontSize: 15, fontWeight: "600" },
});
