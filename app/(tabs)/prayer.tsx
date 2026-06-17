import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Modal, Alert,
  Platform,
  Pressable,
  SectionList,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Card } from "@/components/ui/Card";
import { Header } from "@/components/ui/Header";
import { Pill } from "@/components/ui/Pill";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { PrayerRequest, useApp } from "@/contexts/AppContext";
import { GUIDED_PRAYERS, GuidedPrayer } from "@/constants/data";
import { useColors } from "@/hooks/useColors";
import { PrayerSession } from "@/components/PrayerSession";

const TABS = ["Guidées", "Intentions", "Journal"] as const;
const CATEGORIES: PrayerRequest["category"][] = [
  "Famille",
  "Santé",
  "Travail",
  "Monde",
  "Personnel",
];

export default function PrayerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const {
    prayerRequests,
    addPrayerRequest,
    prayForRequest,
    toggleAnswered,
    removePrayerRequest,
    journal,
    addJournalEntry,
    removeJournalEntry,
  } = useApp();

  const [tab, setTab] = useState<(typeof TABS)[number]>("Guidées");
  const [activePrayer, setActivePrayer] = useState<GuidedPrayer | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [reqOpen, setReqOpen] = useState(false);
  const [reqTitle, setReqTitle] = useState("");
  const [reqIntention, setReqIntention] = useState("");
  const [reqCategory, setReqCategory] = useState<PrayerRequest["category"]>("Personnel");

  const [journalOpen, setJournalOpen] = useState(false);
  const [journalText, setJournalText] = useState("");

  // Filtrage dynamique des intentions et du journal
  const filteredIntentions = useMemo(() => {
    return prayerRequests.filter(r => 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      r.intention.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [prayerRequests, searchQuery]);

  const filteredJournal = useMemo(() => {
    return journal.filter(j => 
      j.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
      j.prompt.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [journal, searchQuery]);

  // Transformation des données pour SectionList
  const prayerSections = useMemo(() => {
    const groups: Record<string, GuidedPrayer[]> = {};
    GUIDED_PRAYERS.forEach((p) => {
      if (!groups[p.category]) groups[p.category] = [];
      groups[p.category].push(p);
    });
    return Object.entries(groups).map(([title, data]) => ({ title, data }));
  }, []);

  const submitRequest = () => {
    if (!reqTitle.trim()) return;
    try {
      addPrayerRequest({
        title: reqTitle.trim(),
        intention: reqIntention.trim(),
        category: reqCategory,
      });
      setReqTitle("");
      setReqIntention("");
      setReqCategory("Personnel");
      setReqOpen(false);
    } catch (error) {
      Alert.alert("Erreur", "Impossible d'enregistrer votre intention.");
    }
  };

  const submitJournal = () => {
    if (!journalText.trim()) return;
    try {
      addJournalEntry({
        prompt: "Ce que je veux confier",
        content: journalText.trim(),
      });
      setJournalText("");
      setJournalOpen(false);
    } catch (error) {
      Alert.alert("Erreur", "Le journal n'a pas pu être sauvegardé.");
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header static component to be used in ListHeaderComponent or rendered separately */}
      <View style={{ flex: 1 }}>
        <Header
          eyebrow="Lab de prière"
          title="S'arrêter, écouter, déposer."
          subtitle="Un espace pour entrer dans la prière au rythme qui te convient."
        />

        {/* Tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.muted }]}>
          {TABS.map((t) => {
            const active = tab === t;
            return (
              <Pressable
                key={t}
                onPress={() => {
                  if (Platform.OS !== "web") {
                    Haptics.selectionAsync().catch(() => {});
                  }
                  setTab(t);
                }}
                style={[
                  styles.tab,
                  active && { backgroundColor: colors.background },
                ]}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: active ? colors.foreground : colors.mutedForeground,
                      fontFamily: active ? "Inter_700Bold" : "Inter_500Medium",
                    },
                  ]}
                >
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Search Bar - Visible uniquement pour Intentions et Journal */}
        {tab !== "Guidées" && (
          <View style={styles.searchContainer}>
            <Feather name="search" size={16} color={colors.mutedForeground} style={styles.searchIcon} />
            <TextInput
              placeholder={tab === "Intentions" ? "Chercher une intention..." : "Chercher dans le journal..."}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={colors.mutedForeground}
              style={[styles.searchInput, { color: colors.foreground, backgroundColor: colors.muted }]}
            />
          </View>
        )}

        {tab === "Guidées" ? (
          <SectionList
            sections={prayerSections}
            keyExtractor={(item) => item.id}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: insets.bottom + 100 }}
            renderSectionHeader={({ section: { title } }) => (
              <Text style={[styles.catTitle, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", marginTop: 18 }]}>
                {title.toUpperCase()}
              </Text>
            )}
            renderItem={({ item: p }) => (
              <Pressable onPress={() => setActivePrayer(p)} style={{ marginBottom: 10 }}>
                      <Card style={styles.prayerRow}>
                        <View
                          style={[
                            styles.prayerCircle,
                            { backgroundColor: colors.accentSoft },
                          ]}
                        >
                          <Feather
                            name="feather"
                            size={20}
                            color={colors.amberDeep}
                          />
                        </View>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text
                            style={[
                              styles.prayerTitle,
                              { color: colors.foreground, fontFamily: "Inter_700Bold" },
                            ]}
                          >
                            {p.title}
                          </Text>
                          <View style={styles.prayerMeta}>
                            <Feather
                              name="clock"
                              size={12}
                              color={colors.mutedForeground}
                            />
                            <Text
                              style={[
                                styles.prayerMetaText,
                                { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                              ]}
                            >
                              {p.duration} min
                            </Text>
                            <Text
                              style={[
                                styles.prayerMetaText,
                                { color: colors.mutedForeground },
                              ]}
                            >
                              ·
                            </Text>
                            <Text
                              style={[
                                styles.prayerMetaText,
                                { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                              ]}
                            >
                              {p.scripture}
                            </Text>
                          </View>
                        </View>
                        <Feather
                          name="play"
                          size={18}
                          color={colors.mutedForeground}
                        />
                      </Card>
                    </Pressable>
            )}
          />
        ) : null}

        {tab === "Intentions" && (
          <View style={styles.section}>
            <PrimaryButton
              label="Nouvelle intention"
              icon="plus"
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => setReqOpen(true)}
            />

            {prayerRequests.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="inbox" size={32} color={colors.mutedForeground} />
                <Text
                  style={[
                    styles.emptyTitle,
                    { color: colors.foreground, fontFamily: "Inter_700Bold" },
                  ]}
                >
                  Aucune intention pour l'instant
                </Text>
                <Text
                  style={[
                    styles.emptyText,
                    { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
                  ]}
                >
                  Note ce que tu veux confier au Seigneur. Tu pourras prier pour cette intention chaque jour.
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredIntentions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ gap: 10, marginTop: 16, paddingBottom: insets.bottom + 100 }}
                renderItem={({ item: r }) => (
                  <Card>
                    <View style={styles.intentionTop}>
                      <Pill
                        label={r.category}
                        tone={r.answered ? "amber" : "default"}
                      />
                      {r.answered ? (
                        <Pill label="Exaucée" tone="amber" />
                      ) : null}
                    </View>
                    <Text
                      style={[
                        styles.intentionTitle,
                        { color: colors.foreground, fontFamily: "Inter_700Bold" },
                      ]}
                    >
                      {r.title}
                    </Text>
                    {r.intention ? (
                      <Text
                        style={[
                          styles.intentionBody,
                          { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
                        ]}
                      >
                        {r.intention}
                      </Text>
                    ) : null}
                    <View style={styles.intentionMeta}>
                      <Feather name="users" size={12} color={colors.mutedForeground} />
                      <Text
                        style={[
                          styles.intentionMetaText,
                          { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                        ]}
                      >
                        {r.prayedCount} {r.prayedCount <= 1 ? "prière" : "prières"}
                      </Text>
                    </View>
                    <View style={styles.intentionActions}>
                      <PrimaryButton
                        label="J'ai prié"
                        icon="heart"
                        variant="amber"
                        onPress={() => prayForRequest(r.id)}
                      />
                      <Pressable
                        onPress={() => toggleAnswered(r.id)}
                        style={[styles.iconBtn, { borderColor: colors.border }]}
                        hitSlop={6}
                      >
                        <Feather
                          name={r.answered ? "rotate-ccw" : "check"}
                          size={16}
                          color={colors.foreground}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() => removePrayerRequest(r.id)}
                        style={[styles.iconBtn, { borderColor: colors.border }]}
                        hitSlop={6}
                      >
                        <Feather
                          name="trash-2"
                          size={16}
                          color={colors.destructive}
                        />
                      </Pressable>
                    </View>
                  </Card>
                )}
              />
            )}
          </View>
        )}

        {tab === "Journal" && (
          <View style={styles.section}>
            <PrimaryButton
              label="Écrire dans mon journal"
              icon="edit-3"
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => setJournalOpen(true)}
            />

            {journal.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="book" size={32} color={colors.mutedForeground} />
                <Text
                  style={[
                    styles.emptyTitle,
                    { color: colors.foreground, fontFamily: "Inter_700Bold" },
                  ]}
                >
                  Ton journal est vide
                </Text>
                <Text
                  style={[
                    styles.emptyText,
                    { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
                  ]}
                >
                  Garde la trace de ce que tu reçois dans la prière. Une parole, un appel, une consolation.
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredJournal}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ gap: 10, marginTop: 16, paddingBottom: insets.bottom + 100 }}
                renderItem={({ item: j }) => (
                  <Card>
                    <Text
                      style={[
                        styles.journalDate,
                        { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" },
                      ]}
                    >
                      {formatDate(j.date).toUpperCase()}
                    </Text>
                    <Text
                      style={[
                        styles.journalPrompt,
                        { color: colors.amberDeep ?? colors.accent, fontFamily: "Inter_500Medium" },
                      ]}
                    >
                      {j.prompt}
                    </Text>
                    <Text
                      style={[
                        styles.journalContent,
                        { color: colors.foreground, fontFamily: "Cormorant_500Medium" },
                      ]}
                    >
                      {j.content}
                    </Text>
                    <Pressable
                      onPress={() => removeJournalEntry(j.id)}
                      style={styles.journalDelete}
                      hitSlop={8}
                    >
                      <Feather
                        name="trash-2"
                        size={14}
                        color={colors.mutedForeground}
                      />
                    </Pressable>
                  </Card>
                )}
              />
            )}
          </View>
        )}
      </View>

      <PrayerSession
        prayer={activePrayer}
        onClose={() => setActivePrayer(null)}
      />

      {/* Add intention modal */}
      <Modal
        visible={reqOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setReqOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.background,
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                paddingBottom: insets.bottom + 16,
              },
            ]}
          >
            <View style={styles.modalHandle} />
            <Text
              style={[
                styles.modalTitle,
                { color: colors.foreground, fontFamily: "Inter_700Bold" },
              ]}
            >
              Nouvelle intention
            </Text>
            <Text
              style={[
                styles.modalSubtitle,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              Confie à Dieu ce que tu portes.
            </Text>

            <Text style={[styles.label, { color: colors.foreground }]}>Titre</Text>
            <TextInput
              value={reqTitle}
              onChangeText={setReqTitle}
              placeholder="Ex. Pour la santé de ma mère"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                },
              ]}
            />

            <Text style={[styles.label, { color: colors.foreground }]}>
              Intention
            </Text>
            <TextInput
              value={reqIntention}
              onChangeText={setReqIntention}
              placeholder="Décris en quelques mots ce que tu veux confier"
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
              style={[
                styles.input,
                styles.inputMulti,
                {
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                },
              ]}
            />

            <Text style={[styles.label, { color: colors.foreground }]}>
              Catégorie
            </Text>
            <View style={styles.catRow}>
              {CATEGORIES.map((c) => {
                const active = reqCategory === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setReqCategory(c)}
                    style={[
                      styles.catChip,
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
                        styles.catChipText,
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
            </View>

            <View style={styles.modalActions}>
              <PrimaryButton
                label="Annuler"
                variant="outline"
                onPress={() => setReqOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Ajouter"
                icon="check"
                variant="primary"
                onPress={submitRequest}
                disabled={!reqTitle.trim()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Journal modal */}
      <Modal
        visible={journalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setJournalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.background,
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                paddingBottom: insets.bottom + 16,
              },
            ]}
          >
            <View style={styles.modalHandle} />
            <Text
              style={[
                styles.modalTitle,
                { color: colors.foreground, fontFamily: "Inter_700Bold" },
              ]}
            >
              Ce que je veux confier
            </Text>
            <Text
              style={[
                styles.modalSubtitle,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              Écris librement. Ce qui est dans ton cœur a sa place ici.
            </Text>

            <TextInput
              value={journalText}
              onChangeText={setJournalText}
              placeholder="Aujourd'hui, je remercie pour..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              style={[
                styles.input,
                styles.inputJournal,
                {
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                  fontFamily: "Cormorant_500Medium",
                  fontSize: 18,
                },
              ]}
            />

            <View style={styles.modalActions}>
              <PrimaryButton
                label="Annuler"
                variant="outline"
                onPress={() => setJournalOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Sauvegarder"
                icon="check"
                variant="primary"
                onPress={submitJournal}
                disabled={!journalText.trim()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 22, marginTop: 18 },
  tabs: {
    marginHorizontal: 22,
    marginTop: 14,
    padding: 4,
    borderRadius: 999,
    flexDirection: "row",
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
  },
  searchContainer: {
    marginHorizontal: 22,
    marginTop: 18,
    position: 'relative',
    justifyContent: 'center'
  },
  searchIcon: { position: 'absolute', left: 14, zIndex: 1 },
  searchInput: {
    paddingVertical: 10,
    paddingLeft: 40,
    paddingRight: 14,
    borderRadius: 12,
    fontSize: 14,
  },
  tabLabel: { fontSize: 13 },
  catTitle: {
    fontSize: 11,
    letterSpacing: 1.4,
    marginBottom: 8,
    paddingLeft: 4,
  },
  prayerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  prayerCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  prayerTitle: { fontSize: 16, letterSpacing: -0.2 },
  prayerMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  prayerMetaText: { fontSize: 12 },
  empty: {
    alignItems: "center",
    paddingVertical: 56,
    gap: 10,
  },
  emptyTitle: { fontSize: 16 },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 28,
    lineHeight: 19,
  },
  intentionTop: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  intentionTitle: { fontSize: 17, letterSpacing: -0.2, marginBottom: 4 },
  intentionBody: { fontSize: 14, lineHeight: 20 },
  intentionMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  intentionMetaText: { fontSize: 12 },
  intentionActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
    alignItems: "center",
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  journalDate: {
    fontSize: 11,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  journalPrompt: { fontSize: 12, marginBottom: 8, letterSpacing: 0.4 },
  journalContent: { fontSize: 18, lineHeight: 26 },
  journalDelete: {
    position: "absolute",
    top: 14,
    right: 14,
    padding: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,17,48,0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  modalHandle: {
    alignSelf: "center",
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(0,0,0,0.15)",
    marginBottom: 18,
  },
  modalTitle: { fontSize: 22, letterSpacing: -0.3 },
  modalSubtitle: { fontSize: 13, marginTop: 4, marginBottom: 18 },
  label: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  inputMulti: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  inputJournal: {
    minHeight: 180,
    textAlignVertical: "top",
    paddingTop: 14,
    marginTop: 16,
  },
  catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  catChipText: { fontSize: 12, letterSpacing: 0.3 },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
});
