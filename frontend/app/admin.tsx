import { useCallback, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { api } from "@/src/lib/api";
import { colors, radius, shadow, spacing } from "@/src/theme";
import { Chip } from "@/src/components/Chip";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "approval", label: "Approval" },
  { key: "customers", label: "Customer" },
] as const;

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("overview");
  const [stats, setStats] = useState<any>({});
  const [bookings, setBookings] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  const load = useCallback(async () => {
    const [st, bs, cs] = await Promise.all([
      api.adminStats(),
      api.adminBookings(),
      api.adminCustomers(),
    ]);
    setStats(st);
    setBookings(bs);
    setCustomers(cs);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const approve = async (id: string) => {
    await api.updateBooking(id, "confirmed");
    await load();
  };
  const cancel = async (id: string) => {
    await api.updateBooking(id, "cancelled");
    await load();
  };

  const pending = bookings.filter((b) => b.status === "pending");

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} testID="admin-back">
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Admin Dashboard</Text>
          <Text style={s.subtitle}>Kelola hotel, approval & customer.</Text>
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
            testID={`admin-tab-${t.key}`}
          />
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 140 }}>
        {tab === "overview" ? (
          <View style={s.bento}>
            <Tile icon="business" label="Total Hotel" value={String(stats.hotels ?? 0)} color={colors.primary} />
            <Tile icon="cube" label="Total Paket" value={String(stats.packages ?? 0)} color={colors.secondary} />
            <Tile
              icon="receipt"
              label="Booking"
              value={`${stats.bookings ?? 0}`}
              color={colors.success}
            />
            <Tile
              icon="alert-circle"
              label="Pending"
              value={String(stats.pending_bookings ?? 0)}
              color={colors.warning}
            />
            <Tile
              icon="cash"
              label="Invoice Paid"
              value={String(stats.invoices_paid ?? 0)}
              color={colors.success}
            />
            <Tile
              icon="hourglass"
              label="Invoice Unpaid"
              value={String(stats.invoices_unpaid ?? 0)}
              color={colors.warning}
            />
          </View>
        ) : null}

        {tab === "approval" ? (
          pending.length === 0 ? (
            <Text style={s.empty}>Tidak ada booking pending.</Text>
          ) : (
            pending.map((b) => (
              <View key={b.id} style={s.row}>
                <Text style={s.rowTitle}>{b.item_name}</Text>
                <Text style={s.rowMeta}>
                  {b.guests} pax • SAR {b.total_price.toLocaleString("id-ID")}
                </Text>
                <Text style={s.rowMeta}>User: {b.user_id.slice(0, 12)}…</Text>
                <View style={s.actions}>
                  <TouchableOpacity
                    style={s.approve}
                    onPress={() => approve(b.id)}
                    testID={`admin-approve-${b.id}`}
                  >
                    <Ionicons name="checkmark" size={14} color="#fff" />
                    <Text style={s.approveText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.cancel}
                    onPress={() => cancel(b.id)}
                    testID={`admin-cancel-${b.id}`}
                  >
                    <Ionicons name="close" size={14} color={colors.danger} />
                    <Text style={s.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )
        ) : null}

        {tab === "customers" ? (
          customers.length === 0 ? (
            <Text style={s.empty}>Belum ada customer.</Text>
          ) : (
            customers.map((c) => (
              <View key={c.user_id} style={s.row}>
                <Text style={s.rowTitle}>Customer {c.user_id.slice(0, 12)}…</Text>
                <Text style={s.rowMeta}>{c.bookings} booking</Text>
              </View>
            ))
          )
        ) : null}
      </ScrollView>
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
  bento: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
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
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm },
  approve: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    backgroundColor: colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  approveText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  cancel: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    backgroundColor: `${colors.danger}11`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  cancelText: { color: colors.danger, fontSize: 12, fontWeight: "700" },
  empty: { color: colors.textMuted, textAlign: "center", marginTop: spacing.xl },
});
