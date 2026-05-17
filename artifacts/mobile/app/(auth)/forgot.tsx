import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EtorikaLogo } from "@/components/EtorikaLogo";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function ForgotScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!email) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSent(true);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.content}>
          <EtorikaLogo size={56} />
          <Text style={[styles.title, { color: colors.text }]}>{t("forgotPassword")}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Enter your Gmail address to receive a reset code.
          </Text>

          {sent ? (
            <View style={[styles.sentCard, { backgroundColor: colors.success + "15", borderColor: colors.success + "44", borderRadius: colors.radius }]}>
              <Feather name="check-circle" size={28} color={colors.success} />
              <Text style={[styles.sentTitle, { color: colors.success }]}>Code Sent!</Text>
              <Text style={[styles.sentDesc, { color: colors.mutedForeground }]}>
                Check your email inbox for the reset code.
              </Text>
              <TouchableOpacity
                style={styles.otpBtn}
                onPress={() => router.push({ pathname: "/(auth)/otp", params: { email, isReset: "true" } })}
                activeOpacity={0.85}
              >
                <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.otpGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  <Text style={styles.otpText}>{t("verify")}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View
                style={[styles.inputWrapper, { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius }]}
              >
                <Feather name="mail" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder={t("email")}
                  placeholderTextColor={colors.mutedForeground}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  keyboardAppearance="dark"
                />
              </View>
              <TouchableOpacity style={styles.sendBtn} onPress={handleSend} activeOpacity={0.85} disabled={loading}>
                <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.sendGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  <Text style={styles.sendText}>{loading ? "..." : t("sendCode")}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  backBtn: {
    alignSelf: "flex-start",
    marginBottom: 32,
    padding: 4,
  },
  content: {
    alignItems: "center",
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 52,
    width: "100%",
    marginTop: 8,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  sendBtn: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
  },
  sendGradient: {
    paddingVertical: 15,
    alignItems: "center",
  },
  sendText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#090909",
  },
  sentCard: {
    width: "100%",
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  sentTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  sentDesc: {
    fontSize: 14,
    textAlign: "center",
  },
  otpBtn: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 8,
  },
  otpGradient: {
    paddingVertical: 13,
    alignItems: "center",
  },
  otpText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#090909",
  },
});
