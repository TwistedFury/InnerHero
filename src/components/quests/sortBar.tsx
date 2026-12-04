import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { fonts, type Colors } from '../../styling/theme';
import { useTheme, useThemedStyles } from '../../styling/useTheme';
import { SORT_OPTIONS, type SortMode } from '../../helper/questSorter';

// One filter pill. Its fill and text color fade between "off" and "on",
// and it squeezes a little when pressed.
function SortPill({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  const on = useSharedValue(selected ? 1 : 0); // 0 = off, 1 = selected
  const press = useSharedValue(0);

  useEffect(() => {
    on.value = withTiming(selected ? 1 : 0, { duration: 220 });
  }, [on, selected]);

  const pillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.value, [0, 1], [`${colors.primary}00`, colors.primary]),
    transform: [{ scale: 1 - 0.05 * press.value }],
  }));
  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(on.value, [0, 1], [colors.onDarkMuted, colors.onDark]),
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Sort quests: ${label}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      onPressIn={() => {
        press.value = withSpring(1, { damping: 15, stiffness: 300 });
      }}
      onPressOut={() => {
        press.value = withSpring(0, { damping: 12, stiffness: 250 });
      }}
    >
      <Animated.View style={[styles.pill, pillStyle]}>
        <Animated.Text style={[styles.pillText, textStyle]}>{label}</Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

export default function SortBar({
  sortMode,
  setSortMode,
}: {
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row}>
      {SORT_OPTIONS.map((option) => (
        <SortPill
          key={option.key}
          label={option.label}
          selected={option.key === sortMode}
          onPress={() => setSortMode(option.key)}
        />
      ))}
    </View>
  );
}

const makeStyles = (colors: Colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 24,
  },
  pill: {
    borderColor: colors.border,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pillText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
  },
});
