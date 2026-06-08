import { useCallback, useState } from "react";
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, shadow, spacing } from "@/src/theme";
import { api, type Booking } from "@/src/lib/api";
import { getUserId } from "@/src/lib/session";
import { Chip } from "@/src/components/Chip";

const TABS = [
  { key: "active", label: "Aktif" },
  { key: "history", label: "Riwayat" },
] as const;

const ACTIVE = ["pending", "confirmed"];
const HISTORY = ["completed", "cancelled"];

export default function BookingsScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("active");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const uid = await getUserId();
      const data = await api.listBookings(uid);
      setBookings(data);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const filtered = bookings.filter((b) =>
    tab === "active" ? ACTIVE.includes(b.status) : HISTORY.includes(b.status),
  );

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.header}>
        <Text style={s.title}>Booking Saya</Text>
        <Text style={s.subtitle}>Lihat status booking hotel dan paket Anda.</Text>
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
            testID={`bookings-tab-${t.key}`}
          />
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
          />
        }
        renderItem={({ item }) => <BookingCard b={item} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="receipt-outline" size={40} color={colors.textMuted} />
            <Text style={s.emptyText}>
              {loading ? "Memuat..." : "Belum ada booking di kategori ini."}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function BookingCard({ b }: { b: Booking }) {
  const date = new Date(b.created_at).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const statusColor = {
    pending: colors.warning,
    confirmed: colors.success,
    completed: colors.primary,
    cancelled: colors.danger,
  }[b.status];
  const itemTypeLabel = {
    hotel: "Hotel",
    package: "Paket",
    dynamic: "Custom Package",
  }[b.item_type];
  return (
    <View style={s.card} testID={`booking-card-${b.id}`}>
      <View style={s.cardHead}>
        <Text style={s.itemType}>{itemTypeLabel}</Text>
        <View style={[s.statusPill, { backgroundColor: `${statusColor}22` }]}>
          <Text style={[s.statusText, { color: statusColor }]}>{b.status.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={s.itemName}>{b.item_name}</Text>
      <View style={s.row}>
        <Text style={s.meta}>
          <Ionicons name="calendar" size={11} color={colors.textMuted} /> {date}
        </Text>
        {b.check_in ? (
          <Text style={s.meta}>
            <Ionicons name="bed" size={11} color={colors.textMuted} /> {b.check_in} → {b.check_out}
          </Text>
        ) : null}
      </View>
      <View style={s.bottomRow}>
        <Text style={s.bookId}>ID • {b.id.slice(0, 8)}</Text>
        <Text style={s.price}>SAR {b.total_price.toLocaleString("id-ID")}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 22, fontWeight: "700", color: colors.textMain },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  chipsRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.soft,
  },
  cardHead: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  itemType: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.primary,
    backgroundColor: colors.muted,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
    textTransform: "uppercase",
  },
  statusPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.sm },
  statusText: { fontSize: 10, fontWeight: "800" },
  itemName: { fontSize: 15, fontWeight: "700", color: colors.textMain, marginBottom: 4 },
  row: { flexDirection: "row", gap: spacing.lg, marginTop: 2 },
  meta: { fontSize: 12, color: colors.textMuted },
  bottomRow: {
    marginTop: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bookId: { fontSize: 11, color: colors.textMuted },
  price: { fontSize: 15, fontWeight: "700", color: colors.primary },
  empty: { alignItems: "center", paddingTop: 60, gap: spacing.md },
  emptyText: { color: colors.textMuted, fontSize: 13 },
});
