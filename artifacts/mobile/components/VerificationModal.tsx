import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W } = Dimensions.get("window");

interface Step {
  label: string;
  duration: number;
}

interface VerificationModalProps {
  visible: boolean;
  taskType: "follow" | "like" | "repost";
  reward: number;
  onSuccess: () => void;
  onFail: () => void;
}

const STEP_LABELS = [
  "Checking task...",
  "Validating engagement...",
  "Syncing activity...",
];

function buildSteps(totalMs: number): Step[] {
  // Distribute totalMs across 3 steps with slight randomness
  const base = totalMs / 3;
  const jitter = base * 0.25;
  const durations = STEP_LABELS.map((_, i) => {
    if (i < STEP_LABELS.length - 1) {
      return base + (Math.random() * jitter * 2 - jitter);
    }
    return -1; // calculated last
  });
  const used = durations.slice(0, -1).reduce((a, b) => a + b, 0);
  durations[durations.length - 1] = totalMs - used;
  return STEP_LABELS.map((label, i) => ({ label, duration: durations[i] }));
}

type Phase = "steps" | "success";

export function VerificationModal({
  visible,
  taskType,
  reward,
  onSuccess,
  onFail: _onFail,
}: VerificationModalProps) {
  const colors = useColors();

  const [phase, setPhase] = useState<Phase>("steps");
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([false, false, false]);

  // Animations
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.88)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const coinScale = useRef(new Animated.Value(0)).current;
  const coinOpacity = useRef(new Animated.Value(0)).current;
  const stepAnims = useRef(STEP_LABELS.map(() => new Animated.Value(0))).current;
  const checkAnims = useRef(STEP_LABELS.map(() => new Animated.Value(0))).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const stepsRef = useRef<Step[]>([]);
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = [];
  }, []);

  const runPulse = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      ])
    ).start();
  }, [pulseAnim]);

  const showSuccess = useCallback(() => {
    setPhase("success");
    Animated.sequence([
      Animated.spring(coinScale, { toValue: 1.15, useNativeDriver: true, friction: 5 }),
      Animated.spring(coinScale, { toValue: 1, useNativeDriver: true, friction: 8 }),
    ]).start();
    Animated.timing(coinOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();

    const t = setTimeout(() => {
      onSuccess();
    }, 1800);
    timerRefs.current.push(t);
  }, [coinScale, coinOpacity, onSuccess]);

  const runSteps = useCallback((steps: Step[]) => {
    let elapsed = 0;
    const totalDuration = steps.reduce((a, b) => a + b.duration, 0);

    // Animate progress bar over full duration
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: totalDuration,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    steps.forEach((step, i) => {
      // Fade in step label
      const t1 = setTimeout(() => {
        setCurrentStep(i);
        Animated.timing(stepAnims[i], {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }).start();
      }, elapsed);
      timerRefs.current.push(t1);

      // Show checkmark at end of step
      const t2 = setTimeout(() => {
        setCompletedSteps((prev) => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
        Animated.spring(checkAnims[i], {
          toValue: 1,
          useNativeDriver: true,
          friction: 6,
          tension: 180,
        }).start();
      }, elapsed + step.duration - 120);
      timerRefs.current.push(t2);

      elapsed += step.duration;
    });

    // All steps done → success
    const t3 = setTimeout(() => {
      showSuccess();
    }, totalDuration);
    timerRefs.current.push(t3);
  }, [progressAnim, stepAnims, checkAnims, showSuccess]);

  useEffect(() => {
    if (visible) {
      // Reset
      clearTimers();
      setPhase("steps");
      setCurrentStep(0);
      setCompletedSteps([false, false, false]);
      progressAnim.setValue(0);
      coinScale.setValue(0);
      coinOpacity.setValue(0);
      stepAnims.forEach((a) => a.setValue(0));
      checkAnims.forEach((a) => a.setValue(0));

      // Entrance animation
      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, friction: 7, tension: 120 }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();

      runPulse();

      // Pick total duration between 8–15s
      const totalMs = 8000 + Math.random() * 7000;
      stepsRef.current = buildSteps(totalMs);
      runSteps(stepsRef.current);
    } else {
      clearTimers();
      overlayOpacity.setValue(0);
      cardScale.setValue(0.88);
      cardOpacity.setValue(0);
    }

    return () => clearTimers();
  }, [visible]);

  const typeIcon = taskType === "follow" ? "user-plus" : taskType === "like" ? "heart" : "repeat";
  const typeLabel = taskType === "follow" ? "Follow" : taskType === "like" ? "Like" : "Repost";

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <Modal transparent animationType="none" visible={visible} statusBarTranslucent>
      <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius + 6,
              borderColor: "rgba(201,168,76,0.3)",
              transform: [{ scale: cardScale }],
              opacity: cardOpacity,
            },
          ]}
        >
          {/* Header */}
          <LinearGradient
            colors={["rgba(201,168,76,0.12)", "transparent"]}
            style={styles.cardHeader}
          >
            <Animated.View
              style={[
                styles.iconRing,
                {
                  borderColor: colors.gold + "55",
                  transform: [{ scale: phase === "steps" ? pulseAnim : 1 }],
                },
              ]}
            >
              {phase === "success" ? (
                <LinearGradient colors={["#C9A84C", "#F5C518"]} style={styles.iconFill}>
                  <Feather name="check" size={26} color="#090909" />
                </LinearGradient>
              ) : (
                <View style={[styles.iconFill, { backgroundColor: colors.gold + "18" }]}>
                  <Feather name={typeIcon as any} size={24} color={colors.gold} />
                </View>
              )}
            </Animated.View>

            <Text style={[styles.title, { color: colors.text }]}>
              {phase === "success" ? "Task Verified!" : "Verifying Task"}
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {phase === "success"
                ? `${typeLabel} confirmed successfully`
                : "Please wait while we verify your activity"}
            </Text>
          </LinearGradient>

          {/* Progress Bar */}
          {phase === "steps" && (
            <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: progressWidth },
                ]}
              >
                <LinearGradient
                  colors={["#C9A84C", "#F5C518"]}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </Animated.View>
            </View>
          )}

          {/* Steps */}
          {phase === "steps" && (
            <View style={styles.stepsContainer}>
              {STEP_LABELS.map((label, i) => {
                const isActive = i === currentStep && !completedSteps[i];
                const isDone = completedSteps[i];
                const isPending = i > currentStep;

                return (
                  <Animated.View
                    key={label}
                    style={[
                      styles.stepRow,
                      {
                        opacity: isPending
                          ? 0.35
                          : stepAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
                        transform: [
                          {
                            translateX: stepAnims[i].interpolate({
                              inputRange: [0, 1],
                              outputRange: [-12, 0],
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    <View style={styles.stepLeft}>
                      {isDone ? (
                        <Animated.View
                          style={[
                            styles.stepCheck,
                            {
                              backgroundColor: colors.success + "22",
                              borderColor: colors.success + "55",
                              transform: [{ scale: checkAnims[i] }],
                            },
                          ]}
                        >
                          <Feather name="check" size={11} color={colors.success} />
                        </Animated.View>
                      ) : isActive ? (
                        <View style={[styles.stepDot, { backgroundColor: colors.gold }]}>
                          <Animated.View
                            style={[
                              styles.stepDotInner,
                              {
                                backgroundColor: "#090909",
                                transform: [{ scale: pulseAnim }],
                              },
                            ]}
                          />
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.stepDot,
                            { backgroundColor: colors.border },
                          ]}
                        />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.stepLabel,
                        {
                          color: isDone
                            ? colors.success
                            : isActive
                            ? colors.text
                            : colors.mutedForeground,
                          fontWeight: isActive ? "700" : "500",
                        },
                      ]}
                    >
                      {label}
                    </Text>
                  </Animated.View>
                );
              })}
            </View>
          )}

          {/* Success reward */}
          {phase === "success" && (
            <Animated.View
              style={[
                styles.rewardContainer,
                { opacity: coinOpacity, transform: [{ scale: coinScale }] },
              ]}
            >
              <LinearGradient
                colors={["rgba(201,168,76,0.15)", "rgba(245,197,24,0.08)"]}
                style={[styles.rewardBox, { borderColor: "rgba(201,168,76,0.3)", borderRadius: colors.radius }]}
              >
                <LinearGradient
                  colors={["#C9A84C", "#F5C518"]}
                  style={styles.coinCircle}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Feather name="dollar-sign" size={20} color="#090909" />
                </LinearGradient>
                <View>
                  <Text style={[styles.rewardAmount, { color: colors.gold }]}>+{reward} Coins</Text>
                  <Text style={[styles.rewardSub, { color: colors.mutedForeground }]}>Added to your wallet</Text>
                </View>
              </LinearGradient>
            </Animated.View>
          )}

          {/* Footer note */}
          {phase === "steps" && (
            <Text style={[styles.footerNote, { color: colors.mutedForeground }]}>
              Do not close the app during verification
            </Text>
          )}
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
  card: {
    width: "100%",
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 20,
  },
  cardHeader: {
    alignItems: "center",
    paddingTop: 28,
    paddingBottom: 20,
    paddingHorizontal: 24,
    gap: 10,
  },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    overflow: "hidden",
    marginBottom: 4,
  },
  iconFill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
  progressTrack: {
    height: 3,
    marginHorizontal: 24,
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 20,
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  stepsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 8,
    gap: 14,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepLeft: {
    width: 22,
    alignItems: "center",
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  stepCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepLabel: {
    fontSize: 14,
    flex: 1,
  },
  rewardContainer: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  rewardBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderWidth: 1,
  },
  coinCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  coinEmoji: {
    fontSize: 22,
  },
  rewardAmount: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  rewardSub: {
    fontSize: 12,
    marginTop: 2,
  },
  footerNote: {
    fontSize: 11,
    textAlign: "center",
    paddingHorizontal: 24,
    paddingBottom: 20,
    marginTop: 12,
    opacity: 0.7,
  },
});
