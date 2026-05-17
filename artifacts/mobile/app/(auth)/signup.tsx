import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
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

export default function SignUpScreen() {
  const colors = useColors();
  const { t } = useLanguage();
  const { login } = useApp();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!name || !email || !password) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    router.push({ pathname: "/(auth)/otp", params: { email } });
  };

  const InputRow = ({
    icon,
    placeholder,
    value,
    onChangeText,
    keyboardType = "default",
    secure = false,
    showToggle = false,
    onToggle,
    showPass: sp = false,
  }: {
    icon: string;
    placeholder: string;
    value: string;
    onChangeText: (v: string) => void;
    keyboardType?: any;
    secure?: boolean;
    showToggle?: boolean;
    onToggle?: () => void;
    showPass?: boolean;
  }) => (
    <View
      style={[
        styles.inputWrapper,
        { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius },
      ]}
    >
      <Feather name={icon as any} size={16} color={colors.mutedForeground} style={styles.inputIcon} />
      <TextInput
        style={[styles.input, { color: colors.text }]}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        keyboardType={keyboardType}
        secureTextEntry={secure && !sp}
        keyboardAppearance="dark"
      />
      {showToggle && (
        <TouchableOpacity onPress={onToggle} style={styles.eyeBtn}>
          <Feather name={sp ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <EtorikaLogo size={56} />
          <Text style={[styles.title, { color: colors.text }]}>{t("createAccount")}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Join ETORIKA & start growing
          </Text>
        </View>

        <View style={styles.form}>
          <InputRow
            icon="user"
            placeholder={t("name")}
            value={name}
            onChangeText={setName}
          />
          <InputRow
            icon="mail"
            placeholder={t("email")}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <InputRow
            icon="at-sign"
            placeholder={t("tiktokUsername")}
            value={tiktok}
            onChangeText={setTiktok}
          />
          <InputRow
            icon="lock"
            placeholder={t("password")}
            value={password}
            onChangeText={setPassword}
            secure
            showToggle
            onToggle={() => setShowPass(!showPass)}
            showPass={showPass}
          />

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSignUp}
            activeOpacity={0.85}
            disabled={loading}
          >
            <LinearGradient
              colors={["#C9A84C", "#F5C518"]}
              style={styles.submitGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.submitText}>{loading ? "..." : t("continueBtn")}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.mutedForeground }]}>{t("alreadyHaveAccount")}</Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={[styles.switchLink, { color: colors.gold }]}>{t("signIn")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    gap: 28,
  },
  header: {
    alignItems: "center",
    gap: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "400",
  },
  form: {
    gap: 12,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  eyeBtn: {
    padding: 4,
  },
  submitBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 8,
  },
  submitGradient: {
    paddingVertical: 15,
    alignItems: "center",
  },
  submitText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#090909",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  switchLabel: {
    fontSize: 14,
  },
  switchLink: {
    fontSize: 14,
    fontWeight: "700",
  },
});
