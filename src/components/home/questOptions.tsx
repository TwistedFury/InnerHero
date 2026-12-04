import { router } from 'expo-router';
import { createElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { getIcon } from '../../helper/icons';
import type { Quest } from '../../types/quest';
import { fonts, type Colors } from '../../styling/theme';
import { useTheme, useThemedStyles } from '../../styling/useTheme';

import PaperSheet from '../paperSheet';
import EmptyQuestOptions from './emptyQuestOptions';

type QuestOptionsProps = {
  quests: Quest[];
};

// Same idea as the Quest Board: each note takes the next tilt in the list
const TILTS = ['-1.5deg', '1deg', '-0.6deg', '1.4deg'];

// One pinned note. It slides in after the one before it, and straightens up and
// swells a little under your finger.
function PinnedNote({ quest, index }: { quest: Quest; index: number }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const tilt = parseFloat(TILTS[index % TILTS.length]);

  const pressed = useSharedValue(0); // 0 = resting, 1 = pressed in
  const pressStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${tilt * (1 - pressed.value)}deg` },
      { scale: 1 + 0.03 * pressed.value },
    ],
  }));

  return (
    <Animated.View entering={FadeInRight.delay(380 + index * 90).duration(400)} style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${quest.name}, ${quest.estimated_minutes} minutes`}
        onPress={() =>
          router.push({
            pathname: '/quests/[questCode]',
            params: { questCode: quest.id },
          })
        }
        onPressIn={() => {
          pressed.value = withSpring(1, { damping: 15, stiffness: 300 });
        }}
        onPressOut={() => {
          pressed.value = withSpring(0, { damping: 12, stiffness: 250 });
        }}
      >
        <Animated.View style={pressStyle}>
          <PaperSheet seed={`next-${quest.id}`} style={styles.paper}>
            {createElement(getIcon(quest.icon), {
              color: colors.accent,
              size: 25,
              strokeWidth: 1.8,
            })}
            <Text style={styles.name} numberOfLines={1}>
              {quest.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {quest.tag.split(' · ')[0]} · {quest.estimated_minutes} min
            </Text>
          </PaperSheet>

          {/* outside the paper so the clipping doesn't cut it off */}
          <View style={styles.pin} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export default function QuestOptions({ quests }: QuestOptionsProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.section}>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>Choose your next step</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View all quests"
          onPress={() => router.push('/quests')}
        >
          <Text style={styles.allQuests}>All quests →</Text>
        </Pressable>
      </View>
      {quests.length === 0 ? (
        <EmptyQuestOptions />
      ) : (
        <ScrollView
          horizontal
          contentContainerStyle={styles.cards}
          showsHorizontalScrollIndicator={false}
        >
          {quests.map((quest, index) => (
            <PinnedNote key={quest.id} quest={quest} index={index} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) => StyleSheet.create({
  section: {
    marginTop: 32,
  },
  headingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  heading: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 24,
  },
  allQuests: {
    color: colors.accent,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
  },
  // extra top and bottom space so the tilt and shadow don't get cut off
  cards: {
    gap: 16,
    paddingTop: 16,
    paddingBottom: 18,
    paddingRight: 20,
  },
  card: {
    width: 228,
  },
  // inner layer: the paper itself, clipped to the corners
  paper: {
    minHeight: 112,
    justifyContent: 'center',
    padding: 18,
    paddingTop: 22,
  },
  // blown up slightly so the photo's pale edges fall outside the clip
  paperImage: {
    transform: [{ scale: 1.08 }],
  },
  pin: {
    position: 'absolute',
    top: 4,
    left: '50%',
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.seal,
    borderWidth: 2,
    borderColor: colors.pinEdge,
  },
  name: {
    marginTop: 10,
    color: colors.text,
    fontFamily: fonts.serif,
    fontSize: 16,
  },
  meta: {
    marginTop: 5,
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 13,
  },
});