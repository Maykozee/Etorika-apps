import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PremiumInput, ValidationState } from "@/components/PremiumInput";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

export default function SignInScreen() {
  const colors = useColors();
  const { login } = useApp();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [passTouched, setPassTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // Entrance animations
  const logoAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(28) }).current;
  const headAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(24) }).current;
  const formAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(24) }).current;
  const footAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(16) }).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const sections = [logoAnim, headAnim, formAnim, footAnim];
    Animated.stagger(
      75,
      sections.map(({ op, ty }) =>
        Animated.parallel([
          Animated.timing(op, { toValue: 1, duration: 420, useNativeDriver: true }),
          Animated.spring(ty, { toValue: 0, useNativeDriver: true, friction: 9, tension: 90 }),
        ])
      )
    ).start();
  }, []);

  const emailState: ValidationState =
    emailTouched || submitAttempted
      ? isValidEmail(email)
        ? "valid"
        : "error"
      : "idle";

  const passState: ValidationState =
    passTouched || submitAttempted
      ? password.length >= 8
        ? "valid"
        : "error"
      : "idle";

  const canSubmit = isValidEmail(email) && password.length >= 8;

  const handleSignIn = async () => {
    setSubmitAttempted(true);
    setEmailTouched(true);
    setPassTouched(true);
    if (!canSubmit) return;

    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, friction: 6 }),
    ]).start();

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1300));
    login({
      name: email.split("@")[0] || "User",
      gmail: email,
      tiktokUsername: "@user",
      vipTier: "free",
      referralCode: "ETK" + Math.random().toString(36).substring(2, 7).toUpperCase(),
      followers: 0,
      following: 0,
    });
    setLoading(false);
    router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Background gradient */}
      <LinearGradient
        colors={["rgba(201,168,76,0.07)", "transparent", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.45 }}
        pointerEvents="none"
      />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo mark */}
        <Animated.View
          style={[styles.logoArea, { opacity: logoAnim.op, transform: [{ translateY: logoAnim.ty }] }]}
        >
          <LinearGradient
            colors={["#C9A84C", "#F5C518"]}
            style={styles.logoRing}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={[styles.logoInner, { backgroundColor: colors.background }]}>
              <Text style={[styles.logoLetter, { color: colors.gold }]}>E</Text>
            </View>
          </LinearGradient>
          <Text style={[styles.brandName, { color: colors.gold }]}>ETORIKA</Text>
        </Animated.View>

        {/* Heading */}
        <Animated.View
          style={[styles.heading, { opacity: headAnim.op, transform: [{ translateY: headAnim.ty }] }]}
        >
          <Text style={[styles.title, { color: colors.text }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Sign in to continue growing your audience
          </Text>
        </Animated.View>

        {/* Form */}
        <Animated.View
          style={[styles.form, { opacity: formAnim.op, transform: [{ translateY: formAnim.ty }] }]}
        >
          <PremiumInput
            label="Gmail Address"
            icon="mail"
            placeholder="you@gmail.com"
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              if (submitAttempted) setEmailTouched(true);
            }}
            keyboardType="email-address"
            validationState={emailState}
            errorMessage="Please enter a valid Gmail address"
            returnKeyType="next"
            onSubmitEditing={() => setEmailTouched(true)}
          />

          <PremiumInput
            label="Password"
            icon="lock"
            placeholder="Min. 8 characters"
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              if (submitAttempted) setPassTouched(true);
            }}
            secureTextEntry
            showPasswordToggle
            validationState={passState}
            errorMessage={
              password.length === 0
                ? "Password is required"
                : "Password must be at least 8 characters"
            }
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
          />

          <TouchableOpacity
            onPress={() => router.push("/(auth)/forgot")}
            style={styles.forgotRow}
            activeOpacity={0.7}
          >
            <Text style={[styles.forgotText, { color: colors.gold }]}>Forgot password?</Text>
          </TouchableOpacity>

          {/* Submit button */}
          <Animated.View style={{ transform: [{ scale: btnScale }] }}>
            <TouchableOpacity
              style={[styles.submitBtn, { opacity: loading ? 0.85 : 1 }]}
              onPress={handleSignIn}
              activeOpacity={0.88}
              disabled={loading}
            >
              <LinearGradient
                colors={canSubmit || !submitAttempted ? ["#C9A84C", "#E8B84B", "#F5C518"] : ["#555", "#555"]}
                style={styles.submitGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color="#090909" />
                    <Text style={styles.submitText}>Signing In…</Text>
                  </View>
                ) : (
                  <View style={styles.loadingRow}>
                    <Text style={styles.submitText}>Sign In</Text>
                    <Feather name="arrow-right" size={16} color="#090909" />
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* Footer */}
        <Animated.View
          style={[styles.footer, { opacity: footAnim.op, transform: [{ translateY: footAnim.ty }] }]}
        >
          <View style={[styles.dividerRow]}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.mutedForeground }]}>
              Don't have an account?
            </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/signup")} activeOpacity={0.7}>
              <Text style={[styles.switchLink, { color: colors.gold }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 26,
    gap: 32,
  },
  logoArea: {
    alignItems: "center",
    gap: 10,
  },
  logoRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 2.5,
  },
  logoInner: {
    flex: 1,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  logoLetter: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -1,
  },
  brandName: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 5,
  },
  heading: {
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 0.3,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    fontWeight: "400",
  },
  form: {
    gap: 16,
  },
  forgotRow: {
    alignSelf: "flex-end",
    marginTop: -4,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "600",
  },
  submitBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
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
    color: "#090909",
    letterSpacing: 0.4,
  },
  footer: {
    gap: 18,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: "500",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    alignItems: "center",
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: "400",
  },
  switchLink: {
    fontSize: 14,
    fontWeight: "800",
  },
});
