import { useEffect, useState } from "react";
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { api, type Hotel, type Package, WHATSAPP_NUMBER } from "@/src/lib/api";
import { getUserId } from "@/src/lib/session";
import { exportQuotationPdf } from "@/src/lib/quotation-pdf";
import { colors, radius, shadow, spacing } from "@/src/theme";

export default function BuilderScreen() {
  const router = useRouter();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [transports, setTransports] = useState<Package[]>([]);
  const [handlings, setHandlings] = useState<Package[]>([]);
  const [hotelId, setHotelId] = useState<string | undefined>();
  const [transportId, setTransportId] = useState<string | undefined>();
  const [handlingId, setHandlingId] = useState<string | undefined>();
  const [muthawwif, setMuthawwif] = useState(true);
  const [days, setDays] = useState(7);
  const [pax, setPax] = useState(4);
  const [quotation, setQuotation] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.listHotels({ sort: "rating", limit: 15 }),
      api.listPackages("transport"),
      api.listPackages("handling"),
    ]).then(([h, t, hd]) => {
      setHotels(h);
      setTransports(t);
      setHandlings(hd);
      setHotelId(h[0]?.id);
      setTransportId(t[0]?.id);
      setHandlingId(hd[0]?.id);
    });
  }, []);

  const generate = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const uid = await getUserId();
      const q = await api.dynamicPackage({
        user_id: uid,
        hotel_id: hotelId,
        transport_id: transportId,
        handling_id: handlingId,
        muthawwif,
        days,
        pax,
      });
      setQuotation(q);
    } finally {
      setBusy(false);
    }
  };

  const downloadPdf = async () => {
    if (!quotation) return;
    setPdfBusy(true);
    setFeedback(null);
    try {
      await exportQuotationPdf({
        id: quotation.id,
        days,
        pax,
        total: quotation.total,
        per_pax: quotation.per_pax,
        breakdown: quotation.breakdown,
        hotel_name: hotels.find((h) => h.id === hotelId)?.name,
        transport_name: transports.find((t) => t.id === transportId)?.title,
        handling_name: handlings.find((h) => h.id === handlingId)?.title,
        muthawwif,
        created_at: quotation.created_at,
      });
      setFeedback("Quotation PDF siap dibagikan.");
    } catch (e: any) {
      setFeedback(e?.message ?? "Gagal membuat PDF");
    } finally {
      setPdfBusy(false);
    }
  };

  const bookViaWa = async () => {
    if (!quotation) return;
    const uid = await getUserId();
    const hotelName = hotels.find((h) => h.id === hotelId)?.name ?? "Hotel";
    const booking = await api.createBooking({
      user_id: uid,
      item_type: "dynamic",
      item_id: quotation.id,
      item_name: `Custom Package • ${hotelName}`,
      rooms: 1,
      guests: pax,
      total_price: quotation.total,
      notes: `Dynamic package — ${days} hari, ${pax} pax`,
    });
    const lines = quotation.breakdown
      .map((b: any) => `• ${b.label}: SAR ${b.amount.toLocaleString("id-ID")}`)
      .join("\n");
    const text = encodeURIComponent(
      `Assalamualaikum Tim Sunnah Haramain,\n\n` +
        `Saya ingin booking custom package:\n${lines}\n\n` +
        `Total: SAR ${quotation.total.toLocaleString("id-ID")} (${pax} pax, ${days} hari)\n` +
        `Per pax: SAR ${quotation.per_pax.toLocaleString("id-ID")}\n` +
        `Booking ID: ${booking.id}\n\nMohon diproses.`,
    );
    Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`);
  };

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} testID="builder-back">
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Dynamic Package Builder</Text>
          <Text style={s.subtitle}>Susun paket sendiri, dapatkan kuotasi instan.</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 160 }}>
        <Counter label="Jumlah Hari" value={days} onMinus={() => setDays(Math.max(3, days - 1))} onPlus={() => setDays(days + 1)} testIDPrefix="builder-days" />
        <Counter label="Jumlah Pax" value={pax} onMinus={() => setPax(Math.max(1, pax - 1))} onPlus={() => setPax(pax + 1)} testIDPrefix="builder-pax" />

        <PickerList
          title="Pilih Hotel"
          items={hotels.map((h) => ({
            id: h.id,
            title: h.name,
            sub: `${h.city} • ★${h.stars} • SAR ${h.price_per_night}/mlm`,
          }))}
          selectedId={hotelId}
          onPick={setHotelId}
          testIDPrefix="builder-hotel"
        />

        <PickerList
          title="Pilih Transport"
          items={transports.map((t) => ({
            id: t.id,
            title: t.title,
            sub: `${t.subtitle} • SAR ${t.price_per_pax}/pax`,
          }))}
          selectedId={transportId}
          onPick={setTransportId}
          testIDPrefix="builder-transport"
        />

        <PickerList
          title="Pilih Handling"
          items={handlings.map((t) => ({
            id: t.id,
            title: t.title,
            sub: `${t.subtitle} • SAR ${t.price_per_pax}/pax`,
          }))}
          selectedId={handlingId}
          onPick={setHandlingId}
          testIDPrefix="builder-handling"
        />

        <TouchableOpacity
          style={[s.toggle, muthawwif && s.toggleActive]}
          onPress={() => setMuthawwif(!muthawwif)}
          testID="builder-muthawwif"
          activeOpacity={0.85}
        >
          <View style={s.toggleIcon}>
            <Ionicons name="people" size={18} color={muthawwif ? "#fff" : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.toggleTitle, muthawwif && { color: "#fff" }]}>Muthawwif</Text>
            <Text style={[s.toggleDesc, muthawwif && { color: "rgba(255,255,255,0.85)" }]}>
              Pembimbing ibadah • SAR 150/pax
            </Text>
          </View>
          <View style={[s.switch, muthawwif && s.switchActive]}>
            <View style={[s.knob, muthawwif && s.knobActive]} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.generateBtn, busy && { opacity: 0.6 }]}
          onPress={generate}
          disabled={busy}
          testID="builder-generate"
          activeOpacity={0.85}
        >
          <Ionicons name="document-text" size={16} color="#fff" />
          <Text style={s.generateText}>
            {busy ? "Menghitung..." : "Generate Quotation"}
          </Text>
        </TouchableOpacity>

        {quotation ? (
          <View style={s.quote}>
            <Text style={s.quoteTitle}>Quotation</Text>
            {quotation.breakdown.map((b: any, i: number) => (
              <View key={i} style={s.quoteRow}>
                <Text style={s.quoteLabel}>{b.label}</Text>
                <Text style={s.quoteVal}>SAR {b.amount.toLocaleString("id-ID")}</Text>
              </View>
            ))}
            <View style={s.divider} />
            <View style={s.quoteRow}>
              <Text style={s.quoteTotalLabel}>Total ({pax} pax)</Text>
              <Text style={s.quoteTotal}>SAR {quotation.total.toLocaleString("id-ID")}</Text>
            </View>
            <View style={s.quoteRow}>
              <Text style={s.quoteLabel}>Per pax</Text>
              <Text style={s.quoteVal}>SAR {quotation.per_pax.toLocaleString("id-ID")}</Text>
            </View>

            <TouchableOpacity
              style={[s.pdfBtn, pdfBusy && { opacity: 0.6 }]}
              onPress={downloadPdf}
              disabled={pdfBusy}
              testID="builder-download-pdf"
              activeOpacity={0.85}
            >
              <Ionicons name="document-text" size={16} color={colors.primary} />
              <Text style={s.pdfText}>
                {pdfBusy ? "Menyiapkan PDF..." : "Download / Share Quotation PDF"}
              </Text>
            </TouchableOpacity>
            {feedback ? <Text style={s.pdfFeedback}>{feedback}</Text> : null}

            <TouchableOpacity
              style={s.bookBtn}
              onPress={bookViaWa}
              testID="builder-book"
              activeOpacity={0.85}
            >
              <Ionicons name="logo-whatsapp" size={16} color="#fff" />
              <Text style={s.bookText}>Konfirmasi via WhatsApp</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Counter({
  label,
  value,
  onMinus,
  onPlus,
  testIDPrefix,
}: {
  label: string;
  value: number;
  onMinus: () => void;
  onPlus: () => void;
  testIDPrefix: string;
}) {
  return (
    <View style={s.counterRow}>
      <Text style={s.counterLabel}>{label}</Text>
      <View style={s.counterCtrl}>
        <TouchableOpacity style={s.counterBtn} onPress={onMinus} testID={`${testIDPrefix}-minus`}>
          <Ionicons name="remove" size={16} color={colors.primary} />
        </TouchableOpacity>
        <Text style={s.counterVal} testID={`${testIDPrefix}-value`}>
          {value}
        </Text>
        <TouchableOpacity style={s.counterBtn} onPress={onPlus} testID={`${testIDPrefix}-plus`}>
          <Ionicons name="add" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function PickerList({
  title,
  items,
  selectedId,
  onPick,
  testIDPrefix,
}: {
  title: string;
  items: { id: string; title: string; sub: string }[];
  selectedId?: string;
  onPick: (id: string) => void;
  testIDPrefix: string;
}) {
  return (
    <View style={{ marginTop: spacing.lg }}>
      <Text style={s.pickerTitle}>{title}</Text>
      <ScrollView style={{ maxHeight: 220 }}>
        {items.map((it) => {
          const active = selectedId === it.id;
          return (
            <TouchableOpacity
              key={it.id}
              style={[s.pickerItem, active && s.pickerItemActive]}
              onPress={() => onPick(it.id)}
              testID={`${testIDPrefix}-${it.id}`}
              activeOpacity={0.85}
            >
              <View style={[s.pickRadio, active && s.pickRadioActive]}>
                {active ? <Ionicons name="checkmark" color="#fff" size={11} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.pickerName}>{it.title}</Text>
                <Text style={s.pickerSub}>{it.sub}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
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
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    ...shadow.soft,
  },
  counterLabel: { fontSize: 14, fontWeight: "600", color: colors.textMain },
  counterCtrl: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  counterBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  counterVal: { fontSize: 15, fontWeight: "700", minWidth: 28, textAlign: "center", color: colors.textMain },
  pickerTitle: { fontSize: 14, fontWeight: "700", marginBottom: spacing.sm, color: colors.textMain },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: "#fff",
    borderRadius: radius.md,
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerItemActive: { borderColor: colors.primary, ...shadow.soft },
  pickRadio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pickRadioActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pickerName: { fontSize: 13, fontWeight: "700", color: colors.textMain },
  pickerSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.md,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  toggleIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleTitle: { fontSize: 14, fontWeight: "700", color: colors.textMain },
  toggleDesc: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  switch: { width: 38, height: 22, borderRadius: 11, backgroundColor: colors.muted, padding: 2 },
  switchActive: { backgroundColor: colors.secondary },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff" },
  knobActive: { transform: [{ translateX: 16 }] },
  generateBtn: {
    flexDirection: "row",
    gap: 6,
    backgroundColor: colors.secondary,
    paddingVertical: 14,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.lg,
  },
  generateText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  quote: {
    marginTop: spacing.lg,
    backgroundColor: "#fff",
    padding: spacing.lg,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  quoteTitle: { fontSize: 16, fontWeight: "800", color: colors.primary, marginBottom: spacing.md },
  quoteRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 4 },
  quoteLabel: { flex: 1, fontSize: 12, color: colors.textMuted },
  quoteVal: { fontSize: 13, fontWeight: "600", color: colors.textMain },
  quoteTotalLabel: { flex: 1, fontSize: 13, fontWeight: "700", color: colors.textMain },
  quoteTotal: { fontSize: 18, fontWeight: "800", color: colors.primary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  bookBtn: {
    marginTop: spacing.lg,
    flexDirection: "row",
    gap: 6,
    backgroundColor: "#25D366",
    paddingVertical: 12,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  bookText: { color: "#fff", fontWeight: "700" },
  pdfBtn: {
    marginTop: spacing.lg,
    flexDirection: "row",
    gap: 6,
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  pdfText: { color: colors.primary, fontWeight: "700" },
  pdfFeedback: { marginTop: 6, fontSize: 12, color: colors.success, textAlign: "center" },
});
