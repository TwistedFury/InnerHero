import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Moon, Smartphone, Sun } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { fonts, type Colors } from '../../../styling/theme';
import { useTheme, useThemedStyles, type ThemePreference } from '../../../styling/useTheme';

const OPTIONS: { key: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { key: 'light', label: 'Light', Icon: Sun },
  { key: 'dark', label: 'Dark', Icon: Moon },
  { key: 'system', label: 'System', Icon: Smartphone },
];

const PADDING = 3; // space between the outer edge and the sliding highlight

// Three choices in one row. A highlight slides under the chosen one.
export default function ThemePicker() {
  const { colors, preference, setPreference } = useTheme();
  const styles = useThemedStyles(makeStyles);

  const [width, setWidth] = useState(0);
  const selectedIndex = OPTIONS.findIndex((option) => option.key === preference);
  const segmentWidth = Math.max(0, (width - PADDING * 2) / OPTIONS.length);

  // Which slot the highlight is in (it can be between slots while it glides)
  const slot = useSharedValue(selectedIndex);
  useEffect(() => {
    slot.value = withSpring(selectedIndex, { damping: 18, stiffness: 220 });
  }, [slot, selectedIndex]);

  const highlightStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: slot.value * segmentWidth }],
  }));

  const handleLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Appearance"
      onLayout={handleLayout}
      style={styles.track}
    >
      {/* waits for the first measurement so it never flashes in the wrong spot */}
      {width > 0 && <Animated.View pointerEvents="none" style={[styles.highlight, highlightStyle]} />}

      {OPTIONS.map(({ key, label, Icon }) => {
        const selected = key === preference;
        return (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={`${label} appearance`}
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              Haptics.selectionAsync();
              setPreference(key);
            }}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
          >
            <Icon
              color={selected ? colors.onDark : colors.muted}
              size={16}
              strokeWidth={1.9}
            />
            <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    track: {
      backgroundColor: colors.tint,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      flexDirection: 'row',
      padding: PADDING,
    },
    // the moving "selected" pill
    highlight: {
      backgroundColor: colors.primary,
      borderColor: colors.gold,
      borderRadius: 6,
      borderWidth: 1,
      bottom: PADDING,
      left: PADDING,
      position: 'absolute',
      top: PADDING,
    },
    option: {
      alignItems: 'center',
      flex: 1,
      flexDirection: 'row',
      gap: 6,
      justifyContent: 'center',
      minHeight: 44, // comfortable thumb target
      paddingVertical: 8,
    },
    label: {
      color: colors.muted,
      fontFamily: fonts.sansMedium,
      fontSize: 13,
    },
    labelSelected: {
      color: colors.onDark,
      fontFamily: fonts.sansBold,
    },
    pressed: {
      opacity: 0.7,
    },
  });
