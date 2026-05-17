import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EtorikaLogo } from "@/components/EtorikaLogo";
import { VIPBadge } from "@/components/VIPBadge";
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const { isDark, setDark } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { user, logout } = useApp();
  const insets = useSafeAreaInsets();
  const [notificationsOn, setNotificationsOn] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      t("logout"),
      language === "am"
        ? "ከ ETORIKA መለያዎ ይወጣሉ?"
        : "Are you sure you want to sign out?",
      [
        { text: language === "am" ? "ሰርዝ" : "Cancel", style: "cancel" },
        {
          text: t("logout"),
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/(auth)/signin");
          },
        },
      ]
    );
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t("settings")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile card */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: colors.card, borderColor: "rgba(201,168,76,0.22)", borderRadius: colors.radius + 2 },
          ]}
        >
          <LinearGradient
            colors={["rgba(201,168,76,0.07)", "transparent"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.profileRow}>
            <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.avatarCircle}>
              <Text style={styles.avatarLetter}>
                {(user?.name ?? "U").charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: colors.text }]}>
                {user?.name ?? "User"}
              </Text>
              <Text style={[styles.profileEmail, { color: colors.mutedForeground }]} numberOfLines={1}>
                {user?.gmail ?? ""}
              </Text>
            </View>
            <VIPBadge tier={user?.vipTier} size="sm" />
          </View>
          <TouchableOpacity
            style={[styles.vipRow, { borderTopColor: colors.border }]}
            onPress={() => router.push("/vip")}
            activeOpacity={0.8}
          >
            <Feather name="star" size={13} color={colors.gold} />
            <Text style={[styles.vipRowText, { color: colors.gold }]}>
              {user?.vipTier === "free"
                ? (language === "am" ? "VIP አሳደጉ" : "Upgrade to VIP")
                : (language === "am" ? "VIP ፕላን ያሻሽሉ" : "Manage VIP Plan")}
            </Text>
            <Feather name="chevron-right" size={13} color={colors.gold} />
          </TouchableOpacity>
        </View>

        {/* ── Appearance ── */}
        <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
          {t("appearance")}
        </Text>
        <View style={[styles.segCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.segCardLabel, { color: colors.mutedForeground }]}>
            {isDark ? t("darkMode") : t("lightMode")}
          </Text>
          <View style={[styles.segRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.segBtn, isDark && { backgroundColor: colors.card, borderColor: colors.gold + "55" }]}
              onPress={() => setDark(true)}
              activeOpacity={0.8}
            >
              <Feather name="moon" size={14} color={isDark ? colors.gold : colors.mutedForeground} />
              <Text style={[styles.segBtnText, { color: isDark ? colors.gold : colors.mutedForeground }]}>
                {t("darkMode")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, !isDark && { backgroundColor: colors.card, borderColor: colors.gold + "55" }]}
              onPress={() => setDark(false)}
              activeOpacity={0.8}
            >
              <Feather name="sun" size={14} color={!isDark ? colors.gold : colors.mutedForeground} />
              <Text style={[styles.segBtnText, { color: !isDark ? colors.gold : colors.mutedForeground }]}>
                {t("lightMode")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Language ── */}
        <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
          {t("language")}
        </Text>
        <View style={[styles.segCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.segCardLabel, { color: colors.mutedForeground }]}>
            {language === "en" ? "English" : "አማርኛ"}
          </Text>
          <View style={[styles.segRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.segBtn, language === "en" && { backgroundColor: colors.card, borderColor: colors.gold + "55" }]}
              onPress={() => setLanguage("en")}
              activeOpacity={0.8}
            >
              <Text style={[styles.langCode, { color: language === "en" ? colors.gold : colors.mutedForeground }]}>
                EN
              </Text>
              <Text style={[styles.segBtnText, { color: language === "en" ? colors.gold : colors.mutedForeground }]}>
                English
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, language === "am" && { backgroundColor: colors.card, borderColor: colors.gold + "55" }]}
              onPress={() => setLanguage("am")}
              activeOpacity={0.8}
            >
              <Text style={[styles.langCode, { color: language === "am" ? colors.gold : colors.mutedForeground }]}>
                AM
              </Text>
              <Text style={[styles.segBtnText, { color: language === "am" ? colors.gold : colors.mutedForeground }]}>
                አማርኛ
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Notifications ── */}
        <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
          {t("notifications")}
        </Text>
        <View
          style={[styles.rowCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={[styles.rowIconWrap, { backgroundColor: colors.gold + "14" }]}>
            <Feather name="bell" size={16} color={colors.gold} />
          </View>
          <Text style={[styles.rowLabel, { color: colors.text }]}>{t("notifications")}</Text>
          <Switch
            value={notificationsOn}
            onValueChange={setNotificationsOn}
            trackColor={{ false: colors.border, true: colors.gold + "55" }}
            thumbColor={notificationsOn ? colors.gold : colors.mutedForeground}
            ios_backgroundColor={colors.border}
          />
        </View>

        {/* ── Legal ── */}
        <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
          {t("legal")}
        </Text>
        <View style={[styles.groupCard, { borderColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.groupRow, { backgroundColor: colors.card }]}
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <View style={[styles.rowIconWrap, { backgroundColor: colors.mutedForeground + "14" }]}>
              <Feather name="shield" size={15} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.rowLabel, { color: colors.text }]}>{t("privacyPolicy")}</Text>
            <Feather name="chevron-right" size={15} color={colors.mutedForeground} />
          </TouchableOpacity>
          <View style={[styles.groupDivider, { backgroundColor: colors.border }]} />
          <TouchableOpacity
            style={[styles.groupRow, { backgroundColor: colors.card }]}
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <View style={[styles.rowIconWrap, { backgroundColor: colors.mutedForeground + "14" }]}>
              <Feather name="file-text" size={15} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.rowLabel, { color: colors.text }]}>{t("termsOfService")}</Text>
            <Feather name="chevron-right" size={15} color={colors.mutedForeground} />
          </TouchableOpacity>
          <View style={[styles.groupDivider, { backgroundColor: colors.border }]} />
          <View style={[styles.groupRow, { backgroundColor: colors.card }]}>
            <View style={[styles.rowIconWrap, { backgroundColor: colors.mutedForeground + "14" }]}>
              <Feather name="info" size={15} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.rowLabel, { color: colors.text }]}>{t("appVersion")}</Text>
            <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>1.0.0</Text>
          </View>
        </View>

        {/* ── Account ── */}
        <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
          {t("account")}
        </Text>
        <TouchableOpacity
          style={[
            styles.logoutBtn,
            { borderColor: colors.destructive + "3A", backgroundColor: colors.destructive + "08" },
          ]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Feather name="log-out" size={17} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>{t("logout")}</Text>
        </TouchableOpacity>

        {/* ── Footer ── */}
        <View style={styles.footer}>
          <EtorikaLogo size={26} glowIntensity="low" />
          <Text style={[styles.footerBrand, { color: colors.gold }]}>ETORIKA</Text>
          <Text style={[styles.footerMade, { color: colors.mutedForeground }]}>
            MAYKOZEE
          </Text>
        </View>
      </ScrollView>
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
    letterSpacing: 0.3,
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 20,
    gap: 8,
  },
  profileCard: {
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 6,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 16,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: {
    fontSize: 20,
    fontWeight: "900",
    color: "#090909",
  },
  profileName: {
    fontSize: 16,
    fontWeight: "800",
  },
  profileEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  vipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  vipRowText: {
    fontSize: 13,
    fontWeight: "700",
    flex: 1,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginTop: 14,
    marginBottom: 4,
    marginLeft: 4,
  },
  segCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  segCardLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  segRow: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  segBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  segBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  langCode: {
    fontSize: 11,
    fontWeight: "900",
  },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  rowIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
  rowValue: {
    fontSize: 13,
    fontWeight: "500",
  },
  groupCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  groupDivider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 14,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "800",
  },
  footer: {
    alignItems: "center",
    gap: 6,
    marginTop: 32,
    paddingBottom: 8,
  },
  footerBrand: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 5,
  },
  footerMade: {
    fontSize: 9,
    letterSpacing: 4,
    fontWeight: "600",
    textTransform: "uppercase",
    opacity: 0.45,
  },
});
