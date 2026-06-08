import { useCallback, useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, shadow, spacing } from "@/src/theme";
import { getRole, getUserId, setRole, type Role } from "@/src/lib/session";

const LOGO = require("../../assets/images/logo.png");

const ROLES: { key: Role; label: string; icon: keyof typeof Ionicons.glyphMap; desc: string }[] = [
  { key: "customer", label: "Customer / Jamaah", icon: "person", desc: "Cari hotel & paket umroh" },
  { key: "travel", label: "Travel Agent", icon: "briefcase", desc: "Manage booking & jamaah" },
  { key: "admin", label: "Admin", icon: "shield-checkmark", desc: "Manage hotel & approval" },
];

const MEMBERSHIPS = [
  { tier: "Silver", color: "#9CA3AF", desc: "Harga normal", badge: "Default" },
  { tier: "Gold", color: colors.secondary, desc: "Diskon 5%", badge: "Popular" },
  { tier: "Platinum", color: "#4F46E5", desc: "Diskon 10%", badge: "Best" },
];

export default function ProfileScreen() {
  const router = useRouter();
  const [role, setRoleState] = useState<Role>("customer");
  const [uid, setUid] = useState<string>("");

  const refresh = useCallback(async () => {
    setRoleState(await getRole());
    setUid(await getUserId());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onSwitchRole = async (r: Role) => {
    await setRole(r);
    setRoleState(r);
  };

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={s.brandHeader}>
          <Image source={LOGO} style={s.brandLogo} resizeMode="contain" />
        </View>

        <View style={s.header}>
          <View style={s.avatar}>
            <Ionicons name="person" size={28} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>Guest User</Text>
            <Text style={s.userId}>ID • {uid.slice(0, 16)}…</Text>
          </View>
          <View style={[s.rolePill, { backgroundColor: `${colors.secondary}22` }]}>
            <Text style={[s.rolePillText, { color: colors.secondary }]}>{role.toUpperCase()}</Text>
          </View>
        </View>

        {/* Role switcher */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Mode Pengguna</Text>
          <Text style={s.sectionSub}>
            Pindah peran untuk melihat dashboard yang sesuai.
          </Text>
          <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r.key}
                style={[s.roleRow, role === r.key && s.roleRowActive]}
                onPress={() => onSwitchRole(r.key)}
                testID={`profile-role-${r.key}`}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    s.roleIcon,
                    role === r.key && { backgroundColor: colors.primary },
                  ]}
                >
                  <Ionicons
                    name={r.icon}
                    size={18}
                    color={role === r.key ? "#fff" : colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.roleLabel}>{r.label}</Text>
                  <Text style={s.roleDesc}>{r.desc}</Text>
                </View>
                {role === r.key ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Dashboard links */}
        {role !== "customer" ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Dashboard</Text>
            <TouchableOpacity
              style={s.dashCard}
              onPress={() => router.push(role === "travel" ? "/travel" : "/admin")}
              testID={`profile-go-${role}`}
              activeOpacity={0.9}
            >
              <View style={s.dashIcon}>
                <Ionicons
                  name={role === "travel" ? "briefcase" : "shield-checkmark"}
                  size={20}
                  color="#fff"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.dashTitle}>
                  Buka {role === "travel" ? "Travel Dashboard" : "Admin Dashboard"}
                </Text>
                <Text style={s.dashSub}>
                  {role === "travel"
                    ? "Manage booking, jamaah, invoice"
                    : "Manage hotel, approval, customer"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" color="#fff" size={20} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Membership */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Membership Travel</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.md, paddingVertical: spacing.sm }}
          >
            {MEMBERSHIPS.map((m) => (
              <View key={m.tier} style={[s.memberCard, { borderColor: m.color }]}>
                <Text style={[s.memberBadge, { backgroundColor: m.color }]}>{m.badge}</Text>
                <Text style={[s.memberTier, { color: m.color }]}>{m.tier}</Text>
                <Text style={s.memberDesc}>{m.desc}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Settings */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Lainnya</Text>
          <SettingsRow
            icon="pricetags"
            label="Promo & Voucher"
            onPress={() => router.push("/promo")}
            testID="profile-row-promo"
          />
          <SettingsRow
            icon="construct"
            label="Dynamic Package Builder"
            onPress={() => router.push("/builder")}
            testID="profile-row-builder"
          />
          <SettingsRow
            icon="logo-whatsapp"
            label="Chat dengan Tim Sunnah"
            onPress={() => {
              import("react-native").then((rn) => {
                rn.Linking.openURL(
                  "https://wa.me/966591341458?text=" +
                    encodeURIComponent("Halo, saya butuh bantuan untuk booking."),
                );
              });
            }}
            testID="profile-row-whatsapp"
          />
          <SettingsRow
            icon="information-circle"
            label="Tentang Aplikasi"
            value="v1.0.0"
            testID="profile-row-about"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  testID,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  testID?: string;
}) {
  return (
    <TouchableOpacity
      style={sr.row}
      onPress={onPress}
      disabled={!onPress}
      testID={testID}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text style={sr.label}>{label}</Text>
      {value ? <Text style={sr.value}>{value}</Text> : null}
      {onPress ? <Ionicons name="chevron-forward" size={16} color={colors.textMuted} /> : null}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  brandHeader: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    alignItems: "center",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  brandLogo: { width: 130, height: 50 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 17, fontWeight: "700", color: colors.textMain },
  userId: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  rolePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  rolePillText: { fontSize: 10, fontWeight: "800" },
  section: { paddingHorizontal: spacing.lg, marginTop: spacing.md },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: colors.textMain },
  sectionSub: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  roleRow: {
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roleRowActive: { borderColor: colors.primary, ...shadow.soft },
  roleIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  roleLabel: { fontSize: 14, fontWeight: "700", color: colors.textMain },
  roleDesc: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  dashCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.md,
    ...shadow.soft,
  },
  dashIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  dashTitle: { color: "#fff", fontSize: 14, fontWeight: "700" },
  dashSub: { color: "rgba(255,255,255,0.8)", fontSize: 11, marginTop: 2 },
  memberCard: {
    width: 200,
    backgroundColor: "#fff",
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 2,
  },
  memberBadge: {
    alignSelf: "flex-start",
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  memberTier: { fontSize: 22, fontWeight: "800", marginTop: 8 },
  memberDesc: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
});

const sr = StyleSheet.create({
  row: {
    backgroundColor: "#fff",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  label: { flex: 1, fontSize: 13, color: colors.textMain, fontWeight: "600" },
  value: { fontSize: 12, color: colors.textMuted },
});
