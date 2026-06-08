import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, shadow, spacing } from "@/src/theme";
import type { Hotel } from "@/src/lib/api";

export function HotelCard({
  hotel,
  onPress,
  variant = "vertical",
}: {
  hotel: Hotel;
  onPress: () => void;
  variant?: "vertical" | "horizontal";
}) {
  const distance =
    hotel.distance_m < 1000
      ? `${hotel.distance_m} m`
      : `${(hotel.distance_m / 1000).toFixed(1)} km`;
  const landmark = hotel.city === "Makkah" ? "Haram" : "Nabawi";

  if (variant === "horizontal") {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={s.hWrap}
        testID={`hotel-card-h-${hotel.id}`}
        activeOpacity={0.85}
      >
        <Image source={{ uri: hotel.images[0] }} style={s.hImg} />
        <View style={s.hBody}>
          <View style={s.starsRow}>
            {Array.from({ length: hotel.stars }).map((_, i) => (
              <Ionicons key={i} name="star" size={11} color={colors.secondary} />
            ))}
          </View>
          <Text numberOfLines={2} style={s.name}>
            {hotel.name}
          </Text>
          <View style={s.distRow}>
            <Ionicons name="location" size={12} color={colors.primary} />
            <Text style={s.dist}>
              {distance} ke {landmark}
            </Text>
          </View>
          <Text style={s.price}>
            SAR {hotel.price_per_night}
            <Text style={s.priceUnit}> /malam</Text>
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      style={s.vWrap}
      testID={`hotel-card-${hotel.id}`}
      activeOpacity={0.9}
    >
      <View>
        <Image source={{ uri: hotel.images[0] }} style={s.vImg} />
        {hotel.promo ? (
          <View style={s.promo}>
            <Text style={s.promoText}>{hotel.promo}</Text>
          </View>
        ) : null}
        <View style={s.cityChip}>
          <Text style={s.cityChipText}>{hotel.city}</Text>
        </View>
      </View>
      <View style={s.vBody}>
        <View style={s.starsRow}>
          {Array.from({ length: hotel.stars }).map((_, i) => (
            <Ionicons key={i} name="star" size={12} color={colors.secondary} />
          ))}
          <Text style={s.ratingPill}>
            {hotel.rating.toFixed(1)}{" "}
            <Text style={s.reviewCount}>({hotel.review_count})</Text>
          </Text>
        </View>
        <Text numberOfLines={1} style={s.name}>
          {hotel.name}
        </Text>
        <View style={s.distRow}>
          <Ionicons name="location" size={13} color={colors.primary} />
          <Text style={s.dist}>
            {distance} ke {landmark}
          </Text>
        </View>
        <View style={s.priceRow}>
          <Text style={s.price}>
            SAR {hotel.price_per_night}
            <Text style={s.priceUnit}> /malam</Text>
          </Text>
          <View style={s.cta}>
            <Text style={s.ctaText}>Lihat</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  vWrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  vImg: { width: "100%", height: 180, backgroundColor: colors.muted },
  vBody: { padding: spacing.lg },
  starsRow: { flexDirection: "row", alignItems: "center", gap: 2, marginBottom: 4 },
  ratingPill: {
    marginLeft: spacing.sm,
    fontSize: 12,
    color: colors.primary,
    fontWeight: "700",
  },
  reviewCount: { color: colors.textMuted, fontWeight: "400" },
  name: { fontSize: 16, fontWeight: "700", color: colors.textMain, marginBottom: 4 },
  distRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: spacing.sm },
  dist: { fontSize: 12, color: colors.textMuted },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  price: { fontSize: 16, fontWeight: "700", color: colors.primary },
  priceUnit: { fontSize: 11, color: colors.textMuted, fontWeight: "400" },
  cta: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  ctaText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  promo: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  promoText: { fontSize: 11, fontWeight: "700", color: "#fff" },
  cityChip: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  cityChipText: { fontSize: 11, fontWeight: "700", color: "#fff" },
  hWrap: {
    width: 220,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
    marginRight: spacing.md,
    ...shadow.soft,
  },
  hImg: { width: "100%", height: 120, backgroundColor: colors.muted },
  hBody: { padding: spacing.md },
});
