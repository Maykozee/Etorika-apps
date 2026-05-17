import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface SuspiciousModalProps {
  visible: boolean;
  abuseCount?: number;
  onDismiss: () => void;
  onTryAgain: () => void;
}

export function SuspiciousModal({ visible, abuseCount = 0, onDismiss, onTryAgain }: SuspiciousModalProps) {
  const colors = useColors();

  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.85)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const iconPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      overlayOpacity.setValue(0);
      cardScale.setValue(0.85);

      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, friction: 7, tension: 130 }),
      ]).start();

      // Shake the icon
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true, easing: Easing.linear }),
        Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true, easing: Easing.linear }),
        Animated.timing(shakeAnim, { toValue: 5, duration: 60, useNativeDriver: true, easing: Easing.linear }),
        Animated.timing(shakeAnim, { toValue: -5, duration: 60, useNativeDriver: true, easing: Easing.linear }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true, easing: Easing.linear }),
      ]).start();

      // Subtle pulse on icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(iconPulse, { toValue: 1.12, duration: 800, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
          Animated.timing(iconPulse, { toValue: 1, duration: 800, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        ])
      ).start();
    }
  }, [visible]);

  const isRepeatedAbuse = abuseCount >= 2;

  return (
    <Modal transparent animationType="none" visible={visible} statusBarTranslucent>
      <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius + 6,
              borderColor: colors.destructive + "50",
              transform: [{ scale: cardScale }],
            },
          ]}
        >
          {/* Warning stripe */}
          <LinearGradient
            colors={[colors.destructive + "22", "transparent"]}
            style={styles.warningStripe}
          />

          {/* Icon */}
          <Animated.View
            style={[
              styles.iconWrapper,
              {
                backgroundColor: colors.destructive + "18",
                borderColor: colors.destructive + "40",
                transform: [
                  { translateX: shakeAnim },
                  { scale: iconPulse },
                ],
              },
            ]}
          >
            <Feather name="alert-triangle" size={30} color={colors.destructive} />
          </Animated.View>

          <Text style={[styles.title, { color: colors.text }]}>
            {isRepeatedAbuse ? "Repeated Violation" : "Suspicious Activity"}
          </Text>

          <Text style={[styles.desc, { color: colors.mutedForeground }]}>
            {isRepeatedAbuse
              ? "We have detected repeated fast returns. Please allow enough time to complete the task before claiming your reward."
              : "We could not verify your engagement.\nPlease complete the TikTok task correctly before claiming rewards."}
          </Text>

          {/* Tip box */}
          <View style={[styles.tipBox, { backgroundColor: colors.gold + "10", borderColor: colors.gold + "30" }]}>
            <Feather name="info" size={13} color={colors.gold} />
            <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
              {abuseCount === 0
                ? "Spend at least a few seconds on TikTok before returning."
                : "Multiple violations may result in task restrictions."}
            </Text>
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.dismissBtn, { borderColor: colors.border }]}
              onPress={onDismiss}
              activeOpacity={0.75}
            >
              <Text style={[styles.dismissText, { color: colors.mutedForeground }]}>Dismiss</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tryBtn} onPress={onTryAgain} activeOpacity={0.8}>
              <LinearGradient
                colors={["#C9A84C", "#F5C518"]}
                style={styles.tryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Feather name="rotate-ccw" size={13} color="#090909" />
                <Text style={styles.tryText}>Try Again</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.82)",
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
    overflow: "hidden",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 16,
  },
  warningStripe: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  iconWrapper: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 0.2,
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  tipBox: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    width: "100%",
  },
  tipText: {
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 4,
  },
  dismissBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  dismissText: {
    fontSize: 14,
    fontWeight: "600",
  },
  tryBtn: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  tryGradient: {
    paddingVertical: 13,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  tryText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#090909",
  },
});
