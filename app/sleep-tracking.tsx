import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AnimatedBottomSheet,
  dateKey,
  Toggle,
  TrackerBottomNavigation,
  TrackingCalendar,
  TrackingHeader,
} from '@/components/tracking/tracking-ui';

type SleepRecord = {
  sleepMinutes: number;
  wakeMinutes: number;
  quality: number;
  feeling: string;
  note: string;
};

const FEELINGS = ['Very tired', 'Tired', 'Neutral', 'Fresh', 'Very fresh'];
const QUALITY_ICONS = [
  'emoticon-sad-outline',
  'emoticon-confused-outline',
  'emoticon-neutral-outline',
  'emoticon-happy-outline',
  'emoticon-excited-outline',
] as const;

function formatTime(totalMinutes: number) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour = hour24 % 12 || 12;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

function durationBetween(start: number, end: number) {
  return end >= start ? end - start : 1440 - start + end;
}

function formatDuration(minutes: number) {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}

function TimeCard({
  label,
  icon,
  value,
  onPress,
}: {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="h-20 flex-1 justify-between rounded-[14px] border border-[#ebe5df] bg-[#fffdf8] p-3">
      <View className="flex-row items-center">
        <Ionicons name={icon} size={18} color={icon === 'sunny' ? '#f3cd45' : '#9ba4aa'} />
        <Text className="ml-2 font-poppins-medium text-[9px] text-[#4a4346]">{label}</Text>
      </View>
      <View className="flex-row items-center justify-between">
        <Text className="font-poppins-semibold text-[15px] text-ink">{value}</Text>
        <Ionicons name="time-outline" size={18} color="#e99ac5" />
      </View>
    </Pressable>
  );
}

function SleepChart() {
  const values = [66, 80, 45, 22, 32, 48, 18, 42, 26, 54, 85, 74, 62, 50, 31, 47, 76, 39, 28, 51];
  return (
    <View className="mt-4">
      <View className="h-[120px] flex-row items-end justify-between">
        {values.map((height, index) => (
          <View
            key={index}
            className={`w-[5px] rounded-full ${
              index % 5 === 2 || index % 7 === 3 ? 'bg-[#171717]' : 'bg-[#f3ce4f]'
            }`}
            style={{ height }}
          />
        ))}
      </View>
      <View className="mt-1 flex-row justify-between">
        <Text className="font-poppins text-[8px] text-[#8f898b]">11:22 p.m.</Text>
        <Text className="font-poppins text-[8px] text-[#8f898b]">06:52 a.m.</Text>
      </View>
    </View>
  );
}

