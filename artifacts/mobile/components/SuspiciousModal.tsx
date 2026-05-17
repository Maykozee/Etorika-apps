import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

interface SuspiciousModalProps {
  visible: boolean;
  onDismiss: () => void;
}

export function SuspiciousModal({ visible, onDismiss }: SuspiciousModalProps) {
  const colors = useColors();
  const { t } = useLanguage();

  return (
    <Modal transparent animationType="fade" visible={visible} statusBarTranslucent>
      <View style={styles.overlay}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius + 4,
              borderColor: colors.destructive + "44",
            },
          ]}
        >
          <View style={[styles.iconWrapper, { backgroundColor: colors.destructive + "15" }]}>
            <Feather name="alert-triangle" size={32} color={colors.destructive} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{t("suspiciousActivity")}</Text>
          <Text style={[styles.desc, { color: colors.mutedForeground }]}>{t("suspiciousDesc")}</Text>
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.dismissBtn, { borderColor: colors.border }]}
              onPress={onDismiss}
              activeOpacity={0.75}
            >
              <Text style={[styles.dismissText, { color: colors.mutedForeground }]}>{t("dismiss")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tryBtn} onPress={onDismiss} activeOpacity={0.8}>
              <LinearGradient
                colors={["#C9A84C", "#F5C518"]}
                style={styles.tryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.tryText}>{t("tryAgain")}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  container: {
    width: "100%",
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    gap: 14,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 4,
  },
  dismissBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  dismissText: {
    fontSize: 14,
    fontWeight: "600",
  },
  tryBtn: {
    flex: 1,
    borderRadius: 10,
    overflow: "hidden",
  },
  tryGradient: {
    paddingVertical: 12,
    alignItems: "center",
  },
  tryText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#090909",
  },
});
