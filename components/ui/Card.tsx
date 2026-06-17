import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  variant?: "default" | "ink" | "ghost";
};

export function Card({ children, style, variant = "default" }: Props) {
  const colors = useColors();

  const styleByVariant: Record<string, ViewStyle> = {
    default: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderWidth: StyleSheet.hairlineWidth,
    },
    ink: {
      backgroundColor: colors.foreground,
      borderColor: "transparent",
    },
    ghost: {
      backgroundColor: colors.secondary,
      borderColor: "transparent",
    },
  };

  return (
    <View
      style={[
        styles.card,
        { borderRadius: colors.radius },
        styleByVariant[variant],
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
  },
});
