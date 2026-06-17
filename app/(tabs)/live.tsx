import { Feather, FontAwesome } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Card } from "@/components/ui/Card";
import { Header } from "@/components/ui/Header";
import { Pill } from "@/components/ui/Pill";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import {
  LIVE_EVENTS,
  LiveEvent,
  WHATSAPP_CHANNEL_URL,
  WHATSAPP_GROUP_URL,
} from "@/constants/data";
import { useColors } from "@/hooks/useColors";

const openWhatsApp = async (url: string) => {
  if (Platform.OS !== "web") {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
  try {
    await Linking.openURL(url);
  } catch {
    // ignore
  }
};

const shareEvent = async (event: LiveEvent) => {
  if (Platform.OS !== "web") {
    Haptics.selectionAsync().catch(() => {});
  }
  const message = `Rejoins-moi sur "${event.title}" avec ${event.host}${
    event.startsIn ? ` — ${event.startsIn}` : ""
  }. On se retrouve sur le groupe WhatsApp : ${WHATSAPP_GROUP_URL}`;
  if (Platform.OS === "web") {
    await Linking.openURL(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
    );
    return;
  }
  try {
    await Share.share({ message });
  } catch {
    // ignore
  }
};

export default function LiveScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [reminded, setReminded] = useState<string[]>([]);

  const liveNow = LIVE_EVENTS.filter((e) => e.status === "live");
  const upcoming = LIVE_EVENTS.filter((e) => e.status === "upcoming");

  const toggleReminder = (id: string) => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => {});
    }
    setReminded((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + (isWeb ? 110 : 100),
        }}
      >
        <Header
          eyebrow="Live"
          title="Prier, ensemble."
          subtitle="Rejoins les diffusions en direct des communautés et pasteurs partenaires."
        />

        {/* WhatsApp community CTAs */}
        <View style={styles.section}>
          <View style={[styles.waCard, { borderRadius: colors.radius }]}>
            <LinearGradient
              colors={["#1FA855", "#128C7E"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
            />
            <View style={styles.waHeader}>
              <View style={styles.waIcon}>
                <FontAwesome name="whatsapp" size={26} color="#1FA855" />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.waTitle}>Reste connecté sur WhatsApp</Text>
                <Text style={styles.waSubtitle}>
                  Annonces des lives, prière en communauté
                </Text>
              </View>
            </View>
            <View style={styles.waActions}>
              <Pressable
                onPress={() => openWhatsApp(WHATSAPP_GROUP_URL)}
                style={({ pressed }) => [
                  styles.waBtn,
                  styles.waBtnPrimary,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Feather name="users" size={15} color="#128C7E" />
                <Text style={[styles.waBtnText, { color: "#128C7E" }]}>
                  Groupe
                </Text>
              </Pressable>
              {WHATSAPP_CHANNEL_URL ? (
                <Pressable
                  onPress={() => openWhatsApp(WHATSAPP_CHANNEL_URL as string)}
                  style={({ pressed }) => [
                    styles.waBtn,
                    styles.waBtnSecondary,
                    { opacity: pressed ? 0.85 : 1 },
                  ]}
                >
                  <Feather name="radio" size={15} color="#FFFFFF" />
                  <Text style={[styles.waBtnText, { color: "#FFFFFF" }]}>
                    Chaîne
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>

        {liveNow.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionLabel,
                { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              EN DIRECT MAINTENANT
            </Text>
            {liveNow.map((event) => (
              <LiveCard key={event.id} event={event} />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text
            style={[
              styles.sectionLabel,
              { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            À VENIR
          </Text>
          <View style={{ gap: 10 }}>
            {upcoming.map((event) => (
              <Card key={event.id}>
                <View style={styles.upcomingTop}>
                  <Pill label={event.category} tone="amber" />
                  {reminded.includes(event.id) ? (
                    <Pill label="Rappel programmé" tone="ink" />
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.upcomingTitle,
                    { color: colors.foreground, fontFamily: "Inter_700Bold" },
                  ]}
                >
                  {event.title}
                </Text>
                <Text
                  style={[
                    styles.upcomingHost,
                    { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                  ]}
                >
                  {event.host}
                </Text>
                <View style={styles.upcomingMetaRow}>
                  <View style={styles.upcomingMeta}>
                    <Feather
                      name="calendar"
                      size={13}
                      color={colors.mutedForeground}
                    />
                    <Text
                      style={[
                        styles.upcomingMetaText,
                        { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
                      ]}
                    >
                      {event.startsIn}
                    </Text>
                  </View>
                  {event.schedule ? (
                    <View style={styles.upcomingMeta}>
                      <Feather
                        name="repeat"
                        size={13}
                        color={colors.mutedForeground}
                      />
                      <Text
                        style={[
                          styles.upcomingMetaText,
                          { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                        ]}
                      >
                        {event.schedule}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.upcomingActions}>
                  <PrimaryButton
                    label={
                      reminded.includes(event.id) ? "Rappel actif" : "Me prévenir"
                    }
                    icon={reminded.includes(event.id) ? "check" : "bell"}
                    variant={
                      reminded.includes(event.id) ? "amber" : "outline"
                    }
                    onPress={() => toggleReminder(event.id)}
                    style={{ flex: 1 }}
                  />
                  <Pressable
                    onPress={() => shareEvent(event)}
                    style={[styles.shareBtn, { borderColor: colors.border }]}
                    hitSlop={6}
                  >
                    <FontAwesome
                      name="whatsapp"
                      size={18}
                      color="#1FA855"
                    />
                  </Pressable>
                </View>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Card variant="ink" style={styles.communityCard}>
            <Feather name="users" size={28} color="#D4A256" />
            <Text
              style={[
                styles.communityTitle,
                { color: "#FBF7EE", fontFamily: "Inter_700Bold" },
              ]}
            >
              Une communauté qui prie pour toi
            </Text>
            <Text
              style={[
                styles.communityText,
                { color: "rgba(251,247,238,0.75)", fontFamily: "Inter_400Regular" },
              ]}
            >
              Plus de 32 000 frères et sœurs se rejoignent chaque semaine sur Lumière pour prier ensemble, en silence ou en louange.
            </Text>
            <View style={styles.communityActions}>
              <PrimaryButton
                label="Rejoindre le groupe"
                icon="message-circle"
                variant="amber"
                onPress={() => openWhatsApp(WHATSAPP_GROUP_URL)}
                style={{ flex: 1 }}
              />
              {WHATSAPP_CHANNEL_URL ? (
                <PrimaryButton
                  label="Chaîne"
                  variant="outline"
                  onPress={() => openWhatsApp(WHATSAPP_CHANNEL_URL as string)}
                />
              ) : null}
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

function LiveCard({ event }: { event: LiveEvent }) {
  const colors = useColors();

  return (
    <View style={[styles.liveCard, { borderRadius: colors.radius }]}>
      <Image
        source={require("@/assets/images/live.png")}
        style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
        contentFit="cover"
      />
      <LinearGradient
        colors={["rgba(15,17,48,0.05)", "rgba(15,17,48,0.85)"]}
        style={[StyleSheet.absoluteFill, { borderRadius: colors.radius }]}
      />
      <View style={styles.liveCardContent}>
        <View style={styles.liveTopRow}>
          <Pill label="En direct" tone="live" />
          <View style={styles.viewersBadge}>
            <Feather name="eye" size={12} color="#FBF7EE" />
            <Text style={styles.viewersText}>
              {event.viewers?.toLocaleString("fr-FR")}
            </Text>
          </View>
        </View>
        <Text
          style={[
            styles.liveCardTitle,
            { color: "#FBF7EE", fontFamily: "Inter_700Bold" },
          ]}
        >
          {event.title}
        </Text>
        <Text
          style={[
            styles.liveCardHost,
            { color: "rgba(251,247,238,0.85)", fontFamily: "Inter_500Medium" },
          ]}
        >
          {event.host}
        </Text>
        <View style={styles.liveCardActions}>
          <PrimaryButton
            label="Rejoindre sur WhatsApp"
            icon="message-circle"
            variant="amber"
            size="lg"
            style={{ flex: 1 }}
            onPress={() => openWhatsApp(WHATSAPP_GROUP_URL)}
          />
          <Pressable
            onPress={() => shareEvent(event)}
            style={styles.liveShareBtn}
            hitSlop={6}
          >
            <Feather name="share-2" size={18} color="#FBF7EE" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 22, marginTop: 22 },
  sectionLabel: {
    fontSize: 11,
    letterSpacing: 1.4,
    marginBottom: 12,
    paddingLeft: 4,
  },
  waCard: {
    overflow: "hidden",
    padding: 16,
    gap: 14,
  },
  waHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  waIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  waTitle: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: -0.2,
  },
  waSubtitle: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    lineHeight: 17,
  },
  waActions: {
    flexDirection: "row",
    gap: 8,
  },
  waBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 11,
    borderRadius: 12,
  },
  waBtnPrimary: {
    backgroundColor: "#FFFFFF",
  },
  waBtnSecondary: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
  },
  waBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    letterSpacing: 0.2,
  },
  liveCard: {
    minHeight: 280,
    overflow: "hidden",
  },
  liveCardContent: {
    flex: 1,
    padding: 22,
    justifyContent: "flex-end",
    minHeight: 280,
  },
  liveTopRow: {
    position: "absolute",
    top: 18,
    left: 18,
    right: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  viewersBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  viewersText: {
    fontSize: 12,
    color: "#FBF7EE",
    fontFamily: "Inter_600SemiBold",
  },
  liveCardTitle: {
    fontSize: 24,
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  liveCardHost: {
    fontSize: 14,
    marginTop: 4,
  },
  liveCardActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
    alignItems: "center",
  },
  liveShareBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  upcomingTop: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  upcomingTitle: { fontSize: 17, letterSpacing: -0.2, lineHeight: 22 },
  upcomingHost: { fontSize: 13, marginTop: 2 },
  upcomingMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 14,
    flexWrap: "wrap",
  },
  upcomingMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  upcomingMetaText: { fontSize: 13 },
  upcomingActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
    alignItems: "center",
  },
  shareBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  communityCard: {
    alignItems: "flex-start",
    gap: 10,
    padding: 22,
  },
  communityTitle: { fontSize: 18, letterSpacing: -0.3, lineHeight: 23 },
  communityText: { fontSize: 13, lineHeight: 20, marginBottom: 6 },
  communityActions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 6,
  },
});
