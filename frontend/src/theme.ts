// Sunnah Haramain Booking — design tokens
// Centralized so screens stay consistent with /app/design_guidelines.json.

export const colors = {
  primary: "#064E3B",
  primaryHover: "#047857",
  primaryFg: "#FFFFFF",
  secondary: "#D4AF37",
  secondaryHover: "#B5952F",
  secondaryFg: "#FFFFFF",
  background: "#FAFAFA",
  surface: "#FFFFFF",
  muted: "#F3F4F6",
  textMain: "#111827",
  textMuted: "#6B7280",
  border: "#E5E7EB",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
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
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 3,
  },
  soft: {
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 1,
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
