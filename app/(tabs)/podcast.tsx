import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Card } from "@/components/ui/Card";
import { Header } from "@/components/ui/Header";
import { Pill } from "@/components/ui/Pill";
import { PODCASTS, Podcast } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function PodcastScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { isFavorite, toggleFavorite } = useApp();
  const [filter, setFilter] = useState<string>("Tous");
  const [playing, setPlaying] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(PODCASTS.map((p) => p.category));
    return ["Tous", ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    if (filter === "Tous") return PODCASTS;
    return PODCASTS.filter((p) => p.category === filter);
  }, [filter]);

  const featured = PODCASTS[0];

  const togglePlay = (id: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setPlaying((cur) => (cur === id ? null : id));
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
          eyebrow="Podcasts"
          title="Nourrir ta foi."
          subtitle="Enseignements, méditations et témoignages à écouter partout."
        />

        {/* Featured */}
        <View style={styles.section}>
          <Card style={styles.featured}>
            <Image
              source={require("@/assets/images/podcast.png")}
              style={[styles.featuredImage, { borderRadius: colors.radius - 4 }]}
              contentFit="cover"
            />
            <View style={styles.featuredOverlay}>
              <Pill label="À la une" tone="amber" />
              <Text
                style={[
                  styles.featuredTitle,
                  { color: "#FBF7EE", fontFamily: "Inter_700Bold" },
                ]}
              >
                {featured.title}
              </Text>
              <Text
                style={[
                  styles.featuredSpeaker,
                  { color: "rgba(251,247,238,0.85)", fontFamily: "Inter_500Medium" },
                ]}
              >
                {featured.speaker} · {featured.duration}
              </Text>

              <Pressable
                onPress={() => togglePlay(featured.id)}
                style={[styles.featuredPlay, { backgroundColor: colors.accent }]}
              >
                <Feather
                  name={playing === featured.id ? "pause" : "play"}
                  size={20}
                  color={colors.foreground}
                />
                <Text
                  style={[
                    styles.featuredPlayText,
                    { color: colors.foreground, fontFamily: "Inter_700Bold" },
                  ]}
                >
                  {playing === featured.id ? "En écoute" : "Écouter"}
                </Text>
              </Pressable>
            </View>
          </Card>
        </View>

        {/* Filters */}
        <View style={styles.section}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {categories.map((c) => {
              const active = filter === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setFilter(c)}
                  style={[
                    styles.filterChip,
                    {
                      borderColor: active ? colors.foreground : colors.border,
                      backgroundColor: active
                        ? colors.foreground
                        : colors.background,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color: active ? colors.background : colors.foreground,
                        fontFamily: "Inter_600SemiBold",
                      },
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* List */}
        <View style={styles.section}>
          <View style={{ gap: 10 }}>
            {filtered.map((p) => (
              <PodcastRow
                key={p.id}
                podcast={p}
                playing={playing === p.id}
                onPlay={() => togglePlay(p.id)}
                favorited={isFavorite(p.id)}
                onFavorite={() => toggleFavorite(p.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function PodcastRow({
  podcast,
  playing,
  onPlay,
  favorited,
  onFavorite,
}: {
  podcast: Podcast;
  playing: boolean;
  onPlay: () => void;
  favorited: boolean;
  onFavorite: () => void;
}) {
  const colors = useColors();

  return (
    <Card style={styles.row}>
      <View style={styles.rowTop}>
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.rowMeta}>
            <Pill label={podcast.category} tone="amber" />
            {podcast.isNew ? <Pill label="Nouveau" tone="ink" /> : null}
          </View>
          <Text
            style={[
              styles.rowTitle,
              { color: colors.foreground, fontFamily: "Inter_700Bold" },
            ]}
          >
            {podcast.title}
          </Text>
          <Text
            style={[
              styles.rowSpeaker,
              { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
            ]}
          >
            {podcast.speaker}
          </Text>
        </View>
        <Pressable onPress={onFavorite} hitSlop={10} style={styles.favBtn}>
          <Feather
            name={favorited ? "heart" : "heart"}
            size={18}
            color={favorited ? colors.rose : colors.mutedForeground}
            style={favorited ? { opacity: 1 } : { opacity: 0.6 }}
          />
        </Pressable>
      </View>

      <Text
        style={[
          styles.rowDescription,
          { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
        ]}
        numberOfLines={2}
      >
        {podcast.description}
      </Text>

      <View style={styles.rowFooter}>
        <View style={styles.rowFooterLeft}>
          <Feather name="clock" size={12} color={colors.mutedForeground} />
          <Text
            style={[
              styles.rowFooterText,
              { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
            ]}
          >
            {podcast.duration}
          </Text>
          <Text
            style={[
              styles.rowFooterText,
              { color: colors.mutedForeground },
            ]}
          >
            ·
          </Text>
          <Text
            style={[
              styles.rowFooterText,
              { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
            ]}
          >
            {podcast.date}
          </Text>
        </View>
        <Pressable
          onPress={onPlay}
          style={[
            styles.playBtn,
            {
              backgroundColor: playing ? colors.accent : colors.foreground,
            },
          ]}
        >
          <Feather
            name={playing ? "pause" : "play"}
            size={16}
            color={playing ? colors.foreground : colors.background}
          />
        </Pressable>
      </View>

      {playing ? <PlayerBar colors={colors} /> : null}
    </Card>
  );
}

function PlayerBar({ colors }: { colors: ReturnType<typeof useColors> }) {
  return (
    <View style={[styles.playerBar, { backgroundColor: colors.muted }]}>
      <View
        style={[
          styles.playerProgress,
          { backgroundColor: colors.accent },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 22, marginTop: 18 },
  featured: {
    padding: 0,
    overflow: "hidden",
    minHeight: 240,
    backgroundColor: "#0F1130",
  },
  featuredImage: {
    width: "100%",
    height: 240,
    opacity: 0.45,
  },
  featuredOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: 22,
    justifyContent: "flex-end",
    gap: 8,
  },
  featuredTitle: { fontSize: 22, letterSpacing: -0.3, lineHeight: 26 },
  featuredSpeaker: { fontSize: 13 },
  featuredPlay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    alignSelf: "flex-start",
    marginTop: 12,
  },
  featuredPlayText: { fontSize: 14, letterSpacing: 0.2 },
  filtersRow: { gap: 8, paddingRight: 22 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  filterChipText: { fontSize: 12, letterSpacing: 0.3 },
  row: {},
  rowTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  rowMeta: {
    flexDirection: "row",
    gap: 6,
  },
  rowTitle: { fontSize: 16, letterSpacing: -0.2, lineHeight: 21 },
  rowSpeaker: { fontSize: 12 },
  rowDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  rowFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
  },
  rowFooterLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rowFooterText: { fontSize: 12 },
  favBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  playBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  playerBar: {
    height: 3,
    borderRadius: 2,
    marginTop: 14,
    overflow: "hidden",
  },
  playerProgress: {
    width: "35%",
    height: "100%",
  },
});
