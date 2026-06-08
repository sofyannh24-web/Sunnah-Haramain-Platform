import { useEffect, useState } from "react";
import {
  FlatList,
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

import { api, type Hotel, WHATSAPP_NUMBER } from "@/src/lib/api";
import { getUserId } from "@/src/lib/session";
import { colors, radius, shadow, spacing } from "@/src/theme";

export default function HotelDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.getHotel(id).then(setHotel);
    api.listReviews(id).then(setReviews);
  }, [id]);

  if (!hotel) {
    return (
      <SafeAreaView style={s.safe} edges={["top"]}>
        <Text style={s.loading}>Memuat hotel...</Text>
      </SafeAreaView>
    );
  }

  const landmark = hotel.city === "Makkah" ? "Masjidil Haram" : "Masjid Nabawi";
  const distance =
    hotel.distance_m < 1000
      ? `${hotel.distance_m} m`
      : `${(hotel.distance_m / 1000).toFixed(1)} km`;
  const room = hotel.rooms[selectedRoom];

  const handleBook = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const uid = await getUserId();
      const booking = await api.createBooking({
        user_id: uid,
        item_type: "hotel",
        item_id: hotel.id,
        item_name: `${hotel.name} • ${room.type}`,
        rooms: 1,
        guests: room.capacity,
        total_price: room.price,
        notes: `Booking via app — ${room.type}`,
      });
      const message = encodeURIComponent(
        `Assalamualaikum Tim Sunnah Haramain,\n\n` +
          `Saya ingin konfirmasi booking:\n` +
          `• Hotel: ${hotel.name} (${hotel.city})\n` +
          `• Tipe Kamar: ${room.type}\n` +
          `• Harga: SAR ${room.price}/malam\n` +
          `• Booking ID: ${booking.id}\n\n` +
          `Mohon diproses. Terima kasih.`,
      );
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
      await Linking.openURL(url);
      setFeedback("Booking dibuat. Lanjutkan di WhatsApp.");
    } catch (e: any) {
      setFeedback(e?.message ?? "Gagal booking");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Gallery */}
        <View>
          <FlatList
            horizontal
            data={hotel.images}
            keyExtractor={(u, i) => `${u}-${i}`}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => <Image source={{ uri: item }} style={s.heroImg} />}
            pagingEnabled
          />
          <SafeAreaView style={s.topBar} edges={["top"]}>
            <TouchableOpacity style={s.iconBtn} onPress={() => router.back()} testID="hotel-back">
              <Ionicons name="chevron-back" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={[s.cityChip]}>
              <Text style={s.cityChipText}>{hotel.city}</Text>
            </View>
          </SafeAreaView>
        </View>

        {/* Title block */}
        <View style={s.section}>
          <View style={s.starsRow}>
            {Array.from({ length: hotel.stars }).map((_, i) => (
              <Ionicons key={i} name="star" size={13} color={colors.secondary} />
            ))}
            <View style={s.ratingChip}>
              <Ionicons name="star" size={11} color="#fff" />
              <Text style={s.ratingChipText}>
                {hotel.rating.toFixed(1)} · {hotel.review_count} review
              </Text>
            </View>
          </View>
          <Text style={s.title}>{hotel.name}</Text>
          <View style={s.locRow}>
            <Ionicons name="location" size={14} color={colors.primary} />
            <Text style={s.locText}>
              {distance} ke {landmark}
            </Text>
          </View>
          <Text style={s.desc}>{hotel.description}</Text>
        </View>

        {/* Mock map */}
        <View style={[s.section, { padding: spacing.lg }]}>
          <Text style={s.h3}>Lokasi</Text>
          <View style={s.mapMock}>
            <View style={s.mapPin}>
              <Ionicons name="location" size={18} color="#fff" />
            </View>
            <Text style={s.mapTitle}>{landmark}</Text>
            <Text style={s.mapSub}>{distance} dari hotel</Text>
            <View style={s.coordsRow}>
              <Text style={s.coordsText}>
                {hotel.coordinates.lat.toFixed(4)}, {hotel.coordinates.lng.toFixed(4)}
              </Text>
            </View>
          </View>
        </View>

        {/* Rooms */}
        <View style={s.section}>
          <Text style={s.h3}>Tipe Kamar</Text>
          {hotel.rooms.map((r, idx) => (
            <TouchableOpacity
              key={r.type}
              style={[s.roomCard, selectedRoom === idx && s.roomCardActive]}
              onPress={() => setSelectedRoom(idx)}
              testID={`room-${idx}`}
              activeOpacity={0.9}
            >
              <Image source={{ uri: r.image }} style={s.roomImg} />
              <View style={s.roomBody}>
                <Text style={s.roomType}>{r.type}</Text>
                <Text style={s.roomCapacity}>
                  <Ionicons name="people" size={11} color={colors.textMuted} /> {r.capacity} tamu
                </Text>
                <Text style={s.roomPrice}>
                  SAR {r.price}
                  <Text style={s.roomUnit}> /malam</Text>
                </Text>
              </View>
              <View style={[s.radio, selectedRoom === idx && s.radioActive]}>
                {selectedRoom === idx ? (
                  <Ionicons name="checkmark" color="#fff" size={14} />
                ) : null}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Facilities */}
        <View style={s.section}>
          <Text style={s.h3}>Fasilitas</Text>
          <View style={s.facRow}>
            {hotel.facilities.map((f) => (
              <View key={f} style={s.facChip}>
                <Ionicons name="checkmark-circle" size={13} color={colors.primary} />
                <Text style={s.facText}>{f}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Policies */}
        <View style={s.section}>
          <Text style={s.h3}>Kebijakan Hotel</Text>
          {hotel.policies.map((p) => (
            <View key={p} style={s.policyRow}>
              <Ionicons name="information-circle" size={14} color={colors.textMuted} />
              <Text style={s.policyText}>{p}</Text>
            </View>
          ))}
        </View>

        {/* Reviews */}
        <View style={s.section}>
          <Text style={s.h3}>Review Jamaah</Text>
          {reviews.length === 0 ? (
            <Text style={s.empty}>Belum ada review.</Text>
          ) : (
            reviews.slice(0, 5).map((r) => (
              <View key={r.id} style={s.reviewCard}>
                <View style={s.reviewHead}>
                  <Text style={s.reviewName}>Jamaah</Text>
                  <View style={s.reviewStars}>
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Ionicons key={i} name="star" size={11} color={colors.secondary} />
                    ))}
                  </View>
                </View>
                <Text style={s.reviewBody}>{r.comment}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <SafeAreaView edges={["bottom"]} style={s.cta}>
        {feedback ? <Text style={s.feedback}>{feedback}</Text> : null}
        <View style={s.ctaRow}>
          <View>
            <Text style={s.ctaPriceLabel}>Mulai dari</Text>
            <Text style={s.ctaPrice}>SAR {room.price}/malam</Text>
          </View>
          <TouchableOpacity
            style={[s.bookBtn, busy && { opacity: 0.6 }]}
            onPress={handleBook}
            disabled={busy}
            testID="book-now-whatsapp-btn"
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

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  loading: { padding: spacing.xl, textAlign: "center", color: colors.textMuted },
  heroImg: { width: 380, height: 260, backgroundColor: colors.muted },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  cityChip: {
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    alignSelf: "center",
  },
  cityChipText: { color: "#fff", fontWeight: "700", fontSize: 11 },
  section: { padding: spacing.lg, backgroundColor: "#fff", marginTop: spacing.sm },
  starsRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  ratingChipText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  title: { fontSize: 20, fontWeight: "700", color: colors.textMain, marginTop: 6 },
  locRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  locText: { fontSize: 12, color: colors.textMuted },
  desc: { fontSize: 13, color: colors.textMain, lineHeight: 20, marginTop: spacing.md },
  h3: { fontSize: 15, fontWeight: "700", color: colors.textMain, marginBottom: spacing.sm },
  mapMock: {
    backgroundColor: "#FFFBEB",
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.goldSoft,
  },
  mapPin: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  mapTitle: { fontSize: 15, fontWeight: "700", color: colors.primary },
  mapSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  coordsRow: {
    marginTop: spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "#fff",
    borderRadius: radius.sm,
  },
  coordsText: { fontSize: 11, color: colors.textMuted, fontFamily: "monospace" as any },
  roomCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roomCardActive: { borderColor: colors.primary, ...shadow.soft },
  roomImg: { width: 80, height: 80, borderRadius: radius.md, backgroundColor: colors.muted },
  roomBody: { flex: 1, paddingHorizontal: spacing.md },
  roomType: { fontSize: 14, fontWeight: "700", color: colors.textMain },
  roomCapacity: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  roomPrice: { fontSize: 14, fontWeight: "700", color: colors.primary, marginTop: 4 },
  roomUnit: { fontSize: 10, color: colors.textMuted, fontWeight: "400" },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  facRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  facChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.muted,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  facText: { fontSize: 12, color: colors.textMain, fontWeight: "500" },
  policyRow: { flexDirection: "row", gap: 6, alignItems: "flex-start", marginBottom: 6 },
  policyText: { flex: 1, fontSize: 12, color: colors.textMuted, lineHeight: 18 },
  reviewCard: {
    backgroundColor: colors.muted,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  reviewHead: { flexDirection: "row", justifyContent: "space-between" },
  reviewName: { fontSize: 13, fontWeight: "700", color: colors.textMain },
  reviewStars: { flexDirection: "row", gap: 1 },
  reviewBody: { fontSize: 12, color: colors.textMain, marginTop: 4, lineHeight: 18 },
  empty: { color: colors.textMuted, fontSize: 12 },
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
  ctaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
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
