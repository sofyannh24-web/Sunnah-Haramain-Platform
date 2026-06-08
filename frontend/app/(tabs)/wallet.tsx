import { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, shadow, spacing } from "@/src/theme";
import { api } from "@/src/lib/api";
import { getUserId } from "@/src/lib/session";

const QUICK_AMOUNTS = [500, 1000, 5000, 10000, 50000];

export default function WalletScreen() {
  const [balance, setBalance] = useState(0);
  const [mutations, setMutations] = useState<any[]>([]);
  const [amount, setAmount] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    const uid = await getUserId();
    const w = await api.wallet(uid);
    setBalance(w.wallet.balance);
    setMutations(w.mutations);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const deposit = async (val: number) => {
    if (!val || val <= 0) return;
    setBusy(true);
    setFeedback(null);
    try {
      const uid = await getUserId();
      await api.deposit(uid, val);
      setFeedback(`Deposit SAR ${val.toLocaleString("id-ID")} berhasil`);
      setAmount("");
      await load();
    } catch (e: any) {
      setFeedback(e?.message ?? "Gagal deposit");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
          <View style={s.header}>
            <Text style={s.title}>Wallet Travel</Text>
            <Text style={s.subtitle}>Top up saldo untuk booking otomatis.</Text>
          </View>

          <View style={s.balanceCard}>
            <Text style={s.balanceLabel}>SALDO TERSEDIA</Text>
            <Text style={s.balanceValue}>SAR {balance.toLocaleString("id-ID")}</Text>
            <View style={s.balanceFooter}>
              <Ionicons name="shield-checkmark" size={14} color="#fff" />
              <Text style={s.balanceFooterText}>Saldo terjamin & ter-enkripsi</Text>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Top Up Cepat</Text>
            <View style={s.quickGrid}>
              {QUICK_AMOUNTS.map((q) => (
                <TouchableOpacity
                  key={q}
                  style={s.quickBtn}
                  onPress={() => deposit(q)}
                  disabled={busy}
                  testID={`wallet-quick-${q}`}
                  activeOpacity={0.85}
                >
                  <Text style={s.quickBtnText}>SAR {q.toLocaleString("id-ID")}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[s.sectionTitle, { marginTop: spacing.lg }]}>Nominal Custom</Text>
            <View style={s.customRow}>
              <View style={s.inputWrap}>
                <Text style={s.inputPrefix}>SAR</Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  style={s.input}
                  testID="wallet-amount-input"
                />
              </View>
              <TouchableOpacity
                style={[s.depositBtn, busy && { opacity: 0.6 }]}
                onPress={() => deposit(Number(amount))}
                disabled={busy}
                testID="wallet-deposit-button"
                activeOpacity={0.9}
              >
                <Text style={s.depositBtnText}>{busy ? "Memproses..." : "Deposit"}</Text>
              </TouchableOpacity>
            </View>
            {feedback ? <Text style={s.feedback}>{feedback}</Text> : null}
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Mutasi</Text>
            {mutations.length === 0 ? (
              <Text style={s.empty}>Belum ada mutasi.</Text>
            ) : (
              mutations.map((m) => (
                <View key={m.id} style={s.mutationRow}>
                  <View
                    style={[
                      s.mutationIcon,
                      {
                        backgroundColor:
                          m.type === "deposit" ? `${colors.success}22` : `${colors.warning}22`,
                      },
                    ]}
                  >
                    <Ionicons
                      name={m.type === "deposit" ? "arrow-down" : "arrow-up"}
                      size={16}
                      color={m.type === "deposit" ? colors.success : colors.warning}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.mutationNote}>{m.note}</Text>
                    <Text style={s.mutationDate}>
                      {new Date(m.created_at).toLocaleString("id-ID")}
                    </Text>
                  </View>
                  <Text
                    style={[
                      s.mutationAmount,
                      { color: m.type === "deposit" ? colors.success : colors.warning },
                    ]}
                  >
                    {m.type === "deposit" ? "+" : "-"} SAR {m.amount.toLocaleString("id-ID")}
                  </Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 22, fontWeight: "700", color: colors.textMain },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  balanceCard: {
    margin: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    ...shadow.card,
  },
  balanceLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, letterSpacing: 1 },
  balanceValue: { color: "#fff", fontSize: 32, fontWeight: "800", marginTop: 8 },
  balanceFooter: {
    marginTop: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  balanceFooterText: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  section: { paddingHorizontal: spacing.lg, marginTop: spacing.md },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: colors.textMain, marginBottom: spacing.sm },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  quickBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: "#fff",
    borderColor: colors.border,
    borderWidth: 1,
  },
  quickBtnText: { fontSize: 13, fontWeight: "600", color: colors.textMain },
  customRow: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    backgroundColor: "#fff",
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
  },
  inputPrefix: { color: colors.textMuted, marginRight: 6, fontWeight: "600" },
  input: { flex: 1, color: colors.textMain, fontSize: 15 },
  depositBtn: {
    height: 50,
    paddingHorizontal: 22,
    borderRadius: radius.lg,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  depositBtnText: { color: "#fff", fontWeight: "700" },
  feedback: { marginTop: spacing.sm, fontSize: 12, color: colors.success },
  mutationRow: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    ...shadow.soft,
  },
  mutationIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  mutationNote: { fontSize: 13, fontWeight: "600", color: colors.textMain },
  mutationDate: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  mutationAmount: { fontSize: 13, fontWeight: "700" },
  empty: { color: colors.textMuted, fontSize: 13 },
});
