import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { PAYMENT_METHODS } from "@/data/taskData";
import { useColors } from "@/hooks/useColors";

const BIRR_METHODS = PAYMENT_METHODS.filter((m) => m.type === "birr");
const USDT_METHOD = PAYMENT_METHODS.find((m) => m.type === "usdt")!;

export default function PaymentScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { updateVip } = useApp();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    tierId?: string;
    tierName?: string;
    priceUSD?: string;
    priceBIRR?: string;
  }>();

  const tierId = params.tierId ?? "plus";
  const tierName = params.tierName ?? "PLUS";
  const priceUSD = params.priceUSD ?? "$1.99";
  const priceBIRR = params.priceBIRR ?? "299 BIRR";

  const [tab, setTab] = useState<"birr" | "usdt">("birr");
  const [selectedMethod, setSelectedMethod] = useState<string>("telebirr");
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);

  const currentMethod = BIRR_METHODS.find((m) => m.id === selectedMethod) ?? BIRR_METHODS[0];

  const pickScreenshot = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow photo access to upload a screenshot.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setScreenshot(result.assets[0].uri);
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const copyAddress = async (text: string) => {
    await Clipboard.setStringAsync(text);
    setAddressCopied(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => setAddressCopied(false), 2000);
  };

  const handleSubmit = async () => {
    if (!screenshot) {
      Alert.alert(
        "Screenshot Required",
        "Please upload a screenshot of your payment before submitting."
      );
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1800));
    setSubmitting(false);
    setSubmitted(true);
    // Optimistically update VIP — in production, wait for manual verification
    updateVip(tierId as any);
  };

  // ── Submitted / Pending state ────────────────────────────────────────────
  if (submitted) {
    return (
      <View style={[styles.pendingContainer, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={["rgba(201,168,76,0.06)", "transparent"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.6 }}
        />
        <View
          style={[
            styles.pendingCard,
            { backgroundColor: colors.card, borderColor: colors.gold + "33", borderRadius: colors.radius + 6 },
          ]}
        >
          <LinearGradient
            colors={["rgba(201,168,76,0.08)", "transparent"]}
            style={[StyleSheet.absoluteFill, { borderRadius: colors.radius + 6 }]}
          />

          {/* Clock icon */}
          <View style={[styles.pendingIconCircle, { backgroundColor: colors.gold + "16", borderColor: colors.gold + "35" }]}>
            <Feather name="clock" size={30} color={colors.gold} />
          </View>

          <Text style={[styles.pendingTitle, { color: colors.text }]}>
            {t("paymentUnderReview")}
          </Text>
          <Text style={[styles.pendingSubtitle, { color: colors.gold }]}>
            {t("verificationPending")}
          </Text>
          <Text style={[styles.pendingDesc, { color: colors.mutedForeground }]}>
            {t("reviewTime")}
          </Text>

          {/* Status badges */}
          <View style={styles.statusBadges}>
            <View style={[styles.statusBadge, { backgroundColor: colors.warning + "16", borderColor: colors.warning + "35" }]}>
              <View style={[styles.statusDot, { backgroundColor: colors.warning }]} />
              <Text style={[styles.statusText, { color: colors.warning }]}>
                {t("pending")}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: colors.gold + "12", borderColor: colors.gold + "30" }]}>
              <Feather name="shield" size={11} color={colors.gold} />
              <Text style={[styles.statusText, { color: colors.gold }]}>
                Manual Review
              </Text>
            </View>
          </View>

          {/* Tier info */}
          <View style={[styles.tierInfoRow, { backgroundColor: colors.background, borderColor: colors.border, borderRadius: 10 }]}>
            <Text style={[styles.tierInfoLabel, { color: colors.mutedForeground }]}>Plan</Text>
            <Text style={[styles.tierInfoValue, { color: colors.text }]}>{tierName}</Text>
            <Text style={[styles.tierInfoPrice, { color: colors.gold }]}>{priceUSD}</Text>
          </View>

          <TouchableOpacity
            style={[styles.doneBtn, { borderColor: colors.gold + "40", backgroundColor: colors.gold + "10" }]}
            onPress={() => router.replace("/(tabs)")}
            activeOpacity={0.8}
          >
            <Text style={[styles.doneBtnText, { color: colors.gold }]}>Go to Home</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.pendingNote, { color: colors.mutedForeground }]}>
          You will be notified once your VIP is activated
        </Text>
      </View>
    );
  }

  // ── Payment form ─────────────────────────────────────────────────────────
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 14, backgroundColor: colors.background, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.back()}
          activeOpacity={0.75}
        >
          <Feather name="arrow-left" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {t("completePayment")}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 110 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Tier summary card */}
        <View style={[styles.tierSummary, { backgroundColor: colors.card, borderColor: "rgba(201,168,76,0.25)", borderRadius: colors.radius + 2 }]}>
          <LinearGradient
            colors={["rgba(201,168,76,0.1)", "transparent"]}
            style={[StyleSheet.absoluteFill, { borderRadius: colors.radius + 2 }]}
          />
          <View style={styles.tierSummaryRow}>
            <LinearGradient
              colors={["#C9A84C", "#F5C518"]}
              style={styles.tierSummaryIcon}
            >
              <Feather name="award" size={18} color="#090909" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={[styles.tierSummaryName, { color: colors.text }]}>
                ETORIKA {tierName}
              </Text>
              <Text style={[styles.tierSummaryPer, { color: colors.mutedForeground }]}>
                Monthly membership
              </Text>
            </View>
            <View style={styles.tierPriceCol}>
              <Text style={[styles.tierSummaryUSD, { color: colors.gold }]}>{priceUSD}</Text>
              <Text style={[styles.tierSummaryBIRR, { color: colors.mutedForeground }]}>
                {priceBIRR}
              </Text>
            </View>
          </View>
        </View>

        {/* Payment type tabs */}
        <View style={[styles.tabRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {(["birr", "usdt"] as const).map((tabKey) => (
            <TouchableOpacity
              key={tabKey}
              style={[
                styles.tabBtn,
                tab === tabKey && {
                  backgroundColor: colors.gold + "16",
                  borderColor: colors.gold + "44",
                },
              ]}
              onPress={() => setTab(tabKey)}
              activeOpacity={0.8}
            >
              <Feather
                name={tabKey === "birr" ? "credit-card" : "zap"}
                size={14}
                color={tab === tabKey ? colors.gold : colors.mutedForeground}
              />
              <Text style={[styles.tabBtnText, { color: tab === tabKey ? colors.gold : colors.mutedForeground }]}>
                {tabKey === "birr" ? t("paymentMethodBirr") : t("paymentMethodUsdt")}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── BIRR tab ── */}
        {tab === "birr" && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              {t("selectPaymentMethod")}
            </Text>
            <View style={styles.methodGrid}>
              {BIRR_METHODS.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: selectedMethod === method.id ? method.color : colors.border,
                      borderWidth: selectedMethod === method.id ? 2 : 1,
                      borderRadius: colors.radius,
                    },
                  ]}
                  onPress={() => setSelectedMethod(method.id)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[method.color + "16", "transparent"]}
                    style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
                  />
                  <View style={[styles.methodIcon, { backgroundColor: method.color + "18" }]}>
                    <Feather name={method.icon as any} size={16} color={method.color} />
                  </View>
                  <Text style={[styles.methodName, { color: colors.text }]}>
                    {method.name}
                  </Text>
                  {selectedMethod === method.id && (
                    <View style={[styles.methodCheck, { backgroundColor: method.color }]}>
                      <Feather name="check" size={9} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Account details */}
            <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: currentMethod.color + "35", borderRadius: colors.radius }]}>
              <LinearGradient
                colors={[currentMethod.color + "10", "transparent"]}
                style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
              />
              <View style={styles.detailsHeader}>
                <View style={[styles.detailsIconWrap, { backgroundColor: currentMethod.color + "18" }]}>
                  <Feather name={currentMethod.icon as any} size={16} color={currentMethod.color} />
                </View>
                <Text style={[styles.detailsTitle, { color: colors.text }]}>
                  {currentMethod.name} Details
                </Text>
              </View>
              <View style={[styles.detailsRow, { borderColor: colors.border }]}>
                <Text style={[styles.detailsKey, { color: colors.mutedForeground }]}>
                  {t("accountHolder")}
                </Text>
                <Text style={[styles.detailsVal, { color: colors.text }]}>
                  {currentMethod.accountHolder}
                </Text>
              </View>
              <View style={[styles.detailsRow, { borderColor: colors.border }]}>
                <Text style={[styles.detailsKey, { color: colors.mutedForeground }]}>
                  Account Number
                </Text>
                <TouchableOpacity
                  style={styles.copyRow}
                  onPress={() => copyAddress(currentMethod.accountNumber)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.detailsVal, { color: colors.text }]}>
                    {currentMethod.accountNumber}
                  </Text>
                  <Feather name="copy" size={13} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>
              <View style={[styles.detailsRow, { borderColor: "transparent" }]}>
                <Text style={[styles.detailsKey, { color: colors.mutedForeground }]}>Amount</Text>
                <Text style={[styles.amountVal, { color: currentMethod.color }]}>
                  {priceBIRR}
                </Text>
              </View>
              <View style={[styles.instructionBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <Feather name="info" size={13} color={colors.mutedForeground} />
                <Text style={[styles.instructionText, { color: colors.mutedForeground }]}>
                  {t("sendExactAmount")}. Take a screenshot of your transfer confirmation.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ── USDT tab ── */}
        {tab === "usdt" && (
          <View style={styles.section}>
            {/* Warning */}
            <View style={[styles.warningCard, { backgroundColor: "#EF444410", borderColor: "#EF444430" }]}>
              <Feather name="alert-triangle" size={16} color="#EF4444" />
              <Text style={[styles.warningText, { color: "#EF4444" }]}>
                {t("onlyTrc20")}
              </Text>
            </View>

            {/* Address card */}
            <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: "#26A17B33", borderRadius: colors.radius }]}>
              <LinearGradient
                colors={["rgba(38,161,123,0.08)", "transparent"]}
                style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
              />
              <View style={styles.detailsHeader}>
                <View style={[styles.detailsIconWrap, { backgroundColor: "#26A17B20" }]}>
                  <Feather name="zap" size={16} color="#26A17B" />
                </View>
                <Text style={[styles.detailsTitle, { color: colors.text }]}>
                  USDT TRC20 Address
                </Text>
              </View>
              <View style={[styles.addressBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <Text style={[styles.addressText, { color: colors.text }]} selectable>
                  {USDT_METHOD.accountNumber}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.copyAddressBtn, { borderColor: "#26A17B44" }]}
                onPress={() => copyAddress(USDT_METHOD.accountNumber)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={addressCopied ? [colors.success, colors.success] : ["#26A17B", "#1F8F6A"]}
                  style={styles.copyAddressGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Feather
                    name={addressCopied ? "check" : "copy"}
                    size={14}
                    color="#fff"
                  />
                  <Text style={styles.copyAddressText}>
                    {addressCopied ? t("copy") : t("copyAddress")}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
              <View style={[styles.usdtAmountRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.detailsKey, { color: colors.mutedForeground }]}>
                  {t("usdtEquivalent")}
                </Text>
                <Text style={[styles.amountVal, { color: "#26A17B" }]}>
                  {priceUSD} USDT
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ── Screenshot upload ── */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          {t("uploadScreenshot")}
        </Text>

        {/* Anti-fake warning */}
        <View style={[styles.fakeWarning, { backgroundColor: "#EF444410", borderColor: "#EF444435" }]}>
          <Feather name="alert-octagon" size={15} color="#EF4444" />
          <Text style={[styles.fakeWarningText, { color: "#EF4444" }]}>
            {t("antiFakeWarning")}
          </Text>
        </View>

        {screenshot ? (
          <View style={[styles.screenshotPreview, { borderColor: colors.success + "44", borderRadius: colors.radius }]}>
            <Image
              source={{ uri: screenshot }}
              style={[styles.screenshotImg, { borderRadius: colors.radius - 2 }]}
              resizeMode="cover"
            />
            <View style={[styles.screenshotOverlay, { borderRadius: colors.radius - 2 }]}>
              <View style={[styles.screenshotCheck, { backgroundColor: colors.success }]}>
                <Feather name="check" size={14} color="#fff" />
              </View>
              <Text style={[styles.screenshotLabel, { color: colors.success }]}>
                {t("screenshotUploaded")}
              </Text>
              <TouchableOpacity
                style={[styles.changeBtn, { borderColor: colors.success + "44", backgroundColor: colors.success + "14" }]}
                onPress={pickScreenshot}
                activeOpacity={0.8}
              >
                <Text style={[styles.changeBtnText, { color: colors.success }]}>{t("changePhoto")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.uploadBtn, { backgroundColor: colors.card, borderColor: colors.gold + "33", borderRadius: colors.radius }]}
            onPress={pickScreenshot}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["rgba(201,168,76,0.06)", "transparent"]}
              style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
            />
            <View style={[styles.uploadIconCircle, { backgroundColor: colors.gold + "16", borderColor: colors.gold + "30" }]}>
              <Feather name="upload" size={22} color={colors.gold} />
            </View>
            <Text style={[styles.uploadTitle, { color: colors.text }]}>
              {t("uploadPhoto")}
            </Text>
            <Text style={[styles.uploadSub, { color: colors.mutedForeground }]}>
              Tap to select a screenshot from your gallery
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Submit bar */}
      <View
        style={[
          styles.submitBar,
          { paddingBottom: insets.bottom + 14, backgroundColor: colors.background, borderTopColor: colors.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { opacity: submitting ? 0.88 : 1 },
          ]}
          onPress={handleSubmit}
          activeOpacity={0.88}
          disabled={submitting}
        >
          <LinearGradient
            colors={screenshot ? ["#C9A84C", "#F5C518"] : [colors.card, colors.card]}
            style={styles.submitGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {submitting ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={screenshot ? "#090909" : colors.mutedForeground} />
                <Text style={[styles.submitText, { color: screenshot ? "#090909" : colors.mutedForeground }]}>
                  Submitting…
                </Text>
              </View>
            ) : (
              <View style={styles.loadingRow}>
                <Feather name="send" size={16} color={screenshot ? "#090909" : colors.mutedForeground} />
                <Text style={[styles.submitText, { color: screenshot ? "#090909" : colors.mutedForeground }]}>
                  {t("submitPayment")}
                </Text>
              </View>
            )}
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
    fontSize: 17,
    fontWeight: "800",
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 14,
  },
  // Tier summary
  tierSummary: {
    borderWidth: 1,
    overflow: "hidden",
    padding: 16,
  },
  tierSummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tierSummaryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  tierSummaryName: {
    fontSize: 16,
    fontWeight: "800",
  },
  tierSummaryPer: {
    fontSize: 12,
    marginTop: 2,
  },
  tierPriceCol: {
    alignItems: "flex-end",
  },
  tierSummaryUSD: {
    fontSize: 20,
    fontWeight: "900",
  },
  tierSummaryBIRR: {
    fontSize: 12,
    fontWeight: "500",
  },
  // Tabs
  tabRow: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  // Sections
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginLeft: 2,
  },
  // Method cards
  methodGrid: {
    flexDirection: "row",
    gap: 8,
  },
  methodCard: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    gap: 8,
    overflow: "hidden",
    minHeight: 80,
    justifyContent: "center",
  },
  methodIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  methodName: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  methodCheck: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  // Details card
  detailsCard: {
    borderWidth: 1,
    overflow: "hidden",
    padding: 16,
    gap: 12,
  },
  detailsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailsIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  detailsTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  detailsKey: {
    fontSize: 12,
    fontWeight: "500",
  },
  detailsVal: {
    fontSize: 14,
    fontWeight: "600",
  },
  copyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  amountVal: {
    fontSize: 18,
    fontWeight: "900",
  },
  instructionBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: -4,
  },
  instructionText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  // USDT
  warningCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 18,
  },
  addressBox: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
  },
  addressText: {
    fontSize: 12,
    fontFamily: "monospace" as any,
    letterSpacing: 0.5,
    lineHeight: 20,
  },
  copyAddressBtn: {
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
  },
  copyAddressGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  copyAddressText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  usdtAmountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  // Screenshot
  fakeWarning: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  fakeWarningText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 18,
  },
  uploadBtn: {
    padding: 24,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    gap: 10,
    overflow: "hidden",
  },
  uploadIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  uploadSub: {
    fontSize: 12,
    textAlign: "center",
  },
  screenshotPreview: {
    height: 200,
    borderWidth: 2,
    overflow: "hidden",
    position: "relative",
  },
  screenshotImg: {
    width: "100%",
    height: "100%",
  },
  screenshotOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  screenshotCheck: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  screenshotLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  changeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  // Submit
  submitBar: {
    paddingHorizontal: 18,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  submitBtn: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  submitGradient: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  submitText: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  // Pending screen
  pendingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 14,
  },
  pendingCard: {
    width: "100%",
    padding: 28,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
    overflow: "hidden",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  pendingIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  pendingTitle: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  pendingSubtitle: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  pendingDesc: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  statusBadges: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  tierInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    padding: 12,
    borderWidth: 1,
    gap: 8,
  },
  tierInfoLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  tierInfoValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
  },
  tierInfoPrice: {
    fontSize: 16,
    fontWeight: "900",
  },
  doneBtn: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
    width: "100%",
    alignItems: "center",
  },
  doneBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
  pendingNote: {
    fontSize: 12,
    textAlign: "center",
    opacity: 0.7,
  },
});
