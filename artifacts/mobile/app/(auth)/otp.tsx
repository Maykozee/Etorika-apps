import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const colors = useColors();
  const { login } = useApp();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string; tiktok?: string; isReset?: string }>();

  const isReset = params.isReset === "true";
  const email = params.email ?? "";
  const tiktok = params.tiktok ?? "@user";

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendCountdown, setResendCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<Array<TextInput | null>>([]);

  const backAnim = useRef(new Animated.Value(0)).current;
  const iconAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(24) }).current;
  const headAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(20) }).current;
  const boxesAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(20) }).current;
  const btnAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(16) }).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const errorShake = useRef(new Animated.Value(0)).current;

  const boxScales = useRef(Array.from({ length: OTP_LENGTH }, () => new Animated.Value(1))).current;

  // Entrance
  useEffect(() => {
    Animated.timing(backAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    Animated.stagger(70, [iconAnim, headAnim, boxesAnim, btnAnim].map(({ op, ty }) =>
      Animated.parallel([
        Animated.timing(op, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(ty, { toValue: 0, useNativeDriver: true, friction: 9, tension: 90 }),
      ])
    )).start();

    // Focus first box
    setTimeout(() => inputRefs.current[0]?.focus(), 500);
  }, []);

  // Resend countdown
  useEffect(() => {
    if (resendCountdown <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setResendCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCountdown]);

  const shakeError = useCallback(() => {
    Animated.sequence([
      Animated.timing(errorShake, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 6, duration: 55, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: -6, duration: 55, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }, [errorShake]);

  const handleChange = (val: string, idx: number) => {
    const clean = val.replace(/[^0-9]/g, "").slice(0, 1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setError("");

    // Bounce animation on fill
    if (clean) {
      Animated.sequence([
        Animated.spring(boxScales[idx], { toValue: 1.12, useNativeDriver: true, friction: 6 }),
        Animated.spring(boxScales[idx], { toValue: 1, useNativeDriver: true, friction: 8 }),
      ]).start();
    }

    if (clean && idx < OTP_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
    // Auto-verify when last digit filled
    if (clean && idx === OTP_LENGTH - 1) {
      const code = [...next].join("");
      if (code.length === OTP_LENGTH) triggerVerify(code);
    }
  };

  const handleKeyPress = (e: any, idx: number) => {
    if (e.nativeEvent.key === "Backspace" && !digits[idx] && idx > 0) {
      const next = [...digits];
      next[idx - 1] = "";
      setDigits(next);
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const triggerVerify = async (code: string) => {
    if (loading) return;
    setLoading(true);
    setError("");
    await new Promise((r) => setTimeout(r, 1600));
    setLoading(false);

    // Mock: accept any 6-digit code
    if (isReset) {
      router.push({ pathname: "/(auth)/resetpassword", params: { email } });
    } else {
      login({
        name: email.split("@")[0] || "User",
        gmail: email,
        tiktokUsername: tiktok.startsWith("@") ? tiktok : "@" + tiktok,
        vipTier: "free",
        referralCode: "ETK" + Math.random().toString(36).substring(2, 7).toUpperCase(),
        followers: 0,
        following: 0,
      });
      router.replace("/(tabs)");
    }
  };

  const handleVerify = () => {
    const code = digits.join("");
    if (code.length < OTP_LENGTH) {
      setError("Please enter the complete 6-digit code.");
      shakeError();
      return;
    }
    triggerVerify(code);
  };

  const handleResend = async () => {
    if (!canResend) return;
    setDigits(Array(OTP_LENGTH).fill(""));
    setError("");
    setCanResend(false);
    setResendCountdown(60);
    inputRefs.current[0]?.focus();
  };

  const filledCount = digits.filter(Boolean).length;
  const isComplete = filledCount === OTP_LENGTH;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={["rgba(201,168,76,0.06)", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        pointerEvents="none"
      />

      <View style={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}>
        {/* Back */}
        <Animated.View style={{ opacity: backAnim }}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.back()}
            activeOpacity={0.75}
          >
            <Feather name="arrow-left" size={18} color={colors.text} />
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.content}>
          {/* Icon */}
          <Animated.View
            style={[styles.iconSection, { opacity: iconAnim.op, transform: [{ translateY: iconAnim.ty }] }]}
          >
            <LinearGradient
              colors={["rgba(201,168,76,0.18)", "rgba(201,168,76,0.06)"]}
              style={[styles.iconCircle, { borderColor: colors.gold + "44" }]}
            >
              <Feather name="message-square" size={28} color={colors.gold} />
            </LinearGradient>
          </Animated.View>

          {/* Heading */}
          <Animated.View
            style={[styles.heading, { opacity: headAnim.op, transform: [{ translateY: headAnim.ty }] }]}
          >
            <Text style={[styles.title, { color: colors.text }]}>
              {isReset ? "Verify Identity" : "Verify Email"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Enter the 6-digit code sent to
            </Text>
            <Text style={[styles.emailText, { color: colors.gold }]} numberOfLines={1}>
              {email}
            </Text>
          </Animated.View>

          {/* OTP Boxes */}
          <Animated.View
            style={[styles.boxesSection, { opacity: boxesAnim.op, transform: [{ translateY: boxesAnim.ty }] }]}
          >
            <Animated.View
              style={[styles.otpRow, { transform: [{ translateX: errorShake }] }]}
            >
              {digits.map((digit, idx) => {
                const isFilled = digit !== "";
                return (
                  <Animated.View
                    key={idx}
                    style={[{ transform: [{ scale: boxScales[idx] }] }]}
                  >
                    <TextInput
                      ref={(r) => { inputRefs.current[idx] = r; }}
                      style={[
                        styles.otpBox,
                        {
                          backgroundColor: isFilled ? colors.gold + "14" : colors.input,
                          borderColor: error
                            ? colors.destructive
                            : isFilled
                            ? colors.gold
                            : colors.border,
                          borderWidth: isFilled || error ? 2 : 1,
                          color: isFilled ? colors.gold : colors.text,
                          borderRadius: colors.radius - 2,
                        },
                      ]}
                      maxLength={1}
                      keyboardType="number-pad"
                      value={digit}
                      onChangeText={(v) => handleChange(v, idx)}
                      onKeyPress={(e) => handleKeyPress(e, idx)}
                      keyboardAppearance="dark"
                      textAlign="center"
                      editable={!loading}
                      caretHidden
                    />
                  </Animated.View>
                );
              })}
            </Animated.View>

            {/* Error message */}
            {error ? (
              <Text style={[styles.errorMsg, { color: colors.destructive }]}>
                {error}
              </Text>
            ) : (
              <Text style={[styles.hint, { color: colors.mutedForeground }]}>
                {filledCount}/{OTP_LENGTH} digits entered
              </Text>
            )}
          </Animated.View>

          {/* Verify button */}
          <Animated.View
            style={[
              styles.btnSection,
              { opacity: btnAnim.op, transform: [{ translateY: btnAnim.ty }, { scale: btnScale }] },
            ]}
          >
            <TouchableOpacity
              style={[styles.verifyBtn, { opacity: loading ? 0.88 : 1 }]}
              onPress={handleVerify}
              activeOpacity={0.88}
              disabled={loading}
            >
              <LinearGradient
                colors={isComplete ? ["#C9A84C", "#E8B84B", "#F5C518"] : ["#333", "#333"]}
                style={styles.verifyGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={isComplete ? "#090909" : "#888"} />
                    <Text style={[styles.verifyText, { color: isComplete ? "#090909" : "#888" }]}>
                      Verifying…
                    </Text>
                  </View>
                ) : (
                  <View style={styles.loadingRow}>
                    <Feather
                      name="shield"
                      size={16}
                      color={isComplete ? "#090909" : "#666"}
                    />
                    <Text
                      style={[
                        styles.verifyText,
                        { color: isComplete ? "#090909" : "#666" },
                      ]}
                    >
                      Verify Code
                    </Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Resend */}
            <View style={styles.resendRow}>
              <Text style={[styles.resendLabel, { color: colors.mutedForeground }]}>
                Didn't receive the code?{" "}
              </Text>
              {canResend ? (
                <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
                  <Text style={[styles.resendBtn, { color: colors.gold }]}>Resend</Text>
                </TouchableOpacity>
              ) : (
                <Text style={[styles.resendTimer, { color: colors.mutedForeground }]}>
                  Resend in {resendCountdown}s
                </Text>
              )}
            </View>
          </Animated.View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 26,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  content: {
    gap: 28,
  },
  iconSection: {
    alignItems: "center",
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "400",
  },
  emailText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  boxesSection: {
    alignItems: "center",
    gap: 12,
  },
  otpRow: {
    flexDirection: "row",
    gap: 10,
  },
  otpBox: {
    width: 46,
    height: 58,
    fontSize: 24,
    fontWeight: "800",
  },
  errorMsg: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  hint: {
    fontSize: 12,
    fontWeight: "500",
  },
  btnSection: {
    gap: 16,
  },
  verifyBtn: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
  verifyGradient: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  verifyText: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  resendRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  resendLabel: {
    fontSize: 13,
    fontWeight: "400",
  },
  resendBtn: {
    fontSize: 13,
    fontWeight: "800",
  },
  resendTimer: {
    fontSize: 13,
    fontWeight: "600",
  },
});
