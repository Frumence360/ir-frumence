import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { WHATSAPP_CHANNEL_URL, WHATSAPP_GROUP_URL } from "@/constants/data";
import { usePrayerCall } from "@/contexts/PrayerCallContext";
import { useColors } from "@/hooks/useColors";
import { startPrayerCall, stopPrayerCall } from "@/lib/api";

const TOKEN_KEY = "@lumiere/admin_token";

type Destination = "group" | "channel" | "custom";

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function AdminSheet({ visible, onClose }: Props) {
  const colors = useColors();
  const { activeCall, manualRefresh } = usePrayerCall();

  const [token, setToken] = useState("");
  const [tokenLoaded, setTokenLoaded] = useState(false);
  const [destination, setDestination] = useState<Destination>("group");
  const [customLink, setCustomLink] = useState("");
  const [message, setMessage] = useState("Rejoignez la prière maintenant");
  const [duration, setDuration] = useState("10");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const loadToken = async () => {
      const secureAvailable = await SecureStore.isAvailableAsync();
      let stored: string | null = null;

      if (secureAvailable) {
        stored = await SecureStore.getItemAsync(TOKEN_KEY);
        if (!stored) {
          const legacy = await AsyncStorage.getItem(TOKEN_KEY);
          if (legacy) {
            await SecureStore.setItemAsync(TOKEN_KEY, legacy);
            await AsyncStorage.removeItem(TOKEN_KEY);
            stored = legacy;
          }
        }
      } else {
        stored = await AsyncStorage.getItem(TOKEN_KEY);
      }

      if (stored) setToken(stored);
      setTokenLoaded(true);
    };

    loadToken();
  }, []);

  const resolveLink = (): string | null => {
    if (destination === "group") return WHATSAPP_GROUP_URL;
    if (destination === "channel") return WHATSAPP_CHANNEL_URL;
    const trimmed = customLink.trim();
    return trimmed || null;
  };

  const isValidWhatsAppLink = (link: string): boolean => {
    const trimmed = link.trim();
    if (!trimmed.startsWith("https://")) return false;

    try {
      const url = new URL(trimmed);
      const hostname = url.hostname.toLowerCase();
      const pathname = url.pathname.toLowerCase();

      const isGroup = hostname === "chat.whatsapp.com" && pathname.length > 1;
      const isChannel = hostname === "whatsapp.com" && pathname.startsWith("/channel/") && pathname.length > "/channel/".length;

      return isGroup || isChannel;
    } catch {
      return false;
    }
  };

  const flash = (msg: string) => {
    if (Platform.OS === "web") {
      // eslint-disable-next-line no-alert
      window.alert(msg);
    } else {
      Alert.alert("Lumière", msg);
    }
  };

  const handleStart = async () => {
    const link = resolveLink();
    if (!link) {
      flash("Choisis une destination valide.");
      return;
    }
    if (!isValidWhatsAppLink(link)) {
      flash("Le lien WhatsApp doit être un lien de groupe ou de chaîne valide.");
      return;
    }
    if (!token.trim()) {
      flash("Entre ton code admin.");
      return;
    }

    setBusy(true);
    try {
      await startPrayerCall({
        link,
        message: message.trim() || null,
        durationMinutes: Math.max(1, Math.min(120, Number(duration) || 10)),
        adminToken: token.trim(),
      });

      if (await SecureStore.isAvailableAsync()) {
        await SecureStore.setItemAsync(TOKEN_KEY, token.trim());
      } else {
        await AsyncStorage.setItem(TOKEN_KEY, token.trim());
      }

      await manualRefresh();
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      }
      flash("Appel de prière lancé.");
      onClose();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Erreur réseau");
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    if (!token.trim()) {
      flash("Entre ton code admin.");
      return;
    }
    setBusy(true);
    try {
      await stopPrayerCall(token.trim());
      await manualRefresh();
      flash("Appel terminé.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Erreur réseau");
    } finally {
      setBusy(false);
    }
  };

  const destinations: Array<{ id: Destination; label: string; hint: string }> =
    [
      { id: "group", label: "Groupe", hint: "Discussion communauté" },
      { id: "channel", label: "Chaîne", hint: "Annonces officielles" },
      { id: "custom", label: "Autre", hint: "Lien WhatsApp personnalisé" },
    ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, backgroundColor: colors.background }}
      >
        <View
          style={[
            styles.header,
            { borderBottomColor: colors.border },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.eyebrow, { color: colors.inkSoft }]}
            >
              ADMIN
            </Text>
            <Text
              style={[
                styles.title,
                { color: colors.foreground, fontFamily: "Cormorant_700Bold" },
              ]}
            >
              Appel de prière
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            style={[
              styles.closeBtn,
              { backgroundColor: colors.secondary },
            ]}
          >
            <Feather name="x" size={18} color={colors.foreground} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
        >
          {activeCall ? (
            <View
              style={[
                styles.activeBanner,
                {
                  backgroundColor: colors.foreground,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <Text
                  style={[
                    styles.activeTitle,
                    { color: colors.background, fontFamily: "Inter_700Bold" },
                  ]}
                >
                  Appel actif en ce moment
                </Text>
                <Text style={[styles.activeSub, { color: "rgba(251,247,238,0.7)" }]}>
                  Expire à {new Date(activeCall.expiresAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </Text>
              </View>
              <Pressable
                onPress={handleStop}
                disabled={busy}
                style={[styles.stopBtn, { opacity: busy ? 0.5 : 1 }]}
              >
                <Text style={styles.stopBtnText}>Arrêter</Text>
              </Pressable>
            </View>
          ) : null}

          <Field label="Code admin">
            <TextInput
              value={token}
              onChangeText={setToken}
              placeholder={tokenLoaded ? "Saisir le code" : "..."}
              placeholderTextColor={colors.inkSoft}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_500Medium",
                },
              ]}
            />
          </Field>

          <Field label="Destination">
            <View style={{ gap: 8 }}>
              {destinations.map((d) => {
                const selected = destination === d.id;
                const disabled = d.id === "channel" && !WHATSAPP_CHANNEL_URL;
                return (
                  <Pressable
                    key={d.id}
                    disabled={disabled}
                    onPress={() => setDestination(d.id)}
                    style={[
                      styles.option,
                      {
                        borderColor: selected ? colors.foreground : colors.border,
                        backgroundColor: selected
                          ? colors.foreground
                          : "transparent",
                        borderRadius: colors.radius,
                        opacity: disabled ? 0.4 : 1,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: "Inter_700Bold",
                          color: selected ? colors.background : colors.foreground,
                          fontSize: 14,
                        }}
                      >
                        {d.label}
                      </Text>
                      <Text
                        style={{
                          fontFamily: "Inter_400Regular",
                          color: selected
                            ? "rgba(251,247,238,0.7)"
                            : colors.inkSoft,
                          fontSize: 12,
                          marginTop: 2,
                        }}
                      >
                        {d.hint}
                      </Text>
                    </View>
                    {selected ? (
                      <Feather
                        name="check"
                        size={16}
                        color={colors.background}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </Field>

          {destination === "custom" ? (
            <Field label="Lien WhatsApp">
              <TextInput
                value={customLink}
                onChangeText={setCustomLink}
                placeholder="https://wa.me/243..."
                placeholderTextColor={colors.inkSoft}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    color: colors.foreground,
                    borderRadius: colors.radius,
                    fontFamily: "Inter_500Medium",
                  },
                ]}
              />
            </Field>
          ) : null}

          <Field label="Message affiché">
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Rejoignez la prière maintenant"
              placeholderTextColor={colors.inkSoft}
              multiline
              style={[
                styles.input,
                styles.textarea,
                {
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_500Medium",
                },
              ]}
            />
          </Field>

          <Field label="Durée (minutes)">
            <TextInput
              value={duration}
              onChangeText={setDuration}
              keyboardType="number-pad"
              maxLength={3}
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_500Medium",
                },
              ]}
            />
          </Field>

          <PrimaryButton
            label="Lancer l'appel de prière"
            icon="phone-call"
            onPress={handleStart}
            loading={busy}
            variant="amber"
            size="lg"
            fullWidth
          />

          <Text style={[styles.helper, { color: colors.inkSoft }]}>
            L'appel s'affichera chez tous les utilisateurs ayant l'app ouverte
            pendant la durée choisie.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 8 }}>
      <Text
        style={{
          fontFamily: "Inter_700Bold",
          color: colors.foreground,
          fontSize: 11,
          letterSpacing: 1.4,
        }}
      >
        {label.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  eyebrow: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 2,
  },
  title: {
    fontSize: 28,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: 20,
    gap: 22,
    paddingBottom: 60,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textarea: {
    minHeight: 76,
    textAlignVertical: "top",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  helper: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 4,
  },
  activeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  activeTitle: {
    fontSize: 14,
  },
  activeSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  stopBtn: {
    backgroundColor: "#D54B4B",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  stopBtnText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 0.3,
  },
});
