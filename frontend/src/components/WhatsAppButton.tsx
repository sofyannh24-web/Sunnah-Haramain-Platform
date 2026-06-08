// Premium "Book via WhatsApp" CTA with looping gold shimmer + pulsing glow.
import { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";

import { colors, radius } from "@/src/theme";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
};

export function WhatsAppButton({ label, onPress, disabled, testID }: Props) {
  const shimmer = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.linear }),
      -1,
      false,
    );
    glow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [glow, shimmer]);

  // Shimmer band travels from -120% to +220% so it fully clears the button.
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -120 + shimmer.value * 340 }, { skewX: "-18deg" }],
    opacity: shimmer.value < 0.05 || shimmer.value > 0.95 ? 0 : 1,
  }));

  // Native gets a pulsing gold halo via shadowOpacity/shadowRadius; web falls back
  // to the static shadow already applied on the wrapper.
  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: 0.25 + glow.value * 0.45,
    shadowRadius: 6 + glow.value * 14,
  }));

  return (
    <Animated.View
      style={[styles.shadow, glowStyle, disabled ? { opacity: 0.6 } : null]}
    >
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.9}
        testID={testID}
        style={styles.btn}
      >
        <View style={styles.content}>
          <Ionicons name="logo-whatsapp" size={16} color={colors.secondary} />
          <Text style={styles.label}>{label}</Text>
        </View>
        <Animated.View pointerEvents="none" style={[styles.shimmerWrap, shimmerStyle]}>
          <LinearGradient
            colors={[
              "rgba(255,255,255,0)",
              "rgba(255,236,168,0.55)",
              "rgba(201,169,97,0.85)",
              "rgba(255,236,168,0.55)",
              "rgba(255,255,255,0)",
            ]}
            locations={[0, 0.3, 0.5, 0.7, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: radius.pill,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  btn: {
    backgroundColor: "#0A0A0A",
    borderRadius: radius.pill,
    paddingVertical: 13,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: colors.secondary,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  label: { color: colors.secondary, fontWeight: "700", fontSize: 13, letterSpacing: 0.4 },
  shimmerWrap: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: "55%",
  },
});
