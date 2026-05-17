import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Animated,
  KeyboardTypeOptions,
  ReturnKeyTypeOptions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

export type ValidationState = "idle" | "valid" | "error";

interface PremiumInputProps {
  label: string;
  icon: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  secureTextEntry?: boolean;
  showPasswordToggle?: boolean;
  validationState?: ValidationState;
  errorMessage?: string;
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  inputRef?: React.RefObject<TextInput | null>;
  autoFocus?: boolean;
  editable?: boolean;
}

export function PremiumInput({
  label,
  icon,
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  autoCapitalize = "none",
  secureTextEntry = false,
  showPasswordToggle = false,
  validationState = "idle",
  errorMessage,
  returnKeyType,
  onSubmitEditing,
  inputRef,
  autoFocus = false,
  editable = true,
}: PremiumInputProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onFocus = () => {
    setFocused(true);
    Animated.spring(scaleAnim, {
      toValue: 1.01,
      useNativeDriver: true,
      friction: 8,
      tension: 200,
    }).start();
  };

  const onBlur = () => {
    setFocused(false);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
  };

  const borderColor =
    validationState === "valid"
      ? colors.success
      : validationState === "error"
      ? colors.destructive
      : focused
      ? colors.gold
      : colors.border;

  const iconColor =
    validationState === "valid"
      ? colors.success
      : validationState === "error"
      ? colors.destructive
      : focused
      ? colors.gold
      : colors.mutedForeground;

  const bgColor =
    validationState === "error"
      ? colors.destructive + "08"
      : validationState === "valid"
      ? colors.success + "06"
      : focused
      ? colors.gold + "07"
      : colors.input;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: focused ? colors.gold : colors.mutedForeground }]}>
        {label}
      </Text>
      <Animated.View
        style={[
          styles.inputRow,
          {
            backgroundColor: bgColor,
            borderColor,
            borderRadius: colors.radius,
            borderWidth: validationState !== "idle" || focused ? 1.5 : 1,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Feather
          name={icon as any}
          size={17}
          color={iconColor}
          style={styles.leftIcon}
        />
        <TextInput
          ref={inputRef as any}
          style={[styles.input, { color: colors.text }]}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground + "88"}
          value={value}
          onChangeText={onChangeText}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry && !showPass}
          onFocus={onFocus}
          onBlur={onBlur}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          autoFocus={autoFocus}
          editable={editable}
          keyboardAppearance="dark"
          autoCorrect={false}
          autoComplete="off"
        />
        {showPasswordToggle && value.length > 0 && (
          <TouchableOpacity
            onPress={() => setShowPass(!showPass)}
            style={styles.rightBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather
              name={showPass ? "eye-off" : "eye"}
              size={16}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        )}
        {!showPasswordToggle && validationState === "valid" && (
          <View style={styles.rightBtn}>
            <Feather name="check-circle" size={16} color={colors.success} />
          </View>
        )}
        {!showPasswordToggle && validationState === "error" && (
          <View style={styles.rightBtn}>
            <Feather name="alert-circle" size={16} color={colors.destructive} />
          </View>
        )}
        {showPasswordToggle && validationState === "valid" && !value.length && (
          <View style={styles.rightBtn}>
            <Feather name="check-circle" size={16} color={colors.success} />
          </View>
        )}
      </Animated.View>
      {validationState === "error" && errorMessage ? (
        <Text style={[styles.errorMsg, { color: colors.destructive }]}>
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginLeft: 2,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    paddingHorizontal: 14,
  },
  leftIcon: {
    marginRight: 11,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
  rightBtn: {
    padding: 4,
    marginLeft: 8,
  },
  errorMsg: {
    fontSize: 11,
    fontWeight: "500",
    marginLeft: 2,
    marginTop: -2,
  },
});
