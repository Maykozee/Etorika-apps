import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useLanguage } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";

interface PaymentMethodCardProps {
  name: string;
  address: string;
  icon: string;
  color: string;
}

export function PaymentMethodCard({ name, address, icon, color }: PaymentMethodCardProps) {
  const colors = useColors();
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(address);
    setCopied(true);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTimeout(() => setCopied(false), 2000);
  };

  const shortAddress =
    address.length > 20 ? address.substring(0, 10) + "..." + address.slice(-8) : address;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={[styles.iconBox, { backgroundColor: color + "18" }]}>
          <Feather name={icon as any} size={18} color={color} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          <Text style={[styles.address, { color: colors.mutedForeground }]}>{shortAddress}</Text>
        </View>
        <TouchableOpacity
          style={[styles.copyBtn, { borderColor: copied ? colors.success + "44" : colors.border }]}
          onPress={handleCopy}
          activeOpacity={0.7}
        >
          <Feather name={copied ? "check" : "copy"} size={14} color={copied ? colors.success : colors.mutedForeground} />
          <Text style={[styles.copyText, { color: copied ? colors.success : colors.mutedForeground }]}>
            {copied ? t("copy") : t("copyAddress")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  address: {
    fontSize: 12,
    fontWeight: "400",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  copyText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
