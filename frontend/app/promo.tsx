import { useEffect, useState } from "react";
import {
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

import { api, type Promo } from "@/src/lib/api";
import { colors, radius, shadow, spacing } from "@/src/theme";

export default function PromoScreen() {
  const router = useRouter();
  const [promos, setPromos] = useState<Promo[]>([]);

  useEffect(() => {
    api.listPromos().then(setPromos);
  }, []);

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} testID="promo-back">
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <Text style={s.title}>Promo & Voucher</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}>
        <Text style={s.subtitle}>Tukar kode di tahap konfirmasi WhatsApp.</Text>
        {promos.map((p) => (
          <View key={p.id} style={s.card}>
            <Image source={{ uri: p.image }} style={s.img} />
            <View style={s.body}>
              <Text style={s.cardTitle}>{p.title}</Text>
              <Text style={s.cardSub}>{p.subtitle}</Text>
              <View style={s.row}>
                <View style={s.code}>
                  <Text style={s.codeText}>{p.code}</Text>
                </View>
                <TouchableOpacity
                  style={s.useBtn}
                  onPress={() => router.push("/(tabs)/packages")}
                  testID={`promo-use-${p.code}`}
                >
                  <Text style={s.useText}>Gunakan</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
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
  subtitle: { fontSize: 12, color: colors.textMuted, marginBottom: spacing.lg },
  card: {
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    overflow: "hidden",
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  img: { width: "100%", height: 140, backgroundColor: colors.muted },
  body: { padding: spacing.lg },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.textMain },
  cardSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  row: {
    marginTop: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  code: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.muted,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  codeText: { fontSize: 12, fontWeight: "800", color: colors.primary, letterSpacing: 1 },
  useBtn: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  useText: { color: "#fff", fontSize: 12, fontWeight: "700" },
});
