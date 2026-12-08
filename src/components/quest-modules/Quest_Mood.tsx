import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { fonts, moodColors, type Colors } from '../../styling/theme';
import { useTheme, useThemedStyles } from '../../styling/useTheme';
import { RadialDisc } from '../quests/calmParts';

type QuestProps = {
  value: number | string | undefined;
  onChange: (answer: number) => void;
  calm?: boolean; // dark, glowing version (used by calm quests)
};

const LABELS = [
  'Awful', 'Really low', 'Low', 'Down', 'Meh', 'Okay',
  'Fine', 'Good', 'Really good', 'Great', 'Amazing',
];

function MoodFace({ level, calm }: { level: number | undefined; calm?: boolean }) {
  const { colors } = useTheme();
  const number = level ?? 5;
  const empty = level === undefined;
  const faceColor = empty ? (calm ? 'rgba(255,255,255,0.12)' : '#CBD5E1') : moodColors[level];
  const ink = calm && empty ? colors.onDark : '#17202A';
  // 0 = frown, 5 = flat line, 10 = big smile
  const curve = 50 + number * 3.6;

  return (
    <Svg width={110} height={110} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={46} fill={faceColor} />
      <Circle cx={35} cy={40} r={5} fill={ink} />
      <Circle cx={65} cy={40} r={5} fill={ink} />
      <Path
        d={`M 30 68 Q 50 ${curve} 70 68`}
        stroke={ink}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export default function QuestMood({ value, onChange, calm }: QuestProps) {
  const styles = useThemedStyles(makeStyles);
  const parsed = value === undefined || value === '' ? NaN : Number(value);
  const selected = Number.isInteger(parsed) && parsed >= 0 && parsed <= 10 ? parsed : undefined;

  // The face squashes a little, then springs back, whenever the choice changes
  const pop = useSharedValue(1);
  useEffect(() => {
    if (!calm || selected === undefined) return;
    pop.value = withSequence(
      withTiming(0.86, { duration: 90 }),
      withSpring(1, { damping: 8, stiffness: 180 }),
    );
  }, [selected, calm, pop]);

  // Calm version: the whole strip is one touch target. Put a finger anywhere on it and
  // slide, and the number under your finger is chosen. (The circles themselves ignore touches.)
  const [scaleWidth, setScaleWidth] = useState(0);
  const stripLeft = useRef(0); // where the strip's left edge sits on the screen
  const lastPicked = useRef<number | undefined>(selected);
  useEffect(() => {
    lastPicked.current = selected;
  }, [selected]);

  const choose = (index: number) => {
    if (index === lastPicked.current) return;
    lastPicked.current = index;
    Haptics.selectionAsync(); // a little tick for every number you slide across
    onChange(index);
  };

  // x = how far along the strip the finger is (0 = left edge)
  const chooseAt = (x: number) => {
    if (scaleWidth <= 0) return;
    const index = Math.floor((x / scaleWidth) * LABELS.length);
    choose(Math.min(LABELS.length - 1, Math.max(0, index)));
  };

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const label = selected !== undefined ? `${selected} – ${LABELS[selected]}` : 'How are you feeling?';

  return (
    <View style={styles.container}>
      <View style={styles.display}>
        <View style={styles.faceWrap}>
          {calm && selected !== undefined && (
            <View style={styles.glow} pointerEvents="none">
              <RadialDisc
                id="moodGlow"
                size={200}
                stops={[
                  { offset: 0, color: moodColors[selected], opacity: 0.5 },
                  { offset: 0.6, color: moodColors[selected], opacity: 0.15 },
                  { offset: 1, color: moodColors[selected], opacity: 0 },
                ]}
              />
            </View>
          )}
          <Animated.View style={popStyle}>
            <MoodFace level={selected} calm={calm} />
          </Animated.View>
        </View>

        {calm ? (
          <Animated.Text key={label} entering={FadeIn.duration(500)} style={styles.calmLabel}>
            {label}
          </Animated.Text>
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </View>

      {calm ? (
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Mood, 0 to 10"
          accessibilityValue={{ min: 0, max: 10, now: selected, text: label }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => {
            const step = event.nativeEvent.actionName === 'increment' ? 1 : -1;
            choose(Math.min(10, Math.max(0, (selected ?? 5) + step)));
          }}
          onLayout={(event: LayoutChangeEvent) => setScaleWidth(event.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderTerminationRequest={() => false} // keep the drag even if the page tries to scroll
          onResponderGrant={(event) => {
            const { locationX, pageX } = event.nativeEvent;
            stripLeft.current = pageX - locationX; // remember where the strip starts on screen
            chooseAt(locationX);
          }}
          // measured from the screen, so it keeps working if your finger wanders above or below the strip
          onResponderMove={(event) => chooseAt(event.nativeEvent.pageX - stripLeft.current)}
          style={styles.scrubArea}
        >
          {/* pointerEvents none: touches land on the strip above, so x is measured along the whole strip */}
          <View pointerEvents="none" style={styles.row}>
            {LABELS.map((_, number) => (
              <View
                key={number}
                style={[
                  styles.choice,
                  styles.calmChoice,
                  selected === number && { backgroundColor: moodColors[number], borderColor: moodColors[number] },
                ]}
              >
                <Text style={selected === number ? styles.calmChoiceTextSelected : styles.calmChoiceText}>
                  {number}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.row}>
          {LABELS.map((_, number) => (
            <Pressable
              key={number}
              onPress={() => onChange(number)}
              accessibilityRole="radio"
              accessibilityLabel={`${number} out of 10, ${LABELS[number]}`}
              accessibilityState={{ selected: selected === number }}
              style={[
                styles.choice,
                selected === number && { backgroundColor: moodColors[number], borderColor: moodColors[number] },
              ]}
            >
              <Text style={selected === number ? styles.choiceTextSelected : styles.choiceText}>{number}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.endLabels}>
        <Text style={calm ? styles.calmEndText : styles.endText}>Low</Text>
        <Text style={calm ? styles.calmEndText : styles.endText}>High</Text>
      </View>
    </View>
  );
}

const makeStyles = (colors: Colors) => StyleSheet.create({
  container: { gap: 16 },
  display: { alignItems: 'center', gap: 8 },
  faceWrap: { width: 110, height: 110, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', left: -45, top: -45 },
  label: { color: colors.text, fontSize: 18, fontWeight: '700' },
  calmLabel: { color: colors.onDark, fontFamily: fonts.serif, fontSize: 20, marginTop: 6 },
  row: { flexDirection: 'row', gap: 4 },
  // taller than it looks: extra padding up and down makes the strip easy to land on, margin cancels it out
  scrubArea: { paddingVertical: 14, marginVertical: -14 },
  choice: {
    flex: 1,
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 10,
  },
  // calm: thin glowing circles instead of boxes
  calmChoice: {
    aspectRatio: 1,
    justifyContent: 'center',
    paddingVertical: 0,
    borderRadius: 999,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  choiceText: { color: colors.text },
  choiceTextSelected: { color: colors.accent, fontWeight: '700' },
  calmChoiceText: { color: colors.onDark, fontFamily: fonts.sans, fontSize: 13 },
  calmChoiceTextSelected: { color: '#17202A', fontFamily: fonts.sansBold, fontSize: 13 },
  endLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  endText: { color: colors.muted, fontSize: 14 },
  calmEndText: { color: colors.onDarkMuted, fontFamily: fonts.sans, fontSize: 13 },
});