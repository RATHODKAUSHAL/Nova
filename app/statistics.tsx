import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { TrackerBottomNavigation } from '@/components/tracking/tracking-ui';

type StatisticsTab = 'Today' | 'Weekly' | 'Overall';

const HABITS = [
  {
    id: 'meditation',
    emoji: '🧘',
    title: 'Do meditation',
    frequency: 'Everyday',
    color: '#efadd2',
    soft: '#f8dced',
    completed: 4,
  },
  {
    id: 'water',
    emoji: '💧',
    title: 'Drink 10 glasses of water',
    frequency: 'Everyday',
    color: '#9dbce4',
    soft: '#e1ecfa',
    completed: 3,
  },
  {
    id: 'medication',
    emoji: '💊',
    title: 'Take your medications',
    frequency: '5 days per week',
    color: '#a8cc61',
    soft: '#e7f2cf',
    completed: 5,
  },
  {
    id: 'sleep',
    emoji: '🌙',
    title: 'Sleep at least 8 hours',
    frequency: 'Everyday',
    color: '#f2d24f',
    soft: '#fbf1bd',
    completed: 2,
  },
  {
    id: 'work',
    emoji: '💻',
    title: 'Work at least 6 hours',
    frequency: '5 days per week',
    color: '#a89bd7',
    soft: '#e8e4f6',
    completed: 3,
  },
] as const;

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function StatisticsTabs({
  active,
  onChange,
}: {
  active: StatisticsTab;
  onChange: (tab: StatisticsTab) => void;
}) {
  return (
    <View className="mx-5 mt-2 h-9 flex-row rounded-[12px] bg-[#f1efef] p-[3px]">
      {(['Today', 'Weekly', 'Overall'] as StatisticsTab[]).map((tab) => (
        <Pressable
          key={tab}
          onPress={() => onChange(tab)}
          className={`flex-1 items-center justify-center rounded-[9px] ${
            active === tab ? 'bg-[#171717]' : ''
          }`}>
          <Text
            className={`font-poppins-medium text-[10px] ${
              active === tab ? 'text-white' : 'text-[#777174]'
            }`}>
            {tab}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function ScoreRing() {
  const segments = [
    { emoji: '🌙', color: '#ddd3ff', rotate: '-50deg', inverse: '50deg', x: 31, y: 11 },
    { emoji: '💊', color: '#b9d078', rotate: '0deg', inverse: '0deg', x: 116, y: 0 },
    { emoji: '🫀', color: '#f2a8d1', rotate: '48deg', inverse: '-48deg', x: 171, y: 39 },
    { emoji: '🥑', color: '#efd05b', rotate: '122deg', inverse: '-122deg', x: 153, y: 133 },
    { emoji: '💧', color: '#a9cbeb', rotate: '178deg', inverse: '-178deg', x: 81, y: 158 },
    { emoji: '🧘', color: '#b9cf80', rotate: '226deg', inverse: '-226deg', x: 22, y: 126 },
    { emoji: '💻', color: '#bdd7ef', rotate: '276deg', inverse: '-276deg', x: 2, y: 67 },
  ];

  return (
    <View className="mt-4 h-[220px] items-center">
      <View className="relative h-[205px] w-[220px]">
        {segments.map((segment, index) => (
          <View
            key={index}
            className="absolute h-[39px] w-[76px] items-center justify-center rounded-full"
            style={{
              left: segment.x,
              top: segment.y,
              backgroundColor: segment.color,
              transform: [{ rotate: segment.rotate }],
            }}>
            <Text style={{ transform: [{ rotate: segment.inverse }] }} className="text-[17px]">
              {segment.emoji}
            </Text>
          </View>
        ))}
        <View className="absolute inset-0 items-center justify-center">
          <Text className="font-poppins-semibold text-[48px] leading-[55px] text-ink">6.4</Text>
          <Text className="mt-1 text-center font-poppins-semibold text-[8px] text-[#3e383b]">
            Your daily habits are not{'\n'}completed. ⓘ
          </Text>
        </View>
        <MaterialCommunityIcons
          name="square-edit-outline"
          size={22}
          color="#363033"
          style={{ position: 'absolute', right: 5, top: 8 }}
        />
      </View>
    </View>
  );
}

function TodaySummaryChart() {
  const values = [30, 78, 48, 86, 72];
  const colors = ['#ddd7ff', '#c4df86', '#f4d45e', '#f1acd2', '#b8d0ed'];

  return (
    <View className="mt-3 h-[150px] flex-row items-end justify-between gap-3">
      {values.map((value, index) => (
        <View key={index} className="flex-1 items-center">
          <View className="h-[130px] w-full justify-end overflow-hidden rounded-t-[7px] bg-[#f1f0f0]">
            <View
              className="w-full rounded-t-[7px]"
              style={{ height: `${value}%`, backgroundColor: colors[index] }}
            />
          </View>
          <Text className="mt-1 text-[12px]">{HABITS[index].emoji}</Text>
        </View>
      ))}
    </View>
  );
}

function TodayView() {
  return (
    <View>
      <ScoreRing />
      <View className="flex-row items-center justify-center gap-2">
        <Pressable className="h-9 flex-row items-center rounded-full bg-black px-5">
          <Text className="font-poppins-medium text-[9px] text-white">Add habit</Text>
        </Pressable>
        <Pressable className="h-9 w-9 items-center justify-center rounded-full bg-[#f1eff0]">
          <Ionicons name="document-text-outline" size={17} color="#393335" />
        </Pressable>
        <Pressable className="h-9 w-9 items-center justify-center rounded-full bg-[#f1eff0]">
          <Ionicons name="paper-plane-outline" size={17} color="#393335" />
        </Pressable>
      </View>

      <View className="mt-5 rounded-[13px] bg-[#fde8f4] px-3 py-4">
        <Text className="font-poppins-medium text-[9px] text-[#40383c]">
          Your habits score dropped <Text className="text-[#e35784]">32%</Text> compared to
          yesterday.
        </Text>
        <Pressable className="mt-3 h-8 self-start items-center justify-center rounded-full bg-black px-4">
          <Text className="font-poppins-medium text-[8px] text-white">Let&apos;s discuss</Text>
        </Pressable>
      </View>

      <Text className="mt-4 font-poppins-semibold text-[14px] text-ink">Summary:</Text>
      <TodaySummaryChart />
    </View>
  );
}

function WeeklyHabitCard({ habit }: { habit: (typeof HABITS)[number] }) {
  return (
    <View className="mb-3 overflow-hidden rounded-[13px] bg-white">
      <View className="h-9 flex-row items-center border-b border-[#f0ecee] px-3">
        <Text className="text-[14px]">{habit.emoji}</Text>
        <Text className="ml-2 flex-1 font-poppins-medium text-[10px] text-[#312b2e]">
          {habit.title}
        </Text>
        <Text className="font-poppins text-[8px] text-[#777174]">{habit.frequency}</Text>
      </View>
      <View className="flex-row justify-between px-3 py-2">
        {DAYS.map((day, index) => {
          const complete = index < habit.completed;
          return (
            <View key={day} className="items-center">
              <Text className="font-poppins text-[7px] text-[#8b8587]">{day}</Text>
              <View
                className="mt-1 h-7 w-7 items-center justify-center rounded-full"
                style={{ backgroundColor: complete ? habit.color : '#f5f3f3' }}>
                {complete ? <Ionicons name="checkmark" size={16} color="#52474c" /> : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function WeeklyView() {
  return (
    <View className="pt-3">
      {HABITS.map((habit) => (
        <WeeklyHabitCard key={habit.id} habit={habit} />
      ))}
    </View>
  );
}

function OverallGrid({ habit }: { habit: (typeof HABITS)[number] }) {
  return (
    <View className="mb-3 overflow-hidden rounded-[13px] bg-white">
      <View className="h-9 flex-row items-center border-b border-[#f0ecee] px-3">
        <Text className="text-[14px]">{habit.emoji}</Text>
        <Text className="ml-2 flex-1 font-poppins-medium text-[10px] text-[#312b2e]">
          {habit.title}
        </Text>
        <Text className="font-poppins text-[8px] text-[#777174]">{habit.frequency}</Text>
      </View>
      <View className="flex-row px-2 py-2">
        <View className="mr-1 justify-between py-[1px]">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
            <Text key={`${day}-${index}`} className="font-poppins text-[6px] text-[#9c9698]">
              {day}
            </Text>
          ))}
        </View>
        <View className="flex-1 gap-[3px]">
          {Array.from({ length: 7 }, (_, row) => (
            <View key={row} className="flex-row justify-between">
              {Array.from({ length: 18 }, (_, column) => {
                const active = (row * 3 + column * 5 + habit.completed) % 7 !== 0;
                return (
                  <View
                    key={column}
                    className="h-[8px] flex-1 rounded-[1px]"
                    style={{
                      marginHorizontal: 1.5,
                      backgroundColor: active ? habit.color : habit.soft,
                    }}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function OverallView() {
  const metrics = [
    ['Current streak', '53 days'],
    ['Success rate', '92%'],
    ['Best streak day', '86 days'],
    ['Completed habits', '758'],
  ];

  return (
    <View className="pt-3">
      <Text className="font-poppins-semibold text-[12px] text-ink">Summary:</Text>
      <View className="mt-2 flex-row flex-wrap justify-between gap-y-2">
        {metrics.map(([label, value]) => (
          <View key={label} className="h-[54px] w-[48.5%] rounded-[10px] bg-white px-3 py-2">
            <Text className="font-poppins text-[8px] text-[#777174]">{label}</Text>
            <Text className="font-poppins-semibold text-[11px] text-[#302a2d]">{value}</Text>
          </View>
        ))}
      </View>
      <View className="mt-3">
        {HABITS.slice(0, 4).map((habit) => (
          <OverallGrid key={habit.id} habit={habit} />
        ))}
      </View>
    </View>
  );
}

export default function StatisticsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<StatisticsTab>('Today');

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'left', 'right']}>
      <View className="h-12 items-center justify-center">
        <Text className="font-poppins-semibold text-[15px] text-ink">Statistics</Text>
      </View>
      <StatisticsTabs active={activeTab} onChange={setActiveTab} />

      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 82 + insets.bottom }}>
        {activeTab === 'Today' ? <TodayView /> : null}
        {activeTab === 'Weekly' ? <WeeklyView /> : null}
        {activeTab === 'Overall' ? <OverallView /> : null}
      </ScrollView>

      <TrackerBottomNavigation bottomInset={insets.bottom} active="statistics" />
    </SafeAreaView>
  );
}
