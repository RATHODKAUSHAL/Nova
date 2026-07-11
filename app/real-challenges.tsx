import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { TrackerBottomNavigation } from '@/components/tracking/tracking-ui';

const STARTED_AT = Date.now();

const CHALLENGES = [
  {
    id: 'fasting',
    title: '21-Day Intermittent Fasting Challenge',
    description: '2 friends and 20 others have already joined!',
    participants: ['👩', '🧔', '👩‍🦱'],
    durationMs: (((21 * 24 + 12) * 60 + 35) * 60 + 12) * 1000,
    background: '#f3efff',
    accent: '#9c7ed3',
    action: 'Join now',
  },
  {
    id: 'fitness',
    title: '7-Day Fitness Challenge',
    description: '3 friends and 38 others have already joined!',
    participants: ['👨', '👩', '🧑'],
    durationMs: (((7 * 24 + 4) * 60 + 18) * 60 + 44) * 1000,
    background: '#fde8f4',
    accent: '#e17bae',
    action: 'Join now',
  },
  {
    id: 'money',
    title: '30-Day Money Savings Challenge',
    description: 'Starting in 1 day! Enable notifications to make sure you don’t miss it!',
    participants: [],
    durationMs: (((30 * 24 + 8) * 60 + 15) * 60 + 30) * 1000,
    background: '#eef5dd',
    accent: '#a9c66d',
    action: 'Notify me',
  },
  {
    id: 'fast-food',
    title: '21-Day No Fast Food Challenge',
    description: 'Starting in 2 days! Enable notifications to make sure you don’t miss it!',
    participants: [],
    durationMs: (((21 * 24 + 22) * 60 + 7) * 60 + 8) * 1000,
    background: '#eaf4ff',
    accent: '#8fb4dc',
    action: 'Notify me',
  },
  {
    id: 'reading',
    title: '14-Day Reading Challenge',
    description: 'Read for 20 minutes every day and build a lasting habit.',
    participants: ['👩', '🧑'],
    durationMs: (((14 * 24 + 6) * 60 + 45) * 60 + 10) * 1000,
    background: '#fff1c9',
    accent: '#d4a93b',
    action: 'Join now',
  },
] as const;

function formatRemaining(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(
    2,
    '0',
  )}m ${String(remainingSeconds).padStart(2, '0')}s`;
}

function ChallengeCard({
  challenge,
  remaining,
}: {
  challenge: (typeof CHALLENGES)[number];
  remaining: number;
}) {
  const [enabled, setEnabled] = useState(false);

  return (
    <View
      className="mb-3 min-h-[132px] overflow-hidden rounded-[12px] px-4 py-3"
      style={{ backgroundColor: challenge.background }}>
      <View className="flex-row">
        <View className="w-[68%]">
          <Text className="font-poppins-medium text-[14px] leading-[18px] text-[#252023]">
            {challenge.title}
          </Text>
          <Text className="mt-1 font-poppins text-[8px] leading-[12px] text-[#716a6d]">
            {challenge.description}
          </Text>
          {challenge.participants.length ? (
            <View className="mt-1 flex-row items-center">
              {challenge.participants.map((participant, index) => (
                <View
                  key={`${participant}-${index}`}
                  className="-mr-1 h-5 w-5 items-center justify-center rounded-full border border-white bg-white">
                  <Text className="text-[10px]">{participant}</Text>
                </View>
              ))}
              <View className="ml-2 flex-row items-center">
                <Ionicons name="flame" size={12} color="#e5963d" />
                <Text className="font-poppins text-[7px] text-[#776f72]">active</Text>
              </View>
            </View>
          ) : null}
        </View>

        <View className="ml-auto w-[28%] items-center">
          <View
            className="h-[58px] w-full rounded-[10px] border border-dashed"
            style={{ borderColor: challenge.accent, backgroundColor: 'rgba(255,255,255,0.28)' }}
          />
          <View className="mt-2 flex-row items-center rounded-full bg-white/80 px-2 py-1">
            <MaterialCommunityIcons name="timer-outline" size={12} color={challenge.accent} />
            <Text className="ml-1 font-poppins-semibold text-[7px] text-[#514a4d]">
              {formatRemaining(remaining)}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={() => setEnabled((value) => !value)}
        className="mt-2 h-8 self-start items-center justify-center rounded-full px-5"
        style={{ backgroundColor: enabled ? challenge.accent : '#171717' }}>
        <Text className="font-poppins-medium text-[8px] text-white">
          {enabled ? (challenge.action === 'Join now' ? 'Joined' : 'Notification on') : challenge.action}
        </Text>
      </Pressable>
    </View>
  );
}

export default function RealChallengesScreen() {
  const insets = useSafeAreaInsets();
  const targets = useMemo(
    () => Object.fromEntries(CHALLENGES.map((challenge) => [challenge.id, STARTED_AT + challenge.durationMs])),
    [],
  );
  const [now, setNow] = useState(Date.now());
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const visibleChallenges = showAll ? CHALLENGES : CHALLENGES.slice(0, 4);

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'left', 'right']}>
      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 88 + insets.bottom }}>
        <View className="mb-3 mt-2 flex-row items-center justify-between">
          <Text className="font-poppins-semibold text-[22px] text-ink">Real-time challenges</Text>
          <MaterialCommunityIcons name="trophy-outline" size={24} color="#d391b6" />
        </View>

        {visibleChallenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            remaining={targets[challenge.id] - now}
          />
        ))}

        <Pressable
          onPress={() => setShowAll((value) => !value)}
          className="mb-4 h-10 flex-row items-center justify-center rounded-full border border-[#e8e1e4] bg-white">
          <Text className="font-poppins-medium text-[10px] text-[#3e373a]">
            {showAll ? 'Show less' : 'More challenges'}
          </Text>
          <Ionicons
            name={showAll ? 'chevron-up' : 'chevron-down'}
            size={16}
            color="#3e373a"
          />
        </Pressable>
      </ScrollView>

      <TrackerBottomNavigation bottomInset={insets.bottom} active="challenges" />
    </SafeAreaView>
  );
}

