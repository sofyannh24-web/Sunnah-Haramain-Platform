import { useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { api, type Hotel } from "@/src/lib/api";
import { HotelCard } from "@/src/components/HotelCard";
import { Chip } from "@/src/components/Chip";
import { colors, radius, shadow, spacing } from "@/src/theme";

const CITIES = ["Semua", "Makkah", "Madinah"] as const;
const STARS = [0, 5, 4, 3] as const;
const DIST = [
  { label: "Semua", value: undefined },
  { label: "<300m", value: 300 },
  { label: "<600m", value: 600 },
  { label: "<1km", value: 1000 },
];
const SORTS = [
  { key: "rating", label: "Rating" },
  { key: "price_asc", label: "Termurah" },
  { key: "price_desc", label: "Termahal" },
  { key: "distance", label: "Terdekat" },
] as const;

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; city?: string }>();
  const [q, setQ] = useState<string>(params.q || "");
  const [city, setCity] = useState<(typeof CITIES)[number]>(
    (params.city as any) || "Semua",
  );
  const [star, setStar] = useState<number>(0);
  const [dist, setDist] = useState<number | undefined>(undefined);
  const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("rating");
  const [items, setItems] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .listHotels({
        q: q || undefined,
        city: city === "Semua" ? undefined : city,
        stars: star || undefined,
        max_distance: dist,
        sort,
        limit: 100,
      })
      .then(setItems)
      .finally(() => setLoading(false));
  }, [q, city, star, dist, sort]);

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} testID="search-back">
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <View style={s.searchBar}>
          <Ionicons name="search" size={16} color={colors.textMuted} />
          <TextInput
            placeholder="Nama hotel..."
            placeholderTextColor={colors.textMuted}
            value={q}
            onChangeText={setQ}
            style={s.searchInput}
            testID="search-input"
          />
          {q.length ? (
            <TouchableOpacity onPress={() => setQ("")} testID="search-clear">
              <Ionicons name="close-circle" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.chipsRow}
      >
        {CITIES.map((c) => (
          <Chip
            key={c}
            label={c}
            active={city === c}
            onPress={() => setCity(c)}
            testID={`filter-city-${c.toLowerCase()}`}
          />
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.chipsRow}
      >
        {STARS.map((s2) => (
          <Chip
            key={s2}
            label={s2 === 0 ? "Semua Bintang" : `★ ${s2}`}
            active={star === s2}
            onPress={() => setStar(s2)}
            testID={`filter-stars-${s2}`}
          />
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.chipsRow}
      >
        {DIST.map((d) => (
          <Chip
            key={d.label}
            label={`Jarak ${d.label}`}
            active={dist === d.value}
            onPress={() => setDist(d.value)}
            testID={`filter-dist-${d.label}`}
          />
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.chipsRow}
      >
        {SORTS.map((o) => (
          <Chip
            key={o.key}
            label={`Urut: ${o.label}`}
            active={sort === o.key}
            onPress={() => setSort(o.key)}
            testID={`sort-${o.key}`}
          />
        ))}
      </ScrollView>

      <FlatList
        data={items}
        keyExtractor={(h) => h.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <HotelCard hotel={item} onPress={() => router.push(`/hotel/${item.id}`)} />
        )}
        ListHeaderComponent={
          <Text style={s.count}>
            {loading ? "Memuat..." : `${items.length} hotel ditemukan`}
          </Text>
        }
        ListEmptyComponent={
          !loading ? (
            <View style={s.empty}>
              <Ionicons name="search" size={36} color={colors.textMuted} />
              <Text style={s.emptyText}>Tidak ada hotel yang cocok.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 46,
    backgroundColor: "#fff",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    ...shadow.soft,
  },
  searchInput: { flex: 1, color: colors.textMain, fontSize: 14 },
  chipsRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  count: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: spacing.md,
    paddingHorizontal: 4,
  },
  empty: { alignItems: "center", paddingTop: 80, gap: spacing.md },
  emptyText: { color: colors.textMuted, fontSize: 13 },
});
