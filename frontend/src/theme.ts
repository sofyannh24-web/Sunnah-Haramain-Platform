// Sunnah Haramain Booking — design tokens
// Gold + Black elegant palette aligned to the brand logo.

export const colors = {
  // Deep black for hero, headers, primary buttons
  primary: "#0A0A0A",
  primaryHover: "#1F1F1F",
  primaryFg: "#FFFFFF",
  // Rich warm gold for accents, badges, CTAs
  secondary: "#C9A961",
  secondaryHover: "#B8954A",
  secondaryFg: "#0A0A0A",
  // Warm cream background keeps cards/content readable
  background: "#FAFAF7",
  surface: "#FFFFFF",
  surfaceDark: "#0A0A0A",
  muted: "#F3F1EA",
  text_main: "#111111", // legacy alias
  textMain: "#111111",
  textMuted: "#6B6B6B",
  textOnDark: "#E9E2CB",
  border: "#E7E5DE",
  gold: "#C9A961",
  goldSoft: "#F5E9C4",
  goldDeep: "#8C7530",
  success: "#C9A961",
  warning: "#B8860B",
  danger: "#7C2D12",
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const shadow = {
  card: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 3,
  },
  soft: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 1,
  },
  gold: {
    shadowColor: "#C9A961",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 4,
  },
};

export const font = {
  h1: { fontSize: 26, fontWeight: "700" as const, color: colors.textMain },
  h2: { fontSize: 20, fontWeight: "700" as const, color: colors.textMain },
  h3: { fontSize: 17, fontWeight: "600" as const, color: colors.textMain },
  body: { fontSize: 14, color: colors.textMain },
  small: { fontSize: 12, color: colors.textMuted },
  label: { fontSize: 11, color: colors.textMuted, letterSpacing: 0.5, textTransform: "uppercase" as const },
};

// Public logo URL also reused inside the PDF template (https-accessible).
export const LOGO_URL =
  "https://customer-assets.emergentagent.com/job_hajj-hotel-hub/artifacts/zzw08mn3_IMG_0015.png";
