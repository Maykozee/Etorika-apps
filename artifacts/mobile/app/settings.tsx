import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const { logout } = useApp();
  const insets = useSafeAreaInsets();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleLogout = () => {
    Alert.alert(t("logout"), "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: t("logout"),
        style: "destructive",
        onPress: () => {
          logout();
          router.replace("/(auth)/signin");
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Custom Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t("settings")}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Appearance */}
        <View>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Appearance</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
              <Feather name={isDark ? "moon" : "sun"} size={18} color={colors.gold} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                {isDark ? t("darkMode") : t("lightMode")}
              </Text>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.muted, true: colors.gold + "88" }}
                thumbColor={isDark ? colors.gold : colors.mutedForeground}
              />
            </View>
            <View style={styles.row}>
              <Feather name="globe" size={18} color={colors.gold} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>{t("language")}</Text>
              <View style={styles.langToggle}>
                {(["en", "am"] as const).map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.langBtn,
                      {
                        backgroundColor: language === lang ? colors.gold : colors.muted,
                        borderRadius: 8,
                      },
                    ]}
                    onPress={() => setLanguage(lang)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.langText, { color: language === lang ? "#090909" : colors.mutedForeground }]}>
                      {lang === "en" ? "EN" : "አማ"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Notifications */}
        <View>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Preferences</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
              <Feather name="bell" size={18} color={colors.gold} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>{t("notifications")}</Text>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: colors.muted, true: colors.gold + "88" }}
                thumbColor={notificationsEnabled ? colors.gold : colors.mutedForeground}
              />
            </View>
            <TouchableOpacity style={styles.row} activeOpacity={0.7}>
              <Feather name="shield" size={18} color={colors.gold} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>{t("privacy")}</Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Account */}
        <View>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Account</Text>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <TouchableOpacity style={styles.row} onPress={handleLogout} activeOpacity={0.7}>
              <Feather name="log-out" size={18} color={colors.destructive} />
              <Text style={[styles.rowLabel, { color: colors.destructive }]}>{t("logout")}</Text>
              <Feather name="chevron-right" size={16} color={colors.destructive + "88"} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerApp, { color: colors.gold }]}>ETORIKA</Text>
          <Text style={[styles.footerVersion, { color: colors.mutedForeground }]}>Version 1.0.0</Text>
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
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 4,
    width: 36,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 20,
    gap: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 8,
    marginLeft: 4,
  },
  section: {
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 14,
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  langToggle: {
    flexDirection: "row",
    gap: 4,
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  langText: {
    fontSize: 13,
    fontWeight: "700",
  },
  footer: {
    alignItems: "center",
    gap: 4,
    paddingTop: 8,
  },
  footerApp: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 4,
  },
  footerVersion: {
    fontSize: 12,
    fontWeight: "400",
  },
});
