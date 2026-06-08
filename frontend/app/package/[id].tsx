import { useEffect, useState } from "react";
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { api, type Package, WHATSAPP_NUMBER } from "@/src/lib/api";
import { getUserId } from "@/src/lib/session";
import { colors, radius, spacing } from "@/src/theme";

export default function PackageDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [pkg, setPkg] = useState<Package | null>(null);
  const [pax, setPax] = useState(4);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.getPackage(id).then(setPkg);
  }, [id]);

  if (!pkg) {
    return (
      <SafeAreaView style={s.safe} edges={["top"]}>
        <Text style={s.loading}>Memuat paket...</Text>
      </SafeAreaView>
    );
  }

  const total = pkg.price_per_pax * pax;

  const handleBook = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const uid = await getUserId();
      const booking = await api.createBooking({
        user_id: uid,
        item_type: "package",
        item_id: pkg.id,
        item_name: pkg.title,
        rooms: 1,
        guests: pax,
        total_price: total,
        notes: `Paket ${pkg.type} • ${pax} pax`,
      });
      const message = encodeURIComponent(
        `Assalamualaikum Tim Sunnah Haramain,\n\n` +
          `Saya ingin konfirmasi paket:\n` +
          `• Paket: ${pkg.title}\n` +
          `• Pax: ${pax}\n` +
          `• Total: SAR ${total.toLocaleString("id-ID")}\n` +
          `• Booking ID: ${booking.id}\n\n` +
          `Mohon info detailnya. Terima kasih.`,
      );
      await Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`);
      setFeedback("Booking dibuat. Lanjutkan di WhatsApp.");
    } catch (e: any) {
      setFeedback(e?.message ?? "Gagal booking");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <View>
          <Image source={{ uri: pkg.image }} style={s.hero} />
          <SafeAreaView style={s.topBar} edges={["top"]}>
            <TouchableOpacity style={s.iconBtn} onPress={() => router.back()} testID="package-back">
              <Ionicons name="chevron-back" size={20} color="#fff" />
            </TouchableOpacity>
          </SafeAreaView>
        </View>

        <View style={s.section}>
          <Text style={s.typeChip}>{label(pkg.type)}</Text>
          <Text style={s.title}>{pkg.title}</Text>
          <Text style={s.subtitle}>{pkg.subtitle}</Text>
          <View style={s.metaRow}>
            {pkg.duration_days ? (
              <Meta icon="calendar" label={`${pkg.duration_days} hari`} />
            ) : null}
            {pkg.cities?.length ? (
              <Meta icon="business" label={pkg.cities.join(" + ")} />
            ) : null}
            {pkg.stars ? <Meta icon="star" label={`★ ${pkg.stars}`} /> : null}
          </View>
          <Text style={s.desc}>{pkg.description}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.h3}>Termasuk</Text>
          {pkg.inclusions.map((inc) => (
            <View key={inc} style={s.incRow}>
              <Ionicons name="checkmark-circle" color={colors.success} size={16} />
              <Text style={s.incText}>{inc}</Text>
            </View>
          ))}
        </View>

        <View style={s.section}>
          <Text style={s.h3}>Jumlah Jamaah</Text>
          <View style={s.paxRow}>
            <TouchableOpacity
              style={s.paxBtn}
              onPress={() => setPax(Math.max(1, pax - 1))}
              testID="package-pax-minus"
            >
              <Ionicons name="remove" size={18} color={colors.primary} />
            </TouchableOpacity>
            <Text style={s.paxValue} testID="package-pax-value">
              {pax}
            </Text>
            <TouchableOpacity
              style={s.paxBtn}
              onPress={() => setPax(pax + 1)}
              testID="package-pax-plus"
            >
              <Ionicons name="add" size={18} color={colors.primary} />
            </TouchableOpacity>
            <Text style={s.paxHint}>orang</Text>
          </View>
          <View style={s.priceBox}>
            <View style={s.priceRow}>
              <Text style={s.priceLabel}>Harga per pax</Text>
              <Text style={s.priceVal}>SAR {pkg.price_per_pax.toLocaleString("id-ID")}</Text>
            </View>
            <View style={s.priceRow}>
              <Text style={s.priceLabel}>Total ({pax} pax)</Text>
              <Text style={s.priceTotal}>SAR {total.toLocaleString("id-ID")}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={s.cta}>
        {feedback ? <Text style={s.feedback}>{feedback}</Text> : null}
        <View style={s.ctaRow}>
          <View>
            <Text style={s.ctaPriceLabel}>Total</Text>
            <Text style={s.ctaPrice}>SAR {total.toLocaleString("id-ID")}</Text>
          </View>
          <TouchableOpacity
            style={[s.bookBtn, busy && { opacity: 0.6 }]}
            onPress={handleBook}
            disabled={busy}
            testID="package-book-button"
            activeOpacity={0.85}
          >
            <Ionicons name="logo-whatsapp" size={16} color="#fff" />
            <Text style={s.bookBtnText}>
              {busy ? "Memproses..." : "Book via WhatsApp"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

function Meta({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={s.metaChip}>
      <Ionicons name={icon} size={12} color={colors.primary} />
      <Text style={s.metaText}>{label}</Text>
    </View>
  );
}

function label(t: Package["type"]) {
  return {
    land_arrangement: "Land Arrangement",
    handling: "Handling",
    transport: "Transport",
  }[t];
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  loading: { padding: spacing.xl, textAlign: "center", color: colors.textMuted },
  hero: { width: "100%", height: 240 },
  topBar: { position: "absolute", top: 0, left: 0, right: 0, paddingHorizontal: spacing.lg },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  section: { padding: spacing.lg, backgroundColor: "#fff", marginTop: spacing.sm },
  typeChip: {
    alignSelf: "flex-start",
    backgroundColor: colors.muted,
    color: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontSize: 10,
    fontWeight: "700",
    borderRadius: radius.sm,
  },
  title: { fontSize: 22, fontWeight: "700", color: colors.textMain, marginTop: 6 },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  metaRow: { flexDirection: "row", gap: 8, marginTop: spacing.md, flexWrap: "wrap" },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.muted,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  metaText: { fontSize: 12, color: colors.textMain, fontWeight: "600" },
  desc: { fontSize: 13, color: colors.textMain, lineHeight: 20, marginTop: spacing.md },
  h3: { fontSize: 15, fontWeight: "700", color: colors.textMain, marginBottom: spacing.sm },
  incRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  incText: { fontSize: 13, color: colors.textMain },
  paxRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  paxBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  paxValue: { fontSize: 18, fontWeight: "700", color: colors.textMain, minWidth: 36, textAlign: "center" },
  paxHint: { fontSize: 12, color: colors.textMuted },
  priceBox: { marginTop: spacing.lg, padding: spacing.md, backgroundColor: colors.muted, borderRadius: radius.md },
  priceRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 2 },
  priceLabel: { fontSize: 12, color: colors.textMuted },
  priceVal: { fontSize: 13, fontWeight: "600", color: colors.textMain },
  priceTotal: { fontSize: 15, fontWeight: "800", color: colors.primary },
  cta: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  feedback: { fontSize: 12, color: colors.success, paddingVertical: 4 },
  ctaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: spacing.sm },
  ctaPriceLabel: { fontSize: 11, color: colors.textMuted },
  ctaPrice: { fontSize: 16, fontWeight: "800", color: colors.primary },
  bookBtn: {
    flexDirection: "row",
    gap: 6,
    backgroundColor: "#25D366",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  bookBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
});
