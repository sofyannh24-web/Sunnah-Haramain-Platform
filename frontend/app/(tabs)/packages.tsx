import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, shadow, spacing } from "@/src/theme";
import { api, type Package } from "@/src/lib/api";
import { Chip } from "@/src/components/Chip";

type Tab = { key: Package["type"] | "all"; label: string };
const TABS: Tab[] = [
  { key: "all", label: "Semua" },
  { key: "land_arrangement", label: "Land Arrangement" },
  { key: "handling", label: "Handling" },
  { key: "transport", label: "Transport" },
];

export default function PackagesScreen() {
  const router = useRouter();
  const [active, setActive] = useState<Tab["key"]>("all");
  const [items, setItems] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .listPackages(active === "all" ? undefined : active)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [active]);

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.header}>
        <Text style={s.title}>Paket Umroh & Haji</Text>
        <Text style={s.subtitle}>Pilih paket atau bangun sendiri lewat builder.</Text>

        <TouchableOpacity
          style={s.builderBtn}
          onPress={() => router.push("/builder")}
          testID="packages-go-builder"
          activeOpacity={0.85}
        >
          <View style={s.builderIcon}>
            <Ionicons name="construct" size={18} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.builderTitle}>Dynamic Package Builder</Text>
            <Text style={s.builderSub}>Hotel + Transport + Handling + Muthawwif</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#fff" />
        </TouchableOpacity>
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
            active={active === t.key}
            onPress={() => setActive(t.key)}
            testID={`packages-tab-${t.key}`}
          />
        ))}
      </ScrollView>

      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={s.card}
            onPress={() => router.push(`/package/${item.id}`)}
            testID={`package-card-${item.id}`}
            activeOpacity={0.9}
          >
            <Image source={{ uri: item.image }} style={s.cardImg} />
            <View style={s.cardBody}>
              <Text style={s.typeChip}>{labelOf(item.type)}</Text>
              <Text style={s.cardTitle}>{item.title}</Text>
              <Text style={s.cardSub}>{item.subtitle}</Text>
              <View style={s.row}>
                <Text style={s.price}>
                  SAR {item.price_per_pax}
                  <Text style={s.priceUnit}> /pax</Text>
                </Text>
                <View style={s.cta}>
                  <Text style={s.ctaText}>Detail</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={s.empty}>{loading ? "Memuat..." : "Belum ada paket."}</Text>
        }
      />
    </SafeAreaView>
  );
}

function labelOf(t: Package["type"]): string {
  return {
    land_arrangement: "Land Arrangement",
    handling: "Handling",
    transport: "Transport",
  }[t];
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 22, fontWeight: "700", color: colors.textMain },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  builderBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    ...shadow.soft,
  },
  builderIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  builderTitle: { color: "#fff", fontSize: 14, fontWeight: "700" },
  builderSub: { color: "rgba(255,255,255,0.8)", fontSize: 11, marginTop: 2 },
  chipsRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    overflow: "hidden",
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  cardImg: { width: "100%", height: 160 },
  cardBody: { padding: spacing.lg },
  typeChip: {
    alignSelf: "flex-start",
    backgroundColor: colors.muted,
    color: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontSize: 10,
    fontWeight: "700",
    borderRadius: radius.sm,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.textMain },
  cardSub: { fontSize: 12, color: colors.textMuted, marginTop: 4, marginBottom: spacing.sm },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  price: { fontSize: 16, fontWeight: "700", color: colors.primary },
  priceUnit: { fontSize: 11, color: colors.textMuted, fontWeight: "400" },
  cta: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  ctaText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: spacing.xl },
});
