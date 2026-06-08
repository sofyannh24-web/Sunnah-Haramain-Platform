import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, shadow, spacing } from "@/src/theme";
import { api, type Hotel, type Promo } from "@/src/lib/api";
import { HotelCard } from "@/src/components/HotelCard";
import { Chip } from "@/src/components/Chip";

const LOGO = require("../../assets/images/logo.png");
const CITY_FILTERS = ["Semua", "Makkah", "Madinah"] as const;

export default function HomeScreen() {
  const router = useRouter();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [promos, setPromos] = useState<Promo[]>([]);
  const [city, setCity] = useState<(typeof CITY_FILTERS)[number]>("Semua");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [h, p] = await Promise.all([
        api.listHotels({ sort: "rating", limit: 30 }),
        api.listPromos(),
      ]);
      setHotels(h);
      setPromos(p);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const popular = useMemo(() => {
    return hotels.filter((h) => (city === "Semua" ? true : h.city === city)).slice(0, 8);
  }, [hotels, city]);

  const makkahPicks = hotels.filter((h) => h.city === "Makkah").slice(0, 6);
  const madinahPicks = hotels.filter((h) => h.city === "Madinah").slice(0, 6);

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.primary}
          />
        }
      >
        {/* Hero */}
        <View style={s.hero}>
          <View style={s.brandRow}>
            <Image source={LOGO} style={s.logo} resizeMode="contain" />
            <View style={s.brandTag}>
              <Text style={s.brandTagText}>PREMIUM</Text>
            </View>
          </View>
          <Text style={s.greeting}>Assalamualaikum 👋</Text>
          <Text style={s.title}>Cari hotel & paket{"\n"}untuk perjalanan suci Anda</Text>
          <TouchableOpacity
            style={s.search}
            onPress={() => router.push("/search")}
            testID="home-search-bar"
            activeOpacity={0.8}
          >
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() =>
                router.push({ pathname: "/search", params: { q: query } })
              }
              placeholder="Cari hotel di Makkah atau Madinah..."
              placeholderTextColor={colors.textMuted}
              style={s.searchInput}
              testID="home-search-input"
            />
          </TouchableOpacity>

          <View style={s.quickRow}>
            {[
              { icon: "business", label: "Hotel", onPress: () => router.push("/search") },
              { icon: "cube", label: "Paket", onPress: () => router.push("/(tabs)/packages") },
              { icon: "construct", label: "Builder", onPress: () => router.push("/builder") },
              { icon: "pricetags", label: "Promo", onPress: () => router.push("/promo") },
            ].map((q) => (
              <TouchableOpacity
                key={q.label}
                style={s.quick}
                onPress={q.onPress}
                testID={`home-quick-${q.label.toLowerCase()}`}
                activeOpacity={0.85}
              >
                <View style={s.quickIcon}>
                  <Ionicons name={q.icon as any} color={colors.secondary} size={20} />
                </View>
                <Text style={s.quickLabel}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Promo */}
        <View style={s.section}>
          <SectionHeader title="Promo & Voucher" onMore={() => router.push("/promo")} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}
          >
            {promos.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={s.promoCard}
                onPress={() => router.push("/promo")}
                testID={`home-promo-${p.code}`}
                activeOpacity={0.9}
              >
                <Image source={{ uri: p.image }} style={s.promoImg} />
                <View style={s.promoOverlay}>
                  <Text style={s.promoBadge}>{p.code}</Text>
                  <Text style={s.promoTitle}>{p.title}</Text>
                  <Text style={s.promoSub}>{p.subtitle}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* City filter row */}
        <View style={{ marginTop: spacing.lg }}>
          <SectionHeader title="Hotel Pilihan" onMore={() => router.push("/search")} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipsRow}
          >
            {CITY_FILTERS.map((c) => (
              <Chip
                key={c}
                label={c}
                active={city === c}
                onPress={() => setCity(c)}
                testID={`home-city-${c.toLowerCase()}`}
              />
            ))}
          </ScrollView>
        </View>

        {/* Popular hotels horizontal */}
        <FlatList
          horizontal
          data={popular}
          keyExtractor={(h) => h.id}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <HotelCard
              hotel={item}
              variant="horizontal"
              onPress={() => router.push(`/hotel/${item.id}`)}
            />
          )}
        />

        {/* Makkah */}
        <View style={s.section}>
          <SectionHeader
            title="Hotel di Makkah"
            onMore={() => router.push({ pathname: "/search", params: { city: "Makkah" } })}
          />
          <View style={{ paddingHorizontal: spacing.lg }}>
            {makkahPicks.slice(0, 3).map((h) => (
              <HotelCard
                key={h.id}
                hotel={h}
                onPress={() => router.push(`/hotel/${h.id}`)}
              />
            ))}
          </View>
        </View>

        {/* Madinah */}
        <View style={s.section}>
          <SectionHeader
            title="Hotel di Madinah"
            onMore={() => router.push({ pathname: "/search", params: { city: "Madinah" } })}
          />
          <View style={{ paddingHorizontal: spacing.lg }}>
            {madinahPicks.slice(0, 3).map((h) => (
              <HotelCard
                key={h.id}
                hotel={h}
                onPress={() => router.push(`/hotel/${h.id}`)}
              />
            ))}
          </View>
        </View>

        {loading ? <Text style={s.loading}>Memuat...</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ title, onMore }: { title: string; onMore?: () => void }) {
  return (
    <View style={s.sectionHead}>
      <Text style={s.sectionTitle}>{title}</Text>
      {onMore ? (
        <TouchableOpacity onPress={onMore} testID={`more-${title}`}>
          <Text style={s.sectionMore}>Lihat semua</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  logo: { width: 110, height: 44 },
  brandTag: {
    borderWidth: 1,
    borderColor: colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  brandTagText: { color: colors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  greeting: { color: colors.secondary, fontSize: 13, marginBottom: 6, letterSpacing: 0.4 },
  title: { color: "#fff", fontSize: 22, fontWeight: "700", lineHeight: 30 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 50,
    marginTop: spacing.lg,
    ...shadow.card,
  },
  searchInput: { flex: 1, marginLeft: spacing.sm, color: colors.textMain, fontSize: 14 },
  quickRow: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.lg },
  quick: { alignItems: "center", flex: 1 },
  quickIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: "rgba(201,169,97,0.12)",
    borderWidth: 1,
    borderColor: "rgba(201,169,97,0.4)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  quickLabel: { color: "#fff", fontSize: 12, fontWeight: "600" },
  section: { marginTop: spacing.lg },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: colors.textMain },
  sectionMore: { fontSize: 12, color: colors.primary, fontWeight: "600" },
  chipsRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  promoCard: {
    width: 280,
    height: 140,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.muted,
    ...shadow.soft,
  },
  promoImg: { width: "100%", height: "100%" },
  promoOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.md,
    backgroundColor: "rgba(6,78,59,0.78)",
  },
  promoBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.secondary,
    color: "#fff",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 4,
  },
  promoTitle: { color: "#fff", fontSize: 14, fontWeight: "700" },
  promoSub: { color: "rgba(255,255,255,0.85)", fontSize: 11, marginTop: 2 },
  loading: { textAlign: "center", marginTop: spacing.lg, color: colors.textMuted },
});
