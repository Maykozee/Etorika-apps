import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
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
import { useApp } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

export default function OtpScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { login } = useApp();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email: string; isReset?: string }>();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const refs = useRef<Array<TextInput | null>>([]);

  const handleChange = (val: string, idx: number) => {
    const next = [...otp];
    next[idx] = val.replace(/[^0-9]/g, "");
    setOtp(next);
    if (val && idx < 5) refs.current[idx + 1]?.focus();
    if (!val && idx > 0) refs.current[idx - 1]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length < 6) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setLoading(false);
    if (params.isReset === "true") {
      router.replace("/(auth)/signin");
    } else {
      login({
        name: (params.email ?? "").split("@")[0] || "User",
        gmail: params.email ?? "",
        tiktokUsername: "@user",
        vipTier: "free",
        referralCode: "ETK" + Math.random().toString(36).substring(2, 7).toUpperCase(),
        followers: 0,
        following: 0,
      });
      router.replace("/(tabs)");
    }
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
          <Text style={[styles.title, { color: colors.text }]}>{t("enterOtp")}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {t("otpSent")}
          </Text>
          {params.email ? (
            <Text style={[styles.email, { color: colors.gold }]}>{params.email}</Text>
          ) : null}

          <View style={styles.otpRow}>
            {otp.map((digit, idx) => (
              <TextInput
                key={idx}
                ref={(r) => { refs.current[idx] = r; }}
                style={[
                  styles.otpBox,
                  {
                    backgroundColor: colors.input,
                    borderColor: digit ? colors.gold : colors.border,
                    color: colors.text,
                    borderRadius: colors.radius - 2,
                  },
                ]}
                maxLength={1}
                keyboardType="number-pad"
                value={digit}
                onChangeText={(v) => handleChange(v, idx)}
                keyboardAppearance="dark"
                textAlign="center"
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.verifyBtn}
            onPress={handleVerify}
            activeOpacity={0.85}
            disabled={loading || otp.join("").length < 6}
          >
            <LinearGradient
              colors={["#C9A84C", "#F5C518"]}
              style={styles.verifyGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.verifyText}>{loading ? "..." : t("verify")}</Text>
            </LinearGradient>
          </TouchableOpacity>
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
    lineHeight: 21,
  },
  email: {
    fontSize: 14,
    fontWeight: "700",
  },
  otpRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  otpBox: {
    width: 46,
    height: 56,
    borderWidth: 1.5,
    fontSize: 22,
    fontWeight: "700",
  },
  verifyBtn: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
  },
  verifyGradient: {
    paddingVertical: 15,
    alignItems: "center",
  },
  verifyText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#090909",
  },
});
