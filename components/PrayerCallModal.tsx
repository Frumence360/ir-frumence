import { Feather, FontAwesome } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  Vibration,
} from "react-native";

import { usePrayerCall } from "@/contexts/PrayerCallContext";

export function PrayerCallModal() {
  const { activeCall, visible, dismiss } = usePrayerCall();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;
  const ringScale = useRef(new Animated.Value(1)).current;
  const ringOpacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (!visible) return;

    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 14,
        stiffness: 140,
        useNativeDriver: true,
      }),
    ]).start();

    if (Platform.OS !== "web") {
      Vibration.vibrate([0, 600, 400, 600, 400, 600], true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    }

    const ring = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ringScale, {
            toValue: 1.6,
            duration: 1600,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(ringScale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(ringOpacity, {
            toValue: 0,
            duration: 1600,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0.5,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    ring.start();

    return () => {
      if (Platform.OS !== "web") Vibration.cancel();
      ring.stop();
      fade.setValue(0);
      scale.setValue(0.92);
    };
  }, [visible, fade, scale, ringScale, ringOpacity]);

  if (!activeCall) return null;

  const handleAccept = () => {
    if (Platform.OS !== "web") {
      Vibration.cancel();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    dismiss();
    Linking.openURL(activeCall.link).catch(() => {});
  };

  const handleDecline = () => {
    if (Platform.OS !== "web") {
      Vibration.cancel();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    dismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleDecline}
    >
      <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: fade }]}>
        <LinearGradient
          colors={["#0F1130", "#1B1E45", "#2A1F45"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <Animated.View
          style={[
            styles.container,
            { transform: [{ scale }] },
          ]}
        >
          <Text style={styles.eyebrow}>APPEL DE PRIÈRE</Text>
          <Text style={styles.title}>Prière en cours</Text>
          <Text style={styles.subtitle}>
            {activeCall.message ?? "Rejoignez la prière en direct"}
          </Text>

          <View style={styles.avatarWrap}>
            <Animated.View
              style={[
                styles.ring,
                {
                  opacity: ringOpacity,
                  transform: [{ scale: ringScale }],
                },
              ]}
            />
            <View style={styles.avatar}>
              <FontAwesome name="whatsapp" size={64} color="#FBF7EE" />
            </View>
          </View>

          <Text style={styles.callerName}>Communauté Lumière</Text>
          <Text style={styles.callerSub}>Appel via WhatsApp</Text>

          <View style={styles.actions}>
            <View style={styles.actionCol}>
              <Pressable
                onPress={handleDecline}
                style={({ pressed }) => [
                  styles.callBtn,
                  styles.declineBtn,
                  { transform: [{ scale: pressed ? 0.94 : 1 }] },
                ]}
              >
                <Feather name="x" size={32} color="#FBF7EE" />
              </Pressable>
              <Text style={styles.actionLabel}>Refuser</Text>
            </View>

            <View style={styles.actionCol}>
              <Pressable
                onPress={handleAccept}
                style={({ pressed }) => [
                  styles.callBtn,
                  styles.acceptBtn,
                  { transform: [{ scale: pressed ? 0.94 : 1 }] },
                ]}
              >
                <Feather name="phone" size={32} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.actionLabel}>Accepter</Text>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 64,
    gap: 8,
  },
  eyebrow: {
    color: "#D4A256",
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    letterSpacing: 2.5,
    marginTop: 24,
  },
  title: {
    color: "#FBF7EE",
    fontFamily: "Cormorant_700Bold",
    fontSize: 38,
    marginTop: 6,
  },
  subtitle: {
    color: "rgba(251,247,238,0.78)",
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    textAlign: "center",
    marginTop: 4,
    maxWidth: 280,
    lineHeight: 22,
  },
  avatarWrap: {
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 28,
  },
  ring: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: "#1FA855",
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(31, 168, 85, 0.92)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1FA855",
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  callerName: {
    color: "#FBF7EE",
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    marginTop: 4,
  },
  callerSub: {
    color: "rgba(251,247,238,0.55)",
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 56,
    marginTop: 48,
  },
  actionCol: {
    alignItems: "center",
    gap: 12,
  },
  callBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  declineBtn: {
    backgroundColor: "#D54B4B",
    shadowColor: "#D54B4B",
  },
  acceptBtn: {
    backgroundColor: "#1FA855",
    shadowColor: "#1FA855",
  },
  actionLabel: {
    color: "rgba(251,247,238,0.78)",
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.3,
  },
});
