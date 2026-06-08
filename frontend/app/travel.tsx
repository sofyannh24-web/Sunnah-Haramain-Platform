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
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { api } from "@/src/lib/api";
import { getUserId } from "@/src/lib/session";
import { colors, radius, shadow, spacing } from "@/src/theme";
import { Chip } from "@/src/components/Chip";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "bookings", label: "Booking" },
  { key: "jamaah", label: "Jamaah" },
  { key: "invoices", label: "Invoice" },
] as const;

export default function TravelDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("overview");
  const [bookings, setBookings] = useState<any[]>([]);
  const [jamaah, setJamaah] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", passport: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const uid = await getUserId();
    const [b, j, i] = await Promise.all([
      api.listBookings(uid),
      api.listJamaah(uid),
      api.listInvoices(uid),
    ]);
    setBookings(b);
    setJamaah(j);
    setInvoices(i);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const addJamaah = async () => {
    if (!form.name || !form.passport) return;
    setBusy(true);
    try {
      const uid = await getUserId();
      await api.addJamaah({ user_id: uid, name: form.name, passport: form.passport });
      setForm({ name: "", passport: "" });
      await load();
    } finally {
      setBusy(false);
    }
  };

  const totalRev = invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.amount, 0);
  const totalUnpaid = invoices
    .filter((i) => i.status === "unpaid")
    .reduce((s, i) => s + i.amount, 0);

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} testID="travel-back">
            <Ionicons name="chevron-back" size={22} color={colors.textMain} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>Travel Dashboard</Text>
            <Text style={s.subtitle}>Kelola booking, jamaah & invoice Anda.</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chipsRow}
        >
          {TABS.map((t) => (
            <Chip
              key={t.key}
              label={t.label}
              active={tab === t.key}
              onPress={() => setTab(t.key)}
              testID={`travel-tab-${t.key}`}
            />
          ))}
        </ScrollView>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 140 }}>
          {tab === "overview" ? (
            <View style={s.bento}>
              <Tile
                icon="calendar"
                label="Total Booking"
                value={String(bookings.length)}
                color={colors.primary}
              />
              <Tile
                icon="people"
                label="Jamaah Terdaftar"
                value={String(jamaah.length)}
                color={colors.secondary}
              />
              <Tile
                icon="cash"
                label="Revenue Paid"
                value={`SAR ${totalRev.toLocaleString("id-ID")}`}
                color={colors.success}
              />
              <Tile
                icon="alert-circle"
                label="Belum Dibayar"
                value={`SAR ${totalUnpaid.toLocaleString("id-ID")}`}
                color={colors.warning}
              />
            </View>
          ) : null}

          {tab === "bookings" ? (
            bookings.length === 0 ? (
              <Text style={s.empty}>Belum ada booking.</Text>
            ) : (
              bookings.map((b) => (
                <View key={b.id} style={s.row}>
                  <Text style={s.rowTitle}>{b.item_name}</Text>
                  <Text style={s.rowMeta}>
                    {b.guests} pax • SAR {b.total_price.toLocaleString("id-ID")}
                  </Text>
                  <View style={[s.statusPill, statusStyle(b.status)]}>
                    <Text style={[s.statusText, { color: statusColor(b.status) }]}>
                      {b.status}
                    </Text>
                  </View>
                </View>
              ))
            )
          ) : null}

          {tab === "jamaah" ? (
            <View>
              <View style={s.formCard}>
                <Text style={s.formTitle}>Tambah Jamaah</Text>
                <TextInput
                  placeholder="Nama lengkap"
                  placeholderTextColor={colors.textMuted}
                  value={form.name}
                  onChangeText={(name) => setForm({ ...form, name })}
                  style={s.input}
                  testID="jamaah-name-input"
                />
                <TextInput
                  placeholder="Nomor passport"
                  placeholderTextColor={colors.textMuted}
                  value={form.passport}
                  onChangeText={(passport) => setForm({ ...form, passport })}
                  style={s.input}
                  testID="jamaah-passport-input"
                />
                <TouchableOpacity
                  style={[s.addBtn, busy && { opacity: 0.6 }]}
                  onPress={addJamaah}
                  disabled={busy}
                  testID="jamaah-add-btn"
                >
                  <Text style={s.addBtnText}>{busy ? "Menyimpan..." : "Tambah Jamaah"}</Text>
                </TouchableOpacity>
              </View>
              {jamaah.length === 0 ? (
                <Text style={s.empty}>Belum ada jamaah.</Text>
              ) : (
                jamaah.map((j) => (
                  <View key={j.id} style={s.row}>
                    <Text style={s.rowTitle}>{j.name}</Text>
                    <Text style={s.rowMeta}>Passport: {j.passport}</Text>
                    <Text style={s.rowMeta}>Visa: {j.visa_status}</Text>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {tab === "invoices" ? (
            invoices.length === 0 ? (
              <Text style={s.empty}>Belum ada invoice.</Text>
            ) : (
              invoices.map((i) => (
                <View key={i.id} style={s.row}>
                  <Text style={s.rowTitle}>{i.item_name}</Text>
                  <Text style={s.rowMeta}>
                    INV • {i.id.slice(0, 8)} • SAR {i.amount.toLocaleString("id-ID")}
                  </Text>
                  <View style={[s.statusPill, statusStyle(i.status)]}>
                    <Text style={[s.statusText, { color: statusColor(i.status) }]}>
                      {i.status}
                    </Text>
                  </View>
                </View>
              ))
            )
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Tile({
  icon,
  label,
  value,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={[s.tile, { borderTopColor: color }]}>
      <View style={[s.tileIcon, { backgroundColor: `${color}22` }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={s.tileLabel}>{label}</Text>
      <Text style={s.tileValue}>{value}</Text>
    </View>
  );
}

function statusColor(st: string) {
  return (
    {
      pending: colors.warning,
      confirmed: colors.success,
      completed: colors.primary,
      cancelled: colors.danger,
      paid: colors.success,
      unpaid: colors.warning,
      refund: colors.danger,
    } as Record<string, string>
  )[st] ?? colors.textMuted;
}
function statusStyle(st: string) {
  return { backgroundColor: `${statusColor(st)}22` };
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: { fontSize: 18, fontWeight: "700", color: colors.textMain },
  subtitle: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  chipsRow: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm },
  bento: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginTop: spacing.sm },
  tile: {
    width: "47%",
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderTopWidth: 3,
    ...shadow.soft,
  },
  tileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  tileLabel: { fontSize: 11, color: colors.textMuted },
  tileValue: { fontSize: 18, fontWeight: "800", color: colors.textMain, marginTop: 4 },
  row: {
    backgroundColor: "#fff",
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    ...shadow.soft,
  },
  rowTitle: { fontSize: 14, fontWeight: "700", color: colors.textMain },
  rowMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  statusPill: {
    marginTop: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  statusText: { fontSize: 10, fontWeight: "800", textTransform: "uppercase" },
  empty: { color: colors.textMuted, textAlign: "center", marginTop: spacing.xl },
  formCard: {
    backgroundColor: "#fff",
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
    ...shadow.soft,
  },
  formTitle: { fontSize: 14, fontWeight: "700", color: colors.textMain, marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.muted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 13,
    color: colors.textMain,
    marginBottom: spacing.sm,
  },
  addBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "700" },
});
