import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PremiumInput, ValidationState } from "@/components/PremiumInput";
import { useColors } from "@/hooks/useColors";

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

export default function ForgotScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const backAnim = useRef(new Animated.Value(0)).current;
  const iconAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(28) }).current;
  const headAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(22) }).current;
  const formAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(20) }).current;
  const sentAnim = useRef(new Animated.Value(0)).current;
  const sentScale = useRef(new Animated.Value(0.88)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(backAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    Animated.stagger(
      75,
      [iconAnim, headAnim, formAnim].map(({ op, ty }) =>
        Animated.parallel([
          Animated.timing(op, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.spring(ty, { toValue: 0, useNativeDriver: true, friction: 9, tension: 90 }),
        ])
      )
    ).start();
  }, []);

  useEffect(() => {
    if (sent) {
      Animated.parallel([
        Animated.timing(sentAnim, { toValue: 1, duration: 320, useNativeDriver: true }),
        Animated.spring(sentScale, { toValue: 1, useNativeDriver: true, friction: 7, tension: 110 }),
      ]).start();
    }
  }, [sent]);

  const emailState: ValidationState =
    touched || submitAttempted
      ? isValidEmail(email) ? "valid" : "error"
      : "idle";

  const handleSend = async () => {
    setSubmitAttempted(true);
    setTouched(true);
    if (!isValidEmail(email)) return;

    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, friction: 6 }),
    ]).start();

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1400));
    setLoading(false);
    setSent(true);
  };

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
        {/* Back button */}
        <Animated.View style={{ opacity: backAnim }}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.back()}
            activeOpacity={0.75}
          >
            <Feather name="arrow-left" size={18} color={colors.text} />
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.scrollContent}>
          {/* Icon */}
          <Animated.View
            style={[styles.iconSection, { opacity: iconAnim.op, transform: [{ translateY: iconAnim.ty }] }]}
          >
            <LinearGradient
              colors={["rgba(201,168,76,0.18)", "rgba(201,168,76,0.06)"]}
              style={[styles.iconCircle, { borderColor: colors.gold + "44" }]}
            >
              <Feather name="mail" size={28} color={colors.gold} />
            </LinearGradient>
          </Animated.View>

          {/* Heading */}
          <Animated.View
            style={[styles.heading, { opacity: headAnim.op, transform: [{ translateY: headAnim.ty }] }]}
          >
            <Text style={[styles.title, { color: colors.text }]}>Forgot password?</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Enter your Gmail address and we will send you a 6-digit verification code.
            </Text>
          </Animated.View>

          {/* Form / Sent state */}
          {!sent ? (
            <Animated.View
              style={[styles.form, { opacity: formAnim.op, transform: [{ translateY: formAnim.ty }] }]}
            >
              <PremiumInput
                label="Gmail Address"
                icon="mail"
                placeholder="you@gmail.com"
                value={email}
                onChangeText={(v) => { setEmail(v); if (submitAttempted) setTouched(true); }}
                keyboardType="email-address"
                validationState={emailState}
                errorMessage="Please enter a valid Gmail address"
                returnKeyType="done"
                onSubmitEditing={handleSend}
                autoFocus={false}
              />

              <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                <TouchableOpacity
                  style={[styles.sendBtn, { opacity: loading ? 0.88 : 1 }]}
                  onPress={handleSend}
                  activeOpacity={0.88}
                  disabled={loading}
                >
                  <LinearGradient
                    colors={
                      isValidEmail(email) || !submitAttempted
                        ? ["#C9A84C", "#E8B84B", "#F5C518"]
                        : ["#444", "#444"]
                    }
                    style={styles.sendGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {loading ? (
                      <View style={styles.loadingRow}>
                        <ActivityIndicator size="small" color="#090909" />
                        <Text style={styles.sendText}>Sending Code…</Text>
                      </View>
                    ) : (
                      <View style={styles.loadingRow}>
                        <Text style={styles.sendText}>Send Reset Code</Text>
                        <Feather name="send" size={15} color="#090909" />
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <TouchableOpacity
                style={styles.backToSignIn}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Text style={[styles.backToSignInText, { color: colors.mutedForeground }]}>
                  Back to{" "}
                  <Text style={{ color: colors.gold, fontWeight: "700" }}>Sign In</Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ) : (
            <Animated.View
              style={[
                styles.sentCard,
                {
                  backgroundColor: colors.success + "10",
                  borderColor: colors.success + "40",
                  borderRadius: colors.radius + 4,
                  opacity: sentAnim,
                  transform: [{ scale: sentScale }],
                },
              ]}
            >
              <View style={[styles.sentIconWrap, { backgroundColor: colors.success + "18" }]}>
                <Feather name="check-circle" size={28} color={colors.success} />
              </View>
              <Text style={[styles.sentTitle, { color: colors.success }]}>Code Sent!</Text>
              <Text style={[styles.sentDesc, { color: colors.mutedForeground }]}>
                A 6-digit code was sent to
              </Text>
              <Text style={[styles.sentEmail, { color: colors.text }]}>{email}</Text>
              <TouchableOpacity
                style={styles.otpBtn}
                onPress={() =>
                  router.push({ pathname: "/(auth)/otp", params: { email, isReset: "true" } })
                }
                activeOpacity={0.88}
              >
                <LinearGradient
                  colors={["#C9A84C", "#F5C518"]}
                  style={styles.otpGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.otpText}>Enter Verification Code</Text>
                  <Feather name="arrow-right" size={15} color="#090909" />
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => { setSent(false); setEmail(""); setSubmitAttempted(false); setTouched(false); }}
                activeOpacity={0.7}
              >
                <Text style={[styles.resendLink, { color: colors.mutedForeground }]}>
                  Wrong email?{" "}
                  <Text style={{ color: colors.gold }}>Try again</Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          )}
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
    marginBottom: 28,
  },
  scrollContent: {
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
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0.2,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    fontWeight: "400",
    paddingHorizontal: 8,
  },
  form: {
    gap: 16,
  },
  sendBtn: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
  sendGradient: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sendText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#090909",
    letterSpacing: 0.3,
  },
  backToSignIn: {
    alignSelf: "center",
    paddingVertical: 4,
  },
  backToSignInText: {
    fontSize: 14,
    fontWeight: "400",
  },
  sentCard: {
    padding: 24,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
  sentIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  sentTitle: {
    fontSize: 22,
    fontWeight: "900",
  },
  sentDesc: {
    fontSize: 14,
    fontWeight: "400",
  },
  sentEmail: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: -4,
  },
  otpBtn: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 6,
  },
  otpGradient: {
    paddingVertical: 14,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  otpText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#090909",
  },
  resendLink: {
    fontSize: 13,
    fontWeight: "400",
    marginTop: 2,
  },
});
