import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeHeader from '../../src/components/home/homeHeader';
import MilestoneProgress from '../../src/components/home/milestoneProgress';
import NextQuest from '../../src/components/home/nextQuest';
import QuestOptions from '../../src/components/home/questOptions';
import quests from '../../src/data/quests.json';
import { retrieveAvailableQuests, isDone } from '../../src/helper/questFinder';
import { useProgress } from '../../src/storage/questStorage';
import type { Quest } from '../../src/types/quest';
import HelpLinks from '../../src/components/profile/helpLinks';
import PageBackground from '../../src/components/pageBackground';
import Reveal from '../../src/components/profile/reveal';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  // Bumping this number rebuilds the page, so the entrance plays on every visit (same trick as Field Notes)
  const [visit, setVisit] = useState(0);
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false; // the first visit already animates by itself
        return;
      }
      setVisit((v) => v + 1);
    }, []),
  );
  const progress = useProgress((state) => state.progress);
  const availableQuests = retrieveAvailableQuests(progress);
  const uncompletedQuests = availableQuests.filter((item) => !isDone(item, progress));
  const quest = availableQuests.find((item) => progress[item.id]?.status === 'in_progress')
    ?? availableQuests.find((item) => (progress[item.id]?.completions ?? 0) === 0)
    ?? availableQuests[0]
    ?? (quests[0] as Quest);

  return (
    <PageBackground>
      <ScrollView
        key={visit}
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Reveal index={0}>
          <HomeHeader />
        </Reveal>
        <Reveal index={1}>
          <NextQuest quest={quest} progress={progress[quest.id]} />
        </Reveal>
        <Reveal index={2}>
          <MilestoneProgress />
        </Reveal>
        <Reveal index={3}>
          <QuestOptions quests={uncompletedQuests.slice(0, 4)} />
        </Reveal>
        <Reveal index={4}>
          <HelpLinks />
        </Reveal>
      </ScrollView>
    </PageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
});