import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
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

type WaterRecord = { glasses: number; note: string };

const WATER_HISTORY = [5, 6, 4, 8, 7, 6, 4];

function WaterDrop({ filled, onPress }: { filled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={filled ? 'Remove one glass' : 'Add one glass'}
      onPress={onPress}
      className="h-10 w-10 items-center justify-center">
      <MaterialCommunityIcons
        name={filled ? 'water' : 'water-plus-outline'}
        size={35}
        color={filled ? '#91acce' : '#c8daf3'}
      />
    </Pressable>
  );
}

function WaterSummary({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);

  return (
    <View className="mt-2 h-[150px]">
      {[0, 1, 2, 3].map((line) => (
        <View
          key={line}
          className="absolute left-0 right-0 border-t border-[#e8e4e5]"
          style={{ top: 12 + line * 34 }}
        />
      ))}
      <View className="h-[128px] flex-row items-end justify-around px-4">
        {values.map((value, index) => (
          <View key={`${value}-${index}`} className="items-center">
            <View
              className="w-5 rounded-t-[3px] bg-[#b8cee9]"
              style={{ height: Math.max(8, (value / max) * 112) }}
            />
            <Text className="mt-1 font-poppins text-[8px] text-[#8c8588]">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function WaterTrackingScreen() {
  const insets = useSafeAreaInsets();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [goal, setGoal] = useState(10);
  const [records, setRecords] = useState<Record<string, WaterRecord>>({
    [dateKey(new Date())]: { glasses: 4, note: '' },
  });
  const [reminder, setReminder] = useState(true);
  const [reminderFrequency, setReminderFrequency] = useState('Every 45 minutes');
  const [editorVisible, setEditorVisible] = useState(false);
  const [draftGlasses, setDraftGlasses] = useState(4);
  const [draftGoal, setDraftGoal] = useState(10);
  const [draftNote, setDraftNote] = useState('');

  const key = dateKey(selectedDate);
  const current = records[key] ?? { glasses: 0, note: '' };
  const isToday = key === dateKey(new Date());

  const openEditor = () => {
    setDraftGlasses(current.glasses);
    setDraftGoal(goal);
    setDraftNote(current.note);
    setEditorVisible(true);
  };

  const save = () => {
    setGoal(Math.max(1, draftGoal));
    setRecords((existing) => ({
      ...existing,
      [key]: { glasses: Math.max(0, draftGlasses), note: draftNote.trim() },
    }));
    setEditorVisible(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'left', 'right']}>
      <TrackingHeader title="Water tracking" />
      <TrackingCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 86 + insets.bottom }}
        className="flex-1 px-5">
        <View className="mt-5 flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="font-poppins-semibold text-[24px] text-ink">
              {current.glasses} of {goal} glasses
            </Text>
            <Text className="mt-1 font-poppins text-[10px] leading-4 text-[#696265]">
              {isToday
                ? `Nova, you drank ${current.glasses}/${goal} glasses of water. Keep going, only ${Math.max(
                    goal - current.glasses,
                    0,
                  )} glasses left for today.`
                : `${selectedDate.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}: ${current.glasses} glasses recorded.`}
            </Text>
          </View>
          <Pressable onPress={openEditor} hitSlop={10} className="mt-1 p-1">
            <MaterialCommunityIcons name="square-edit-outline" size={24} color="#302b2d" />
          </Pressable>
        </View>

        <View className="mt-3 flex-row flex-wrap gap-x-1 gap-y-2">
          {Array.from({ length: goal }, (_, index) => (
            <WaterDrop
              key={index}
              filled={index < current.glasses}
              onPress={() => {
                const next = index < current.glasses ? index : index + 1;
                setRecords((existing) => ({
                  ...existing,
                  [key]: { ...current, glasses: next },
                }));
              }}
            />
          ))}
        </View>

        {current.note ? (
          <View className="mt-3 flex-row rounded-[14px] bg-[#f7f1f4] p-3">
            <Ionicons name="document-text-outline" size={17} color="#9c7790" />
            <Text className="ml-2 flex-1 font-poppins text-[9px] text-[#655d61]">
              {current.note}
            </Text>
          </View>
        ) : null}

        <Text className="mt-4 font-poppins-semibold text-[13px] text-ink">Notification</Text>
        <View className="mt-1 flex-row items-center">
          <Toggle value={reminder} onValueChange={setReminder} />
          <Text className="ml-2 font-poppins text-[10px] text-[#403a3d]">
            Remind me to drink water
          </Text>
        </View>
        {reminder ? (
          <Pressable
            onPress={() =>
              setReminderFrequency((value) =>
                value === 'Every 45 minutes' ? 'Every 60 minutes' : 'Every 45 minutes',
              )
            }
            className="mt-2 h-10 flex-row items-center rounded-full bg-[#f4f1f2] px-4">
            <Text className="flex-1 font-poppins-medium text-[10px] text-[#3b3538]">
              {reminderFrequency}
            </Text>
            <Ionicons name="chevron-down" size={17} color="#3b3538" />
          </Pressable>
        ) : null}

        <View className="mt-4 flex-row items-center justify-between">
          <Text className="font-poppins-semibold text-[14px] text-ink">Summary:</Text>
          <View className="flex-row items-center rounded-full bg-black px-3 py-2">
            <Text className="font-poppins-medium text-[8px] text-white">This week</Text>
            <Ionicons name="chevron-down" size={13} color="white" />
          </View>
        </View>
        <WaterSummary values={WATER_HISTORY.map((value, index) => (index === 3 ? current.glasses : value))} />
      </ScrollView>

      <TrackerBottomNavigation bottomInset={insets.bottom} />

      <AnimatedBottomSheet
        visible={editorVisible}
        title="Edit water intake"
        bottomInset={insets.bottom}
        onClose={() => setEditorVisible(false)}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View className="mt-4 flex-row items-center justify-between">
            <Text className="w-[49%] font-poppins-medium text-[12px] leading-4 text-[#332d30]">
              How many glasses of water have you had?
            </Text>
            <View className="h-12 w-[39%] flex-row items-center justify-around rounded-[14px] border border-[#eee7e9]">
              <Pressable
                onPress={() => setDraftGlasses((value) => Math.max(0, value - 1))}
                className="h-7 w-7 items-center justify-center rounded-full bg-[#f5badc]">
                <Ionicons name="remove" size={18} color="#6a3e59" />
              </Pressable>
              <Text className="font-poppins-semibold text-[17px]">{draftGlasses}</Text>
              <Pressable
                onPress={() => setDraftGlasses((value) => value + 1)}
                className="h-7 w-7 items-center justify-center rounded-full bg-[#f5badc]">
                <Ionicons name="add" size={18} color="#6a3e59" />
              </Pressable>
            </View>
          </View>

          <Text className="mt-5 font-poppins-medium text-[12px] text-[#332d30]">
            Add quick amount
          </Text>
          <View className="mt-3 flex-row justify-between">
            {[1, 2, 3, 4, 5].map((amount) => (
              <Pressable
                key={amount}
                onPress={() => setDraftGlasses((value) => value + amount)}
                className="h-12 w-12 items-center justify-center">
                <MaterialCommunityIcons name="water" size={45} color="#d4e3fb" />
                <Text className="absolute font-poppins-semibold text-[10px] text-[#2f3d51]">
                  +{amount}
                </Text>
              </Pressable>
            ))}
          </View>

          <View className="mt-5 flex-row items-center justify-between">
            <Text className="font-poppins-medium text-[12px] text-[#332d30]">Daily goal</Text>
            <View className="flex-row items-center gap-3">
              <Pressable onPress={() => setDraftGoal((value) => Math.max(1, value - 1))}>
                <Ionicons name="remove-circle" size={26} color="#e9a4cb" />
              </Pressable>
              <Text className="min-w-8 text-center font-poppins-semibold text-[15px]">
                {draftGoal}
              </Text>
              <Pressable onPress={() => setDraftGoal((value) => value + 1)}>
                <Ionicons name="add-circle" size={26} color="#e9a4cb" />
              </Pressable>
            </View>
          </View>

          <Text className="mt-5 font-poppins-medium text-[12px] text-[#332d30]">
            Note (optional)
          </Text>
          <View className="mt-2 h-11 flex-row items-center rounded-[14px] border border-[#eee7e9] px-3">
            <TextInput
              value={draftNote}
              onChangeText={(value) => setDraftNote(value.slice(0, 100))}
              placeholder="e.g. Feeling refreshed! 💧"
              placeholderTextColor="#aaa3a6"
              className="flex-1 font-poppins text-[10px] text-ink"
            />
            <Text className="font-poppins text-[8px] text-[#aaa3a6]">{draftNote.length}/100</Text>
          </View>

          <Pressable
            onPress={save}
            className="mb-1 mt-5 h-12 items-center justify-center rounded-full bg-[#f4b8db] active:opacity-80">
            <Text className="font-poppins-semibold text-[11px] text-[#312a2e]">Save</Text>
          </Pressable>
        </ScrollView>
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
}

