import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AdminSheet } from "@/components/AdminSheet";
import { Card } from "@/components/ui/Card";
import { Header } from "@/components/ui/Header";
import { Pill } from "@/components/ui/Pill";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { GUIDED_PRAYERS, LIVE_EVENTS, PODCASTS, VERSES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { PrayerSession } from "@/components/PrayerSession";

const FRENCH_DAYS = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];
const FRENCH_MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { streak, prayerRequests } = useApp();
  const [activePrayer, setActivePrayer] = useState<typeof GUIDED_PRAYERS[number] | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const isWeb = Platform.OS === "web";

  const handleAdminAccess = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        Alert.alert("Erreur", "Authentification biométrique non disponible ou non configurée.");
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authentifiez-vous pour accéder au panneau admin",
        fallbackLabel: "Utiliser le code PIN",
      });

      if (result.success) {
        setAdminOpen(true);
      } else {
        Alert.alert("Échec", "Authentification échouée.");
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de vérifier l'authentification.");
    }
  };

  const today = new Date();
  const greeting = useMemo(() => {
    const h = today.getHours();
    if (h < 6) return "Bonne nuit paisible";
    if (h < 12) return "Bonjour";
    if (h < 18) return "Bel après-midi";
    return "Belle soirée";
  }, [today]);

  const verseOfDay = useMemo(() => {
    const dayIndex = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    return VERSES[dayIndex % VERSES.length];
  }, [today]);

  const morningPrayer = GUIDED_PRAYERS[0];
  const liveNow = LIVE_EVENTS.find((e) => e.status === "live");
  const featuredPodcast = PODCASTS[0];
  const activeIntentions = prayerRequests.filter((r) => !r.answered).length;

  const dateLabel = `${FRENCH_DAYS[today.getDay()]} ${today.getDate()} ${FRENCH_MONTHS[today.getMonth()]}`;

  const topPad = isWeb ? Math.max(insets.top, 67) : insets.top;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + (isWeb ? 110 : 100),
        }}
      >
        <View
          style={[
            styles.brandBar,
            {
              paddingTop: topPad + 14,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Pressable
            onLongPress={handleAdminAccess}
            delayLongPress={1200}
            hitSlop={6}
          >
            <Image
              source={require("@/assets/images/logo.jpg")}
              style={styles.brandLogo}
              contentFit="contain"
            />
          </Pressable>
          <Text
            style={[
              styles.brandTitle,
              { color: colors.foreground, fontFamily: "Cormorant_700Bold" },
            ]}
          >
            40 min avec Dieu
          </Text>
        </View>

        <Header
          compact
          eyebrow={dateLabel}
          title={`${greeting}.`}
          subtitle="Que la paix du Christ habite ta journée."
          rightSlot={
            <View style={[styles.streakBadge, { backgroundColor: colors.foreground }]}>
              <Feather name="sun" size={14} color={colors.background} />
              <Text style={[styles.streakText, { color: colors.background }]}>
                {streak} {streak <= 1 ? "jour" : "jours"}
              </Text>
            </View>
          }
        />

        {/* Verse of the day */}
        <View style={styles.section}>
          <LinearGradient
            colors={["#0F1130", "#1B1E45", "#2A1F45"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.verseCard, { borderRadius: colors.radius }]}
          >
            <View style={styles.verseTopRow}>
              <Pill label="Verset du jour" tone="amber" />
              <Feather name="bookmark" size={16} color="rgba(251,247,238,0.55)" />
            </View>
            <Text style={styles.verseText}>{verseOfDay.text}</Text>
            <Text style={styles.verseRef}>{verseOfDay.reference}</Text>
            <View style={styles.verseDivider} />
            <Pressable
              onPress={() => router.push("/(tabs)/prayer")}
              style={styles.versePressable}
            >
              <Text style={styles.versePressableText}>Méditer ce verset</Text>
              <Feather name="arrow-up-right" size={16} color="#D4A256" />
            </Pressable>
          </LinearGradient>
        </View>

        {/* Quick actions */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.foreground, fontFamily: "Inter_700Bold" },
            ]}
          >
            Aujourd'hui
          </Text>
          <View style={styles.quickRow}>
            <QuickAction
              icon="feather"
              label="Prier 7 min"
              hint="Lumière du matin"
              onPress={() => setActivePrayer(morningPrayer)}
              colors={colors}
              accent
            />
            <QuickAction
              icon="book-open"
              label="Journal"
              hint="Note du jour"
              onPress={() => router.push("/(tabs)/prayer")}
              colors={colors}
            />
          </View>
          <View style={styles.quickRow}>
            <QuickAction
              icon="users"
              label="Mes intentions"
              hint={
                activeIntentions
                  ? `${activeIntentions} en cours`
                  : "Aucune en cours"
              }
              onPress={() => router.push("/(tabs)/prayer")}
              colors={colors}
            />
            <QuickAction
              icon="heart"
              label="Faire un don"
              hint="Soutenir une cause"
              onPress={() => router.push("/(tabs)/give")}
              colors={colors}
            />
          </View>
        </View>

        {/* Live banner */}
        {liveNow ? (
          <View style={styles.section}>
            <Pressable onPress={() => router.push("/(tabs)/live")}>
              <Card style={[styles.liveCard, { backgroundColor: colors.rose }]}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Pill label="En direct" tone="live" />
                  <Text
                    style={[
                      styles.liveTitle,
                      { color: "#FBF7EE", fontFamily: "Inter_700Bold" },
                    ]}
                  >
                    {liveNow.title}
                  </Text>
                  <Text
                    style={[
                      styles.liveHost,
                      { color: "rgba(251,247,238,0.85)", fontFamily: "Inter_400Regular" },
                    ]}
                  >
                    {liveNow.host} · {liveNow.viewers} en prière
                  </Text>
                </View>
                <View
                  style={[
                    styles.liveCircle,
                    { backgroundColor: "rgba(251,247,238,0.18)" },
                  ]}
                >
                  <Feather name="play" size={22} color="#FBF7EE" />
                </View>
              </Card>
            </Pressable>
          </View>
        ) : null}

        {/* Featured podcast */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.foreground, fontFamily: "Inter_700Bold" },
              ]}
            >
              Écoute du jour
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/podcast")}>
              <Text
                style={[
                  styles.sectionLink,
                  { color: colors.amberDeep ?? colors.accent, fontFamily: "Inter_600SemiBold" },
                ]}
              >
                Tout voir
              </Text>
            </Pressable>
          </View>
          <Pressable onPress={() => router.push("/(tabs)/podcast")}>
            <Card style={styles.featuredPodcast}>
              <Image
                source={require("@/assets/images/podcast.png")}
                style={[styles.podcastImage, { borderRadius: colors.radius - 4 }]}
                contentFit="cover"
              />
              <View style={{ flex: 1, gap: 6 }}>
                <Pill label={featuredPodcast.category} tone="amber" />
                <Text
                  style={[
                    styles.podcastTitle,
                    { color: colors.foreground, fontFamily: "Inter_700Bold" },
                  ]}
                  numberOfLines={2}
                >
                  {featuredPodcast.title}
                </Text>
                <View style={styles.podcastMeta}>
                  <Feather
                    name="user"
                    size={12}
                    color={colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.podcastMetaText,
                      { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                    ]}
                  >
                    {featuredPodcast.speaker}
                  </Text>
                  <Text
                    style={[
                      styles.podcastMetaText,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    ·
                  </Text>
                  <Text
                    style={[
                      styles.podcastMetaText,
                      { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                    ]}
                  >
                    {featuredPodcast.duration}
                  </Text>
                </View>
              </View>
            </Card>
          </Pressable>
        </View>

        {/* Guided prayers preview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.foreground, fontFamily: "Inter_700Bold" },
              ]}
            >
              Lab de prière
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/prayer")}>
              <Text
                style={[
                  styles.sectionLink,
                  { color: colors.amberDeep ?? colors.accent, fontFamily: "Inter_600SemiBold" },
                ]}
              >
                Tout voir
              </Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.prayerScroll}
          >
            {GUIDED_PRAYERS.slice(0, 4).map((p) => (
              <Pressable key={p.id} onPress={() => setActivePrayer(p)}>
                <View
                  style={[
                    styles.prayerCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.prayerIcon,
                      { backgroundColor: colors.accentSoft },
                    ]}
                  >
                    <Feather name="feather" size={18} color={colors.amberDeep} />
                  </View>
                  <View style={{ gap: 4 }}>
                    <Text
                      style={[
                        styles.prayerCardCat,
                        { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" },
                      ]}
                    >
                      {p.category.toUpperCase()}
                    </Text>
                    <Text
                      style={[
                        styles.prayerCardTitle,
                        { color: colors.foreground, fontFamily: "Inter_700Bold" },
                      ]}
                      numberOfLines={2}
                    >
                      {p.title}
                    </Text>
                  </View>
                  <View style={styles.prayerCardFooter}>
                    <Feather name="clock" size={12} color={colors.mutedForeground} />
                    <Text
                      style={[
                        styles.prayerCardDuration,
                        { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                      ]}
                    >
                      {p.duration} min
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <PrimaryButton
            label="Commencer ma journée"
            icon="sun"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => setActivePrayer(morningPrayer)}
          />
        </View>
      </ScrollView>

      <PrayerSession
        prayer={activePrayer}
        onClose={() => setActivePrayer(null)}
      />

      <AdminSheet
        visible={adminOpen}
        onClose={() => setAdminOpen(false)}
      />
    </View>
  );
}

function QuickAction({
  icon,
  label,
  hint,
  onPress,
  colors,
  accent,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  hint: string;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
  accent?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickAction,
        {
          backgroundColor: accent ? colors.foreground : colors.card,
          borderColor: accent ? "transparent" : colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View
        style={[
          styles.quickIcon,
          {
            backgroundColor: accent ? colors.accent : colors.accentSoft,
          },
        ]}
      >
        <Feather
          name={icon}
          size={18}
          color={accent ? colors.foreground : colors.amberDeep}
        />
      </View>
      <View style={{ gap: 2 }}>
        <Text
          style={[
            styles.quickLabel,
            {
              color: accent ? colors.background : colors.foreground,
              fontFamily: "Inter_700Bold",
            },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.quickHint,
            {
              color: accent
                ? "rgba(251,247,238,0.65)"
                : colors.mutedForeground,
              fontFamily: "Inter_500Medium",
            },
          ]}
        >
          {hint}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 22, marginTop: 22 },
  brandBar: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 22,
    paddingBottom: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brandLogo: {
    width: 72,
    height: 72,
  },
  brandTitle: {
    fontSize: 30,
    letterSpacing: -0.6,
    textAlign: "center",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  streakText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  verseCard: {
    padding: 22,
    overflow: "hidden",
  },
  verseTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  verseText: {
    fontSize: 23,
    color: "#FBF7EE",
    fontFamily: "Cormorant_500Medium",
    lineHeight: 32,
    letterSpacing: 0.1,
  },
  verseRef: {
    fontSize: 12,
    color: "#D4A256",
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.4,
    marginTop: 14,
    textTransform: "uppercase",
  },
  verseDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(251,247,238,0.15)",
    marginTop: 18,
  },
  versePressable: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 14,
  },
  versePressableText: {
    fontSize: 14,
    color: "#FBF7EE",
    fontFamily: "Inter_600SemiBold",
  },
  sectionTitle: {
    fontSize: 18,
    letterSpacing: -0.2,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionLink: { fontSize: 13 },
  quickRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  quickAction: {
    flex: 1,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: { fontSize: 14 },
  quickHint: { fontSize: 11 },
  liveCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
  },
  liveTitle: { fontSize: 17, letterSpacing: -0.2 },
  liveHost: { fontSize: 13 },
  liveCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  featuredPodcast: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    padding: 14,
  },
  podcastImage: {
    width: 84,
    height: 84,
  },
  podcastTitle: { fontSize: 15, lineHeight: 20, letterSpacing: -0.2 },
  podcastMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  podcastMetaText: { fontSize: 12 },
  prayerScroll: {
    gap: 12,
    paddingRight: 22,
  },
  prayerCard: {
    width: 170,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 14,
    minHeight: 150,
    justifyContent: "space-between",
  },
  prayerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  prayerCardCat: {
    fontSize: 10,
    letterSpacing: 1,
  },
  prayerCardTitle: { fontSize: 15, lineHeight: 19, letterSpacing: -0.2 },
  prayerCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  prayerCardDuration: { fontSize: 11 },
});
