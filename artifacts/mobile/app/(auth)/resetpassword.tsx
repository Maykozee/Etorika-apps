import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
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

export default function ResetPasswordScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = params.email ?? "";

  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [newTouched, setNewTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const backAnim = useRef(new Animated.Value(0)).current;
  const iconAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(26) }).current;
  const headAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(22) }).current;
  const formAnim = useRef({ op: new Animated.Value(0), ty: new Animated.Value(20) }).current;
  const successAnim = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0.8)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(backAnim, { toValue: 1, duration: 280, useNativeDriver: true }).start();
    Animated.stagger(70, [iconAnim, headAnim, formAnim].map(({ op, ty }) =>
      Animated.parallel([
        Animated.timing(op, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(ty, { toValue: 0, useNativeDriver: true, friction: 9, tension: 90 }),
      ])
    )).start();
  }, []);

  useEffect(() => {
    if (success) {
      Animated.parallel([
        Animated.timing(successAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(successScale, { toValue: 1, useNativeDriver: true, friction: 7, tension: 110 }),
      ]).start(() => {
        Animated.spring(checkScale, {
          toValue: 1,
          useNativeDriver: true,
          friction: 5,
          tension: 180,
        }).start();
      });
      // Auto-redirect to sign in after 3 seconds
      const t = setTimeout(() => router.replace("/(auth)/signin"), 3000);
      return () => clearTimeout(t);
    }
  }, [success]);

  const newPassState: ValidationState =
    newTouched || submitAttempted
      ? newPass.length >= 8 ? "valid" : "error"
      : "idle";

  const confirmPassState: ValidationState =
    confirmTouched || submitAttempted
      ? confirmPass.length > 0 && confirmPass === newPass
        ? "valid"
        : "error"
      : "idle";

  const canSubmit = newPass.length >= 8 && confirmPass === newPass;

  const handleReset = async () => {
    setSubmitAttempted(true);
    setNewTouched(true);
    setConfirmTouched(true);
    if (!canSubmit) return;

    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, friction: 6 }),
    ]).start();

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setLoading(false);
    setSuccess(true);
  };

  // ─── Success state ───────────────────────────────────────────────────────────
  if (success) {
    return (
      <View style={[styles.successContainer, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={["rgba(34,197,94,0.08)", "transparent"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.6 }}
          pointerEvents="none"
        />
        <Animated.View
          style={[
            styles.successCard,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius + 8,
              borderColor: colors.success + "40",
              opacity: successAnim,
              transform: [{ scale: successScale }],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.successCheckCircle,
              {
                backgroundColor: colors.success + "15",
                borderColor: colors.success + "50",
                transform: [{ scale: checkScale }],
              },
            ]}
          >
            <LinearGradient
              colors={[colors.success + "40", colors.success + "20"]}
              style={styles.successCheckInner}
            >
              <Feather name="check" size={32} color={colors.success} />
            </LinearGradient>
          </Animated.View>

          <Text style={[styles.successTitle, { color: colors.text }]}>Password Reset!</Text>
          <Text style={[styles.successDesc, { color: colors.mutedForeground }]}>
            Your password has been successfully updated. You can now sign in with your new password.
          </Text>

          <View style={[styles.successEmailBadge, { backgroundColor: colors.gold + "12", borderColor: colors.gold + "30" }]}>
            <Feather name="mail" size={13} color={colors.gold} />
            <Text style={[styles.successEmail, { color: colors.gold }]} numberOfLines={1}>
              {email}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.goSignInBtn}
            onPress={() => router.replace("/(auth)/signin")}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={["#C9A84C", "#F5C518"]}
              style={styles.goSignInGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.goSignInText}>Sign In Now</Text>
              <Feather name="arrow-right" size={16} color="#090909" />
            </LinearGradient>
          </TouchableOpacity>

          <Text style={[styles.redirectNote, { color: colors.mutedForeground }]}>
            Redirecting automatically in 3 seconds…
          </Text>
        </Animated.View>
      </View>
    );
  }

  // ─── Form ─────────────────────────────────────────────────────────────────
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
              <Feather name="lock" size={28} color={colors.gold} />
            </LinearGradient>
          </Animated.View>

          {/* Heading */}
          <Animated.View
            style={[styles.heading, { opacity: headAnim.op, transform: [{ translateY: headAnim.ty }] }]}
          >
            <Text style={[styles.title, { color: colors.text }]}>New password</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Create a strong password for{"\n"}
              <Text style={{ color: colors.gold, fontWeight: "700" }}>{email}</Text>
            </Text>
          </Animated.View>

          {/* Form */}
          <Animated.View
            style={[styles.form, { opacity: formAnim.op, transform: [{ translateY: formAnim.ty }] }]}
          >
            <PremiumInput
              label="New Password"
              icon="lock"
              placeholder="Min. 8 characters"
              value={newPass}
              onChangeText={(v) => { setNewPass(v); if (submitAttempted) setNewTouched(true); }}
              secureTextEntry
              showPasswordToggle
              validationState={newPassState}
              errorMessage={
                newPass.length === 0
                  ? "Password is required"
                  : "Password must be at least 8 characters"
              }
              returnKeyType="next"
            />

            {/* Password strength bars */}
            {newPass.length > 0 && (
              <View style={styles.strengthRow}>
                {[1, 2, 3, 4].map((seg) => {
                  const filled =
                    seg === 1 ? newPass.length >= 2
                    : seg === 2 ? newPass.length >= 5
                    : seg === 3 ? newPass.length >= 8
                    : newPass.length >= 12;
                  const barColor =
                    newPass.length < 5 ? colors.destructive
                    : newPass.length < 8 ? colors.warning
                    : colors.success;
                  return (
                    <View
                      key={seg}
                      style={[
                        styles.strengthBar,
                        { backgroundColor: filled ? barColor : colors.border },
                      ]}
                    />
                  );
                })}
                <Text style={[styles.strengthLabel, {
                  color: newPass.length < 5 ? colors.destructive
                    : newPass.length < 8 ? colors.warning : colors.success,
                }]}>
                  {newPass.length < 5 ? "Weak" : newPass.length < 8 ? "Fair" : "Strong"}
                </Text>
              </View>
            )}

            <PremiumInput
              label="Confirm Password"
              icon="check-circle"
              placeholder="Repeat your password"
              value={confirmPass}
              onChangeText={(v) => { setConfirmPass(v); if (submitAttempted) setConfirmTouched(true); }}
              secureTextEntry
              showPasswordToggle
              validationState={confirmPassState}
              errorMessage={
                confirmPass.length === 0
                  ? "Please confirm your password"
                  : "Passwords do not match"
              }
              returnKeyType="done"
              onSubmitEditing={handleReset}
            />

            {/* Requirements list */}
            <View style={[styles.requirementsBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius - 2 }]}>
              {[
                { label: "Minimum 8 characters", met: newPass.length >= 8 },
                { label: "Passwords match", met: confirmPass.length > 0 && confirmPass === newPass },
              ].map(({ label, met }) => (
                <View key={label} style={styles.reqRow}>
                  <Feather
                    name={met ? "check-circle" : "circle"}
                    size={13}
                    color={met ? colors.success : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.reqText,
                      { color: met ? colors.success : colors.mutedForeground },
                    ]}
                  >
                    {label}
                  </Text>
                </View>
              ))}
            </View>

            {/* Submit */}
            <Animated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                style={[styles.submitBtn, { opacity: loading ? 0.88 : 1 }]}
                onPress={handleReset}
                activeOpacity={0.88}
                disabled={loading}
              >
                <LinearGradient
                  colors={canSubmit || !submitAttempted ? ["#C9A84C", "#E8B84B", "#F5C518"] : ["#444", "#444"]}
                  style={styles.submitGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {loading ? (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator size="small" color="#090909" />
                      <Text style={styles.submitText}>Resetting Password…</Text>
                    </View>
                  ) : (
                    <View style={styles.loadingRow}>
                      <Text style={styles.submitText}>Reset Password</Text>
                      <Feather name="check" size={16} color="#090909" />
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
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
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    fontWeight: "400",
  },
  form: {
    gap: 14,
  },
  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: -6,
  },
  strengthBar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: "700",
    width: 40,
    marginLeft: 4,
  },
  requirementsBox: {
    padding: 12,
    borderWidth: 1,
    gap: 8,
  },
  reqRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  reqText: {
    fontSize: 12,
    fontWeight: "500",
  },
  submitBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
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
  // Success screen
  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
  },
  successCard: {
    width: "100%",
    padding: 28,
    borderWidth: 1,
    alignItems: "center",
    gap: 14,
    shadowColor: "#22C55E",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 12,
  },
  successCheckCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    overflow: "hidden",
    marginBottom: 4,
  },
  successCheckInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: {
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  successDesc: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    fontWeight: "400",
  },
  successEmailBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    maxWidth: "100%",
  },
  successEmail: {
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
  },
  goSignInBtn: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
  },
  goSignInGradient: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  goSignInText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#090909",
    letterSpacing: 0.4,
  },
  redirectNote: {
    fontSize: 11,
    fontWeight: "400",
    textAlign: "center",
    opacity: 0.7,
  },
});
