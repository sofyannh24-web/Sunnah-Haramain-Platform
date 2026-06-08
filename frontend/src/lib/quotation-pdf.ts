// Build an HTML quotation that we hand to expo-print to render as PDF.
// Native: returns a file:// URI that expo-sharing can attach.
// Web: opens the print dialog (user saves as PDF).

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

export type QuotationData = {
  id: string;
  days: number;
  pax: number;
  total: number;
  per_pax: number;
  breakdown: { label: string; amount: number }[];
  hotel_name?: string;
  transport_name?: string;
  handling_name?: string;
  muthawwif: boolean;
  created_at: string;
};

const WHATSAPP = "+966 591 341 458";

function fmt(n: number) {
  return n.toLocaleString("id-ID");
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtml(q: QuotationData): string {
  const date = new Date(q.created_at).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const rows = q.breakdown
    .map(
      (b) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;">${escapeHtml(b.label)}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">SAR ${fmt(b.amount)}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Quotation ${q.id.slice(0, 8)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, sans-serif; color: #111827; margin: 0; padding: 0; }
  .page { padding: 36px 44px; }
  .header { background: #064E3B; color: #fff; padding: 24px 28px; border-radius: 14px; }
  .brand-row { display: flex; justify-content: space-between; align-items: center; }
  .brand-title { font-size: 22px; font-weight: 800; letter-spacing: 0.4px; }
  .brand-sub { font-size: 12px; opacity: 0.8; margin-top: 2px; }
  .badge { background: #D4AF37; color: #fff; padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; }
  .meta { margin-top: 28px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .meta .cell { background: #F3F4F6; padding: 12px 14px; border-radius: 10px; }
  .meta .label { font-size: 10px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.8px; }
  .meta .val { font-size: 14px; font-weight: 700; margin-top: 2px; }
  h3 { font-size: 14px; margin: 28px 0 10px; color: #064E3B; letter-spacing: 0.3px; text-transform: uppercase; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #E5E7EB; border-radius: 10px; overflow: hidden; }
  table th { text-align: left; background: #F9FAFB; padding: 10px 14px; font-size: 11px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.8px; border-bottom: 1px solid #E5E7EB; }
  .total-card { margin-top: 18px; background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 12px; padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; }
  .total-card .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #047857; }
  .total-card .amt { font-size: 26px; font-weight: 800; color: #064E3B; }
  .perpax { margin-top: 8px; font-size: 12px; color: #6B7280; text-align: right; }
  .notes { margin-top: 22px; padding: 14px 16px; background: #FFFBEB; border-left: 4px solid #D4AF37; border-radius: 8px; font-size: 12px; color: #92400E; }
  .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #6B7280; }
  .footer .wa { color: #064E3B; font-weight: 700; }
</style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="brand-row">
        <div>
          <div class="brand-title">Sunnah Haramain Booking</div>
          <div class="brand-sub">Quotation Paket Umroh — Custom Builder</div>
        </div>
        <div class="badge">QUOTATION</div>
      </div>
    </div>

    <div class="meta">
      <div class="cell"><div class="label">Quote ID</div><div class="val">${q.id.slice(0, 8).toUpperCase()}</div></div>
      <div class="cell"><div class="label">Tanggal</div><div class="val">${date}</div></div>
      <div class="cell"><div class="label">Durasi</div><div class="val">${q.days} hari</div></div>
      <div class="cell"><div class="label">Jamaah</div><div class="val">${q.pax} pax</div></div>
    </div>

    <h3>Rincian Paket</h3>
    <table>
      <thead>
        <tr><th>Komponen</th><th style="text-align:right;">Sub Total</th></tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>

    <div class="total-card">
      <div>
        <div class="label">Total Keseluruhan</div>
        <div style="font-size:12px;color:#065F46;margin-top:2px;">${q.pax} pax × ${q.days} hari</div>
      </div>
      <div class="amt">SAR ${fmt(q.total)}</div>
    </div>
    <div class="perpax">Per pax: <strong>SAR ${fmt(q.per_pax)}</strong></div>

    <div class="notes">
      <strong>Catatan:</strong> Kuotasi berlaku 7 hari sejak tanggal terbit.
      Harga belum termasuk tiket pesawat, visa, dan perlengkapan. Konfirmasi
      booking melalui WhatsApp Tim Sunnah Haramain.
    </div>

    <div class="footer">
      Sunnah Haramain Booking • Konfirmasi: <span class="wa">${WHATSAPP}</span>
      <br/>Quote ID: ${q.id}
    </div>
  </div>
</body>
</html>`;
}

export async function exportQuotationPdf(q: QuotationData): Promise<void> {
  const html = buildHtml(q);
  // printToFileAsync on native returns { uri }; on web it triggers the print dialog
  // and the user saves the PDF themselves.
  const result = await Print.printToFileAsync({ html, base64: false });
  if (Platform.OS === "web") return;
  if (!result?.uri) return;
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(result.uri, {
      mimeType: "application/pdf",
      dialogTitle: "Bagikan Quotation",
      UTI: "com.adobe.pdf",
    });
  }
}
