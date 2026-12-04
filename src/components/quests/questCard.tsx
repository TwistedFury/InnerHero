import { Pressable, Text, StyleSheet, View, Linking } from 'react-native';
import { createElement } from 'react';
import { useRouter, type RelativePathString } from 'expo-router';

import findQuest from '../../helper/questFinder';
import { fonts, type Colors } from '../../styling/theme';
import { useTheme, useThemedStyles } from '../../styling/useTheme';
import { getIcon } from '../../helper/icons';
import PaperSheet from '../paperSheet';

import * as Haptics from 'expo-haptics';
import Animated, {
  FadeInDown,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const Bookmark = getIcon('bookmark');

type QuestCardProps = {
  questCode: string;
  pathToQuests: RelativePathString;
  duration: string;
  progressLabel?: string;
  completed: boolean;
  index: number; // position in the list, used to pick a tilt
};

// Each card takes the next tilt in this list, then it starts over
const TILTS = ['-1.2deg', '0.8deg', '-0.5deg', '1.1deg'];

export default function QuestCard({
  questCode,
  pathToQuests,
  duration,
  progressLabel,
  completed,
  index,
}: QuestCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const router = useRouter();
  const quest = findQuest(questCode);

  const ink = completed ? colors.muted : colors.text;
  const accent = completed ? colors.muted : colors.accent;

  const tilt = parseFloat(TILTS[index % TILTS.length]);

  // 0 = resting, 1 = fully pressed
  const pressed = useSharedValue(0);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${tilt * (1 - pressed.value)}deg` },
      { scale: 1 + 0.03 * pressed.value },
    ],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 8) * 70).duration(300)}
      layout={LinearTransition.springify().damping(18)} // glides to its new spot when the list is re-sorted
      style={styles.card}
    >
      <Pressable
        onPress={() =>
          router.navigate({ pathname: pathToQuests, params: { questCode } })
        }
        onPressIn={() => {
          pressed.value = withSpring(1, { damping: 15, stiffness: 300 });
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        onPressOut={() => {
          pressed.value = withSpring(0, { damping: 12, stiffness: 250 });
        }}
        accessibilityRole="button"
        accessibilityLabel={`${quest?.name}, ${duration}`}
      >
        <Animated.View style={[{ opacity: completed ? 0.85 : 1 }, pressStyle]}>
          <PaperSheet seed={questCode} style={styles.paper}>
            <View style={styles.topRow}>
              <View style={[styles.tag, { borderColor: accent }]}>
                <Text style={[styles.tagText, { color: accent }]}>{quest?.tag}</Text>
              </View>
              <Text style={[styles.duration, { color: colors.muted }]}>{duration}</Text>
            </View>

            <View style={styles.titleRow}>
              <View style={styles.iconTile}>
                {createElement(getIcon(quest?.icon), {
                  style: { width: 22, height: 22, color: accent },
                })}
              </View>
              <Text style={[styles.title, { color: ink }]}>{quest?.name}</Text>
            </View>

            <Text style={[styles.description, { color: ink }]}>{quest?.description}</Text>

            {!!progressLabel && (
              <View style={styles.progressRow}>
                <Bookmark style={{ width: 18, height: 18, color: accent }} />
                <Text style={[styles.progressText, { color: accent }]}>{progressLabel}</Text>
              </View>
            )}

            {quest?.source_url ? (
              <Pressable
                onPress={() => Linking.openURL(quest.source_url!).catch(() => {})}
                accessibilityRole="link"
                accessibilityLabel={`Open source: ${quest.theory}`}
                hitSlop={8}
                style={styles.sourceLink}
              >
                <Text style={[styles.source, styles.sourceLinkText]}>{quest.theory}</Text>
              </Pressable>
            ) : (
              <Text style={styles.source}>{quest?.theory}</Text>
            )}

            {completed && (
              <View style={styles.seal}>
                <Text style={styles.sealText}>✓</Text>
              </View>
            )}
          </PaperSheet>

          {/* outside the paper so the clipping doesn't cut it off */}
          <View style={styles.pin} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const makeStyles = (colors: Colors) => StyleSheet.create({
  // outer layer: shadow, tilt, spacing (no clipping here, or the shadow vanishes)
  card: {
    marginBottom: 20,
  },
  // inner layer: the paper itself, clipped to the corners
  paper: {
    padding: 28,
    paddingTop: 34,
    gap: 12,
  },
  // blown up slightly so the photo's pale edges fall outside the clip
  paperImage: {
    transform: [{ scale: 1.08 }],
  },
  pin: {
    position: 'absolute',
    top: 3,
    left: '50%',
    marginLeft: -7,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.seal,
    borderWidth: 2,
    borderColor: colors.pinEdge,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap', // If there isn't room, the duration drops to a second line
    gap: 8,
  },
  tag: {
    flexShrink: 1, // Lets the pill shrink instead of pushing things off-screen
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 4,
    borderWidth: 1,
  },
  tagText: { fontFamily: fonts.sansMedium, fontSize: 12 },
  duration: { 
    fontFamily: fonts.sans, 
    fontSize: 12,
    flexShrink: 0, // Never squish the duration
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  // see-through brown, so the paper texture shows instead of a flat box
  iconTile: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.iconTile,
  },
  title: { flex: 1, fontFamily: fonts.serif, fontSize: 19 },
  description: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progressText: { fontFamily: fonts.sansBold, fontSize: 12 },
  source: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
  sourceLink: { alignSelf: 'flex-start' },
  sourceLinkText: {
    color: colors.accent,
    textDecorationLine: 'underline',
  },
  seal: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.seal,
    transform: [{ rotate: '-12deg' }],
  },
  sealText: { color: colors.onDark, fontSize: 20, fontWeight: '700' },
});