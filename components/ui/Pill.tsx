import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  label: string;
  tone?: "default" | "amber" | "ink" | "live";
  style?: ViewStyle;
};

export function Pill({ label, tone = "default", style }: Props) {
  const colors = useColors();

  const tones = {
    default: { bg: colors.muted, fg: colors.mutedForeground },
    amber: { bg: colors.accentSoft, fg: colors.amberDeep ?? colors.accentForeground },
    ink: { bg: colors.foreground, fg: colors.background },
    live: { bg: "#C85A4A", fg: "#FFFFFF" },
  } as const;

  const t = tones[tone];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: t.bg },
        style,
      ]}
    >
      {tone === "live" ? <View style={styles.dot} /> : null}
      <Text
        style={[
          styles.label,
          { color: t.fg, fontFamily: "Inter_600SemiBold" },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: "flex-start",
    gap: 6,
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
});
