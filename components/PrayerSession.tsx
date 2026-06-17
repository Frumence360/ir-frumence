import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GuidedPrayer } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

import { PrimaryButton } from "./ui/PrimaryButton";

type Props = {
  prayer: GuidedPrayer | null;
  onClose: () => void;
};

export function PrayerSession({ prayer, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { recordPrayerSession } = useApp();
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const breathAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!prayer) return;
    setStep(0);
    setCompleted(false);
  }, [prayer]);

  useEffect(() => {
    if (!prayer) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(breathAnim, {
          toValue: 0,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [prayer, breathAnim]);

  if (!prayer) return null;

  const totalSteps = prayer.steps.length;
  const progress = (step + 1) / totalSteps;

  const handleNext = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
    }
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      setCompleted(true);
      recordPrayerSession();
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => {},
        );
      }
    }
  };

  const scale = breathAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });
  const opacity = breathAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.95],
  });

  return (
    <Modal
      visible={!!prayer}
      animationType="fade"
      onRequestClose={onClose}
      presentationStyle="fullScreen"
    >
      <LinearGradient
        colors={["#0F1130", "#1B1E45", "#2A1F45"]}
        style={[styles.fill, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}
      >
        <View style={styles.topRow}>
          <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={12}>
            <Feather name="x" size={22} color="#FBF7EE" />
          </Pressable>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%`, backgroundColor: colors.accent },
              ]}
            />
          </View>
          <View style={styles.iconBtn} />
        </View>

        {!completed ? (
          <View style={styles.body}>
            <View style={styles.breathWrap}>
              <Animated.View
                style={[
                  styles.breathRing,
                  { transform: [{ scale }], opacity, borderColor: colors.accent },
                ]}
              />
              <Animated.View
                style={[
                  styles.breathCore,
                  { transform: [{ scale }], backgroundColor: colors.accent },
                ]}
              />
            </View>

            <View style={styles.textBlock}>
              <Text style={styles.stepLabel}>
                Étape {step + 1} sur {totalSteps}
              </Text>
              <Text style={styles.stepText}>{prayer.steps[step]}</Text>
              <Text style={styles.scripture}>{prayer.scripture}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.body}>
            <Feather name="sun" size={56} color={colors.accent} />
            <Text style={styles.completedTitle}>Amen.</Text>
            <Text style={styles.completedText}>
              Que la paix reçue dans ce temps t'accompagne dans ce qui vient.
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <PrimaryButton
            label={completed ? "Terminer" : step === totalSteps - 1 ? "Terminer la prière" : "Continuer"}
            icon={completed ? "check" : "arrow-right"}
            variant="amber"
            size="lg"
            fullWidth
            onPress={completed ? onClose : handleNext}
          />
        </View>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, paddingHorizontal: 24 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: "rgba(251,247,238,0.15)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
  },
  breathWrap: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  breathRing: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1.5,
  },
  breathCore: {
    width: 110,
    height: 110,
    borderRadius: 55,
    opacity: 0.3,
  },
  textBlock: {
    paddingHorizontal: 12,
    alignItems: "center",
    gap: 12,
  },
  stepLabel: {
    fontSize: 11,
    color: "rgba(251,247,238,0.55)",
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  stepText: {
    fontSize: 22,
    color: "#FBF7EE",
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    lineHeight: 30,
    letterSpacing: -0.2,
  },
  scripture: {
    fontSize: 13,
    color: "#D4A256",
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.6,
    marginTop: 4,
  },
  completedTitle: {
    fontSize: 38,
    color: "#FBF7EE",
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  completedText: {
    fontSize: 16,
    color: "rgba(251,247,238,0.75)",
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 30,
  },
  footer: {
    paddingTop: 20,
  },
});