export default function SleepTrackingScreen() {
  const insets = useSafeAreaInsets();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [records, setRecords] = useState<Record<string, SleepRecord>>({
    [dateKey(new Date())]: {
      sleepMinutes: 23 * 60 + 22,
      wakeMinutes: 6 * 60 + 52,
      quality: 5,
      feeling: 'Fresh',
      note: '',
    },
  });
  const [editorVisible, setEditorVisible] = useState(false);
  const [draft, setDraft] = useState<SleepRecord>(records[dateKey(new Date())]);
  const [remindMe, setRemindMe] = useState(true);
  const [bedReminder, setBedReminder] = useState(22 * 60 + 30);
  const [wakeReminder, setWakeReminder] = useState(6 * 60 + 30);

  const key = dateKey(selectedDate);
  const current =
    records[key] ??
    ({
      sleepMinutes: 23 * 60,
      wakeMinutes: 7 * 60,
      quality: 3,
      feeling: 'Neutral',
      note: '',
    } satisfies SleepRecord);
  const duration = durationBetween(current.sleepMinutes, current.wakeMinutes);
  const qualityPercent = Math.round(55 + current.quality * 6.2);

  const draftDuration = useMemo(
    () => durationBetween(draft.sleepMinutes, draft.wakeMinutes),
    [draft.sleepMinutes, draft.wakeMinutes],
  );

  const openEditor = () => {
    setDraft(current);
    setEditorVisible(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#fffdf4]" edges={['top', 'left', 'right']}>
      <TrackingHeader title="Sleep tracking" />
      <TrackingCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />

      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 88 + insets.bottom }}>
        <View className="mt-5 items-center">
          <View className="h-[210px] w-[210px] items-center justify-center rounded-full border-[12px] border-[#f2d25a]">
            <View className="absolute left-[-12px] top-[-12px] h-[52px] w-[104px] rounded-tl-full border-l-[12px] border-t-[12px] border-[#191719]" />
            <Text className="font-poppins-semibold text-[13px] text-[#363033]">Sleep quality</Text>
            <Text className="mt-1 font-poppins-semibold text-[54px] leading-[66px] text-[#171717]">
              {qualityPercent}
              <Text className="text-[16px]">%</Text>
            </Text>
            <Text className="font-poppins-medium text-[9px] text-[#4f484b]">
              You sleep better today ⓘ
            </Text>
            <Pressable onPress={openEditor} className="absolute -right-2 top-1 p-2">
              <MaterialCommunityIcons name="square-edit-outline" size={27} color="#302b2d" />
            </Pressable>
          </View>

          <View className="mt-3 w-full flex-row justify-between">
            {[
              ['FALL ASLEEP', formatTime(current.sleepMinutes)],
              ['WAKE UP', formatTime(current.wakeMinutes)],
              ['DURATION', `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')} H`],
            ].map(([label, value]) => (
              <View key={label} className="w-[31%] items-center">
                <Text className="font-poppins text-[8px] text-[#9d9698]">{label}</Text>
                <Text className="mt-1 font-poppins-semibold text-[16px] text-ink">{value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="mt-8 flex-row items-center justify-between">
          <Text className="font-poppins-semibold text-[18px] text-ink">Summary:</Text>
          <View className="flex-row items-center rounded-full bg-black px-4 py-2">
            <Text className="font-poppins-medium text-[9px] text-white">Today</Text>
            <Ionicons name="chevron-down" size={14} color="white" />
          </View>
        </View>
        <View className="mt-2 flex-row gap-8">
          <View>
            <Text className="font-poppins-semibold text-[11px]">04:45 h</Text>
            <Text className="font-poppins text-[8px] text-[#9e9799]">LIGHT</Text>
            <View className="mt-1 h-[3px] w-9 bg-[#f2d04d]" />
          </View>
          <View>
            <Text className="font-poppins-semibold text-[11px]">14 min</Text>
            <Text className="font-poppins text-[8px] text-[#9e9799]">AWAKE</Text>
            <View className="mt-1 h-[3px] w-9 bg-[#171717]" />
          </View>
          <View>
            <Text className="font-poppins-semibold text-[11px]">02:30 h</Text>
            <Text className="font-poppins text-[8px] text-[#9e9799]">DEEP</Text>
            <View className="mt-1 h-[3px] w-9 bg-[#5a5657]" />
          </View>
        </View>
        <SleepChart />
      </ScrollView>

      <TrackerBottomNavigation bottomInset={insets.bottom} />

      <AnimatedBottomSheet
        visible={editorVisible}
        title="Edit sleep"
        maxHeight="92%"
        bottomInset={insets.bottom}
        onClose={() => setEditorVisible(false)}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text className="mt-4 font-poppins-semibold text-[12px] text-[#332d30]">
            When did you sleep?
          </Text>
          <View className="mt-3 flex-row items-center gap-2">
            <TimeCard
              label="Fell asleep"
              icon="moon"
              value={formatTime(draft.sleepMinutes)}
              onPress={() =>
                setDraft((value) => ({
                  ...value,
                  sleepMinutes: (value.sleepMinutes + 15) % 1440,
                }))
              }
            />
            <Ionicons name="arrow-forward" size={19} color="#aaa3a6" />
            <TimeCard
              label="Woke up"
              icon="sunny"
              value={formatTime(draft.wakeMinutes)}
              onPress={() =>
                setDraft((value) => ({
                  ...value,
                  wakeMinutes: (value.wakeMinutes + 15) % 1440,
                }))
              }
            />
          </View>

          <View className="mt-5 flex-row items-center justify-between">
            <View>
              <Text className="font-poppins-semibold text-[12px] text-[#332d30]">
                Total sleep duration
              </Text>
              <Text className="mt-1 font-poppins-medium text-[23px] text-ink">
                {formatDuration(draftDuration)}
              </Text>
              <Text className="font-poppins text-[10px] text-[#4d4649]">Good job!</Text>
            </View>
            <View className="h-20 w-28 items-center justify-center rounded-full bg-[#f0e1ff]">
              <MaterialCommunityIcons name="weather-night" size={55} color="#9b70d2" />
            </View>
          </View>

          <Text className="mt-5 font-poppins-semibold text-[12px] text-[#332d30]">
            Sleep quality
          </Text>
          <View className="mt-3 flex-row justify-between">
            {QUALITY_ICONS.map((icon, index) => {
              const quality = index + 1;
              const selected = draft.quality === quality;
              return (
                <Pressable
                  key={icon}
                  onPress={() => setDraft((value) => ({ ...value, quality }))}
                  className={`h-11 w-11 items-center justify-center rounded-full border ${
                    selected ? 'border-[#e6bd25] bg-[#f5d54e]' : 'border-[#eee4c8] bg-[#fffbed]'
                  }`}>
                  <MaterialCommunityIcons name={icon} size={23} color="#696256" />
                </Pressable>
              );
            })}
          </View>

          <Text className="mt-5 font-poppins-semibold text-[12px] text-[#332d30]">
            How did you feel when you woke up?
          </Text>
          <View className="mt-3 flex-row justify-between">
            {FEELINGS.map((feeling) => (
              <Pressable
                key={feeling}
                onPress={() => setDraft((value) => ({ ...value, feeling }))}
                className={`h-9 items-center justify-center rounded-full border px-3 ${
                  draft.feeling === feeling
                    ? 'border-[#efd04b] bg-[#f5d84f]'
                    : 'border-[#eee7df] bg-[#fffdf8]'
                }`}>
                <Text className="font-poppins-medium text-[8px] text-[#403a3c]">{feeling}</Text>
              </Pressable>
            ))}
          </View>

          <Text className="mt-5 font-poppins-semibold text-[12px] text-[#332d30]">
            Sleep notes (optional)
          </Text>
          <View className="mt-2 h-11 flex-row items-center rounded-[14px] border border-[#eee7e0] px-3">
            <TextInput
              value={draft.note}
              onChangeText={(note) => setDraft((value) => ({ ...value, note: note.slice(0, 100) }))}
              placeholder="e.g. Slept well, no interruptions"
              placeholderTextColor="#aaa3a6"
              className="flex-1 font-poppins text-[9px] text-ink"
            />
            <Text className="font-poppins text-[8px] text-[#aaa3a6]">{draft.note.length}/100</Text>
          </View>

          <View className="mt-5 flex-row items-center justify-between">
            <Text className="font-poppins-semibold text-[12px] text-[#332d30]">Remind me</Text>
            <Toggle value={remindMe} onValueChange={setRemindMe} color="#efca3c" />
          </View>
          {remindMe ? (
            <View className="mt-2 gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="font-poppins-medium text-[9px] text-[#4a4346]">
                  Bedtime reminder
                </Text>
                <Pressable
                  onPress={() => setBedReminder((value) => (value + 15) % 1440)}
                  className="flex-row items-center rounded-full border border-[#eee7e0] px-3 py-2">
                  <Text className="font-poppins-medium text-[9px]">{formatTime(bedReminder)}</Text>
                  <Ionicons name="time-outline" size={17} color="#e99ac5" />
                </Pressable>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="font-poppins-medium text-[9px] text-[#4a4346]">
                  Wake up reminder
                </Text>
                <Pressable
                  onPress={() => setWakeReminder((value) => (value + 15) % 1440)}
                  className="flex-row items-center rounded-full border border-[#eee7e0] px-3 py-2">
                  <Text className="font-poppins-medium text-[9px]">{formatTime(wakeReminder)}</Text>
                  <Ionicons name="time-outline" size={17} color="#e99ac5" />
                </Pressable>
              </View>
            </View>
          ) : null}

          <Pressable
            onPress={() => {
              setRecords((existing) => ({ ...existing, [key]: draft }));
              setEditorVisible(false);
            }}
            className="mb-1 mt-5 h-12 items-center justify-center rounded-full bg-[#f4b8db] active:opacity-80">
            <Text className="font-poppins-semibold text-[11px] text-[#312a2e]">Save</Text>
          </Pressable>
        </ScrollView>
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
}

