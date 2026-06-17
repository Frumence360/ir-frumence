import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  label: string;
  onPress?: () => void;
  icon?: keyof typeof Feather.glyphMap;
  variant?: "primary" | "amber" | "outline" | "ghost";
  size?: "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
};

export function PrimaryButton({
  label,
  onPress,
  icon,
  variant = "primary",
  size = "md",
  loading,
  disabled,
  style,
  fullWidth,
}: Props) {
  const colors = useColors();

  const palettes = {
    primary: { bg: colors.foreground, fg: colors.background, border: colors.foreground },
    amber: { bg: colors.accent, fg: colors.accentForeground, border: colors.accent },
    outline: { bg: "transparent", fg: colors.foreground, border: colors.border },
    ghost: { bg: "transparent", fg: colors.foreground, border: "transparent" },
  } as const;

  const p = palettes[variant];

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        size === "lg" ? styles.lg : styles.md,
        {
          backgroundColor: p.bg,
          borderColor: p.border,
          borderRadius: colors.radius,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          width: fullWidth ? "100%" : undefined,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <>
          {icon ? (
            <Feather
              name={icon}
              size={size === "lg" ? 20 : 17}
              color={p.fg}
            />
          ) : null}
          <Text
            style={[
              styles.label,
              {
                color: p.fg,
                fontSize: size === "lg" ? 16 : 15,
                fontFamily: "Inter_600SemiBold",
              },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
  },
  md: {
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  lg: {
    paddingHorizontal: 22,
    paddingVertical: 16,
  },
  label: {
    letterSpacing: 0.2,
  },
});
