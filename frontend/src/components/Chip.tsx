import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { colors, radius } from "@/src/theme";

export function Chip({
  label,
  active,
  onPress,
  testID,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  testID?: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      testID={testID}
      activeOpacity={0.85}
      style={[s.chip, active ? s.active : s.idle]}
    >
      <Text style={[s.text, active ? s.activeText : s.idleText]}>{label}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontSize: 13, fontWeight: "600" },
  idleText: { color: colors.textMain },
  activeText: { color: "#fff" },
});
