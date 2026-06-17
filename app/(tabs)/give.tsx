import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Card } from "@/components/ui/Card";
import { Header } from "@/components/ui/Header";
import { Pill } from "@/components/ui/Pill";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import {
  DONATION_AMOUNTS,
  DONATION_CAUSES,
  DonationCause,
} from "@/constants/data";
import { useColors } from "@/hooks/useColors";

type Frequency = "ponctuel" | "mensuel";

export default function GiveScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const [selectedCause, setSelectedCause] = useState<DonationCause | null>(null);
  const [amount, setAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("mensuel");
  const [success, setSuccess] = useState(false);

  const openCause = (cause: DonationCause) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setSelectedCause(cause);
    setAmount(25);
    setCustomAmount("");
  };

  const closeCause = () => {
    setSelectedCause(null);
    setSuccess(false);
  };

  const finalAmount = customAmount ? Number(customAmount) || 0 : amount;

  const submit = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
    }
    setSuccess(true);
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
          eyebrow="Dons"
          title="Donner, c'est aimer."
          subtitle="Soutiens des projets concrets qui annoncent l'Évangile et soulagent ceux qui souffrent."
        />

        {/* Hero card */}
        <View style={styles.section}>
          <LinearGradient
            colors={["#D4A256", "#B8862F"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { borderRadius: colors.radius }]}
          >
            <View style={styles.heroIcon}>
              <Feather name="heart" size={22} color="#0F1130" />
            </View>
            <Text style={styles.heroTitle}>
              Chaque geste fait pousser quelque chose de bon.
            </Text>
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatNumber}>726</Text>
                <Text style={styles.heroStatLabel}>donateurs ce mois</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatNumber}>24 930 €</Text>
                <Text style={styles.heroStatLabel}>récoltés</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Causes */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.foreground, fontFamily: "Inter_700Bold" },
            ]}
          >
            Causes à soutenir
          </Text>
          <View style={{ gap: 12 }}>
            {DONATION_CAUSES.map((cause) => {
              const pct = Math.min(1, cause.raised / cause.goal);
              return (
                <Pressable
                  key={cause.id}
                  onPress={() => openCause(cause)}
                >
                  <Card>
                    <View style={styles.causeTop}>
                      <Pill label={`${cause.supporters} donateurs`} tone="amber" />
                    </View>
                    <Text
                      style={[
                        styles.causeTitle,
                        { color: colors.foreground, fontFamily: "Inter_700Bold" },
                      ]}
                    >
                      {cause.title}
                    </Text>
                    <Text
                      style={[
                        styles.causeBody,
                        { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
                      ]}
                    >
                      {cause.description}
                    </Text>

                    <View
                      style={[
                        styles.progressTrack,
                        { backgroundColor: colors.muted },
                      ]}
                    >
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${pct * 100}%`,
                            backgroundColor: colors.accent,
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.progressMeta}>
                      <Text
                        style={[
                          styles.progressAmount,
                          { color: colors.foreground, fontFamily: "Inter_700Bold" },
                        ]}
                      >
                        {cause.raised.toLocaleString("fr-FR")} €
                      </Text>
                      <Text
                        style={[
                          styles.progressGoal,
                          { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                        ]}
                      >
                        sur {cause.goal.toLocaleString("fr-FR")} €
                      </Text>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Tax / trust */}
        <View style={styles.section}>
          <Card variant="ghost" style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
            <View
              style={[
                styles.trustIcon,
                { backgroundColor: colors.background },
              ]}
            >
              <Feather name="shield" size={18} color={colors.foreground} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.trustTitle,
                  { color: colors.foreground, fontFamily: "Inter_700Bold" },
                ]}
              >
                Reçu fiscal automatique
              </Text>
              <Text
                style={[
                  styles.trustText,
                  { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
                ]}
              >
                66 % de ton don déductible. Le reçu t'est envoyé chaque année.
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      {/* Donation modal */}
      <Modal
        visible={!!selectedCause}
        transparent
        animationType="slide"
        onRequestClose={closeCause}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.background,
                paddingBottom: insets.bottom + 16,
              },
            ]}
          >
            <View style={styles.modalHandle} />

            {!success ? (
              <>
                <Text
                  style={[
                    styles.modalTitle,
                    { color: colors.foreground, fontFamily: "Inter_700Bold" },
                  ]}
                >
                  {selectedCause?.title}
                </Text>
                <Text
                  style={[
                    styles.modalSubtitle,
                    { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
                  ]}
                >
                  Choisis le montant de ton don.
                </Text>

                <View style={styles.freqRow}>
                  {(["ponctuel", "mensuel"] as Frequency[]).map((f) => {
                    const active = frequency === f;
                    return (
                      <Pressable
                        key={f}
                        onPress={() => setFrequency(f)}
                        style={[
                          styles.freqBtn,
                          {
                            backgroundColor: active
                              ? colors.foreground
                              : colors.muted,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.freqText,
                            {
                              color: active ? colors.background : colors.foreground,
                              fontFamily: "Inter_700Bold",
                            },
                          ]}
                        >
                          {f === "mensuel" ? "Mensuel" : "Ponctuel"}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.amountGrid}>
                  {DONATION_AMOUNTS.map((a) => {
                    const active = !customAmount && amount === a;
                    return (
                      <Pressable
                        key={a}
                        onPress={() => {
                          setAmount(a);
                          setCustomAmount("");
                        }}
                        style={[
                          styles.amountChip,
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
                            styles.amountText,
                            {
                              color: active ? colors.background : colors.foreground,
                              fontFamily: "Inter_700Bold",
                            },
                          ]}
                        >
                          {a} €
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View
                  style={[
                    styles.customInput,
                    { borderColor: colors.border, borderRadius: colors.radius },
                  ]}
                >
                  <TextInput
                    value={customAmount}
                    onChangeText={(v) => setCustomAmount(v.replace(/[^0-9]/g, ""))}
                    placeholder="Autre montant"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="number-pad"
                    style={[
                      styles.customInputField,
                      {
                        color: colors.foreground,
                        fontFamily: "Inter_600SemiBold",
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.customInputCurrency,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    €
                  </Text>
                </View>

                <View
                  style={[
                    styles.summary,
                    { backgroundColor: colors.muted, borderRadius: colors.radius },
                  ]}
                >
                  <Text
                    style={[
                      styles.summaryLabel,
                      { color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
                    ]}
                  >
                    Après réduction d'impôt :
                  </Text>
                  <Text
                    style={[
                      styles.summaryValue,
                      { color: colors.foreground, fontFamily: "Inter_700Bold" },
                    ]}
                  >
                    {Math.round(finalAmount * 0.34)} €
                  </Text>
                </View>

                <View style={styles.modalActions}>
                  <PrimaryButton
                    label="Annuler"
                    variant="outline"
                    onPress={closeCause}
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    label={`Donner ${finalAmount} €`}
                    icon="heart"
                    variant="primary"
                    onPress={submit}
                    disabled={finalAmount <= 0}
                    style={{ flex: 1.4 }}
                  />
                </View>
              </>
            ) : (
              <View style={styles.successWrap}>
                <View
                  style={[
                    styles.successIcon,
                    { backgroundColor: colors.accentSoft },
                  ]}
                >
                  <Feather name="check" size={28} color={colors.amberDeep} />
                </View>
                <Text
                  style={[
                    styles.successTitle,
                    { color: colors.foreground, fontFamily: "Inter_700Bold" },
                  ]}
                >
                  Merci pour ton don.
                </Text>
                <Text
                  style={[
                    styles.successText,
                    { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
                  ]}
                >
                  Ton geste de {finalAmount} € soutient « {selectedCause?.title} ». Que Dieu te le rende au centuple.
                </Text>
                <PrimaryButton
                  label="Retour"
                  variant="primary"
                  size="lg"
                  fullWidth
                  onPress={closeCause}
                  style={{ marginTop: 18 }}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 22, marginTop: 22 },
  hero: {
    padding: 24,
    gap: 16,
    overflow: "hidden",
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(15,17,48,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    color: "#0F1130",
    fontFamily: "Cormorant_700Bold",
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  heroStat: {
    flex: 1,
    gap: 2,
  },
  heroStatNumber: {
    color: "#0F1130",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.4,
  },
  heroStatLabel: {
    color: "rgba(15,17,48,0.7)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  heroDivider: {
    width: 1,
    height: 38,
    backgroundColor: "rgba(15,17,48,0.18)",
    marginHorizontal: 14,
  },
  sectionTitle: {
    fontSize: 18,
    letterSpacing: -0.2,
    marginBottom: 12,
  },
  causeTop: { flexDirection: "row", gap: 8, marginBottom: 10 },
  causeTitle: { fontSize: 17, letterSpacing: -0.2, lineHeight: 22, marginBottom: 6 },
  causeBody: { fontSize: 13, lineHeight: 19 },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    marginTop: 14,
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressMeta: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    marginTop: 8,
  },
  progressAmount: { fontSize: 16, letterSpacing: -0.2 },
  progressGoal: { fontSize: 12 },
  trustIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  trustTitle: { fontSize: 14 },
  trustText: { fontSize: 12, lineHeight: 17, marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,17,48,0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    paddingHorizontal: 22,
    paddingTop: 12,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  modalHandle: {
    alignSelf: "center",
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(0,0,0,0.15)",
    marginBottom: 18,
  },
  modalTitle: { fontSize: 22, letterSpacing: -0.3, lineHeight: 26 },
  modalSubtitle: { fontSize: 13, marginTop: 4, marginBottom: 18 },
  freqRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 18,
  },
  freqBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: "center",
  },
  freqText: { fontSize: 13, letterSpacing: 0.2 },
  amountGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  amountChip: {
    flexBasis: "30%",
    flexGrow: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
  },
  amountText: { fontSize: 16, letterSpacing: -0.2 },
  customInput: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  customInputField: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  customInputCurrency: { fontSize: 16, fontFamily: "Inter_700Bold" },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    marginTop: 14,
  },
  summaryLabel: { fontSize: 13 },
  summaryValue: { fontSize: 16 },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
  successWrap: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 24,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: { fontSize: 22, letterSpacing: -0.3 },
  successText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    paddingHorizontal: 12,
  },
});
