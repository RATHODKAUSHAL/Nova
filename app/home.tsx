import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type CategoryId = 'meditation' | 'water' | 'medication' | 'study' | 'exercise' | 'other';
type RepeatOption = 'Daily' | 'Weekly' | 'Monthly' | 'Custom';
type MaterialIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

type Task = {
  id: string;
  title: string;
  progress: string;
  icon: MaterialIconName;
  iconColor: string;
  action: 'check' | 'add';
  category: CategoryId;
  repeat: RepeatOption;
  time: string;
  createdAt: string;
  customDays?: number[];
};

const INITIAL_TASKS: Task[] = [
  {
    id: 'meditation',
    title: 'Do meditation',
    progress: '0/30 min',
    icon: 'meditation',
    iconColor: '#e991bf',
    action: 'check',
    category: 'meditation',
    repeat: 'Daily',
    time: '09:00 AM',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'water',
    title: 'Drink the water',
    progress: '0/10 glasses',
    icon: 'water-outline',
    iconColor: '#59bde8',
    action: 'add',
    category: 'water',
    repeat: 'Daily',
    time: '10:00 AM',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'medication',
    title: 'Take your medications',
    progress: '0/4 pills',
    icon: 'pill',
    iconColor: '#d8a729',
    action: 'add',
    category: 'medication',
    repeat: 'Daily',
    time: '08:00 PM',
    createdAt: new Date().toISOString(),
  },
];

const CATEGORIES: {
  id: CategoryId;
  label: string;
  icon: MaterialIconName;
  color: string;
  background: string;
}[] = [
  {
    id: 'meditation',
    label: 'Meditation',
    icon: 'meditation',
    color: '#c25791',
    background: '#f9dfed',
  },
  {
    id: 'water',
    label: 'Water',
    icon: 'water',
    color: '#39aee7',
    background: '#ddf3fd',
  },
  {
    id: 'medication',
    label: 'Medication',
    icon: 'pill',
    color: '#d5a700',
    background: '#fff4c9',
  },
  {
    id: 'study',
    label: 'Study',
    icon: 'book-open-variant',
    color: '#667151',
    background: '#e9eddb',
  },
  {
    id: 'exercise',
    label: 'Exercise',
    icon: 'dumbbell',
    color: '#745f94',
    background: '#ece4f6',
  },
  {
    id: 'other',
    label: 'Other',
    icon: 'dots-horizontal',
    color: '#555052',
    background: '#ecebea',
  },
];

const REPEAT_OPTIONS: RepeatOption[] = ['Daily', 'Weekly', 'Monthly', 'Custom'];

function isTaskScheduledForDate(task: Task, date: Date) {
  const created = new Date(task.createdAt);

  if (task.repeat === 'Daily') return true;
  if (task.repeat === 'Weekly') return created.getDay() === date.getDay();
  if (task.repeat === 'Monthly') return created.getDate() === date.getDate();
  return task.customDays?.includes(date.getDay()) ?? false;
}

function getCurrentWeek() {
  const today = new Date();
  const mondayOffset = today.getDay() === 0 ? -6 : 1 - today.getDay();
  const monday = new Date(today);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(today.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    return {
      key: date.toISOString(),
      day: DAY_NAMES[date.getDay()],
      date: date.getDate(),
      isToday: date.toDateString() === today.toDateString(),
      isPast: date < new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    };
  });
}

function WeekCalendar() {
  const week = getCurrentWeek();

  return (
    <View className="mt-4 flex-row justify-between px-1">
      {week.map((item) => (
        <View key={item.key} className="w-9 items-center">
          <Text
            className={`font-poppins text-[10px] ${
              item.isToday ? 'text-[#554e51]' : 'text-[#aaa4a6]'
            }`}>
            {item.day}
          </Text>
          <Text
            className={`mt-1 font-poppins-medium text-[11px] ${
              item.isToday ? 'text-ink' : 'text-[#716b6d]'
            }`}>
            {item.date}
          </Text>
          <View
            className={`mt-1 h-7 w-7 items-center justify-center rounded-full ${
              item.isToday || item.isPast
                ? 'bg-[#efb4d7]'
                : 'border border-dashed border-[#aaa4a6] bg-cream'
            }`}>
            {item.isToday || item.isPast ? (
              <MaterialCommunityIcons name="emoticon-happy-outline" size={17} color="#8d5277" />
            ) : (
              <Ionicons name="add" size={15} color="#aaa4a6" />
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

function DailyHighlights() {
  const router = useRouter();
  const highlights = [
    {
      id: 'sleep',
      title: 'Sleep',
      value: '0h',
      target: 'of 8 hours',
      icon: 'weather-night',
      color: '#8267a8',
      background: '#eee7f8',
      onPress: () => router.push('/sleep-tracking'),
    },
    {
      id: 'water',
      title: 'Water',
      value: '0',
      target: 'of 10 glasses',
      icon: 'water',
      color: '#4a9ccc',
      background: '#e2f2fb',
      onPress: () => router.push('/water-tracking'),
    },
    {
      id: 'mind',
      title: 'Mind',
      value: '0m',
      target: 'of 30 min',
      icon: 'meditation',
      color: '#bf719c',
      background: '#fae6f1',
      onPress: undefined,
    },
    {
      id: 'pomodoro',
      title: 'Pomodoro',
      value: '0m',
      target: 'focused today',
      icon: 'timer-sand',
      color: '#9c6b35',
      background: '#fff0d9',
      onPress: () => router.push('/pomodoro' as Href),
    },
  ] as const;

  return (
    <View className="mt-6">
      <View className="flex-row items-center justify-between">
        <Text className="font-poppins-semibold text-[16px] text-ink">Daily highlights</Text>
        <Pressable onPress={() => router.push('/statistics')} hitSlop={10}>
          <Text className="font-poppins-medium text-[10px] text-[#a15c83]">View statistics</Text>
        </Pressable>
      </View>

      <View className="mt-3 flex-row flex-wrap justify-between gap-y-3">
        {highlights.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${item.value} ${item.target}`}
            onPress={item.onPress}
            className="h-[86px] w-[48.5%] flex-row items-center rounded-[18px] border border-[#eee8e9] bg-white px-3 active:scale-[0.98] active:opacity-80">
            <View
              className="h-11 w-11 items-center justify-center rounded-[14px]"
              style={{ backgroundColor: item.background }}>
              <MaterialCommunityIcons name={item.icon} size={23} color={item.color} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-poppins-medium text-[11px] text-[#40393c]">{item.title}</Text>
              <Text className="mt-1 font-poppins-semibold text-[18px] leading-5 text-ink">
                {item.value}
              </Text>
              <Text className="font-poppins text-[8px] text-[#a19a9d]">{item.target}</Text>
            </View>
            <Ionicons name="chevron-forward" size={15} color="#b8b1b4" />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Challenges() {
  return (
    <View className="mt-4">
      <Text className="font-poppins-semibold text-[16px] text-ink">Challenges</Text>
      <View className="mt-2">
        <View className="flex-row items-center justify-between">
          <Text className="font-poppins-medium text-[12px] text-[#353033]">
            30-day walking challenge{' '}
            <MaterialCommunityIcons name="shoe-sneaker" size={13} color="#353033" />
          </Text>

          <View className="flex-row">
            {['#f0b5d5', '#f0d276', '#a8d9ef'].map((color, index) => (
              <View
                key={color}
                className="-ml-1 h-6 w-6 items-center justify-center rounded-full border-2 border-cream"
                style={{ backgroundColor: color }}>
                <Ionicons name="person" size={13} color={index === 1 ? '#785e35' : '#685a65'} />
              </View>
            ))}
          </View>
        </View>

        <View className="mt-1 flex-row justify-between">
          <Text className="font-poppins text-[9px] text-[#aaa3a6]">Walk for 1 hour every day</Text>
          <Text className="font-poppins text-[9px] text-[#aaa3a6]">
            You and 2 friends joined
          </Text>
        </View>

        <View className="mt-2 h-[4px] overflow-hidden rounded-full bg-[#f2d5e6]">
          <View className="h-full w-[25%] rounded-full bg-[#d989b8]" />
        </View>
      </View>
    </View>
  );
}

function TodayTasks({ tasks }: { tasks: Task[] }) {
  const todaysTasks = tasks.filter((task) => isTaskScheduledForDate(task, new Date()));

  return (
    <View className="mt-5">
      <Text className="font-poppins-semibold text-[16px] text-ink">Today</Text>
      <View className="mt-2 gap-2">
        {todaysTasks.map((task) => (
          <View
            key={task.id}
            className="h-[54px] flex-row items-center rounded-[14px] border border-[#eee9e7] bg-white px-3">
            <View className="h-9 w-9 items-center justify-center rounded-full border border-[#efe9e6]">
              <MaterialCommunityIcons name={task.icon} size={19} color={task.iconColor} />
            </View>

            <View className="ml-3 flex-1">
              <Text className="font-poppins-medium text-[12px] text-[#282326]">{task.title}</Text>
              <Text className="font-poppins text-[9px] text-[#aaa3a6]">
                {task.progress} · {task.time}
              </Text>
            </View>

            <View className="h-8 w-8 items-center justify-center rounded-full border border-[#eeebe8]">
              <Ionicons
                name={task.action === 'check' ? 'checkmark' : 'add'}
                size={20}
                color={task.action === 'check' ? '#b7c989' : '#3f393c'}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function BottomNavigation({
  bottomInset,
  onAddPress,
}: {
  bottomInset: number;
  onAddPress: () => void;
}) {
  const router = useRouter();

  return (
    <View
      className="absolute left-[14px] right-[14px] h-[58px] flex-row items-center rounded-[18px] bg-[#171717] px-2"
      style={{ bottom: Math.max(bottomInset, 8) }}>
      <View className="flex-1 items-center justify-center">
        <Ionicons name="grid-outline" size={21} color="#f0d6e5" />
        <View className="mt-[3px] h-[2px] w-[18px] rounded-full bg-[#f0d6e5]" />
      </View>

      <View className="flex-1 items-center justify-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open statistics"
          onPress={() => router.push('/statistics')}
          className="items-center justify-center">
          <Ionicons name="stats-chart-outline" size={20} color="#968a91" />
        </Pressable>
      </View>

      <View className="flex-1 items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create a new task"
          onPress={onAddPress}
          className="h-[52px] w-[52px] -translate-y-[13px] items-center justify-center rounded-full border-[5px] border-cream bg-[#efaed3] active:scale-95">
          <Ionicons name="add" size={27} color="#2e292c" />
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-center">
        <Pressable onPress={() => router.push('/real-challenges')}>
          <Ionicons name="compass-outline" size={20} color="#968a91" />
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-center">
        <Pressable onPress={() => router.push('/profile')}>
          <Ionicons name="person-outline" size={20} color="#968a91" />
        </Pressable>
      </View>
    </View>
  );
}

function TimeStepper({
  hour,
  minute,
  period,
  onHourChange,
  onMinuteChange,
  onPeriodChange,
}: {
  hour: number;
  minute: number;
  period: 'AM' | 'PM';
  onHourChange: (hour: number) => void;
  onMinuteChange: (minute: number) => void;
  onPeriodChange: (period: 'AM' | 'PM') => void;
}) {
  return (
    <View className="mt-2 flex-row items-center justify-center gap-2 rounded-[14px] bg-[#fff8fc] py-2">
      <Pressable
        onPress={() => onHourChange(hour === 12 ? 1 : hour + 1)}
        className="h-9 min-w-[52px] items-center justify-center rounded-full bg-white px-3">
        <Text className="font-poppins-medium text-[12px] text-ink">{hour}</Text>
      </Pressable>
      <Text className="font-poppins-semibold text-[14px] text-ink">:</Text>
      <Pressable
        onPress={() => onMinuteChange((minute + 15) % 60)}
        className="h-9 min-w-[52px] items-center justify-center rounded-full bg-white px-3">
        <Text className="font-poppins-medium text-[12px] text-ink">
          {String(minute).padStart(2, '0')}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => onPeriodChange(period === 'AM' ? 'PM' : 'AM')}
        className="h-9 min-w-[52px] items-center justify-center rounded-full bg-[#f5c5df] px-3">
        <Text className="font-poppins-medium text-[12px] text-ink">{period}</Text>
      </Pressable>
    </View>
  );
}

function CreateTaskSheet({
  visible,
  bottomInset,
  onClose,
  onCreate,
}: {
  visible: boolean;
  bottomInset: number;
  onClose: () => void;
  onCreate: (task: Task) => void;
}) {
  const translateY = useRef(new Animated.Value(650)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  const [taskName, setTaskName] = useState('');
  const [goal, setGoal] = useState('');
  const [category, setCategory] = useState<CategoryId>('meditation');
  const [repeat, setRepeat] = useState<RepeatOption>('Daily');
  const [customDays, setCustomDays] = useState<number[]>([new Date().getDay()]);
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          damping: 24,
          stiffness: 230,
          mass: 0.9,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    if (mounted) {
      Keyboard.dismiss();
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 650,
          duration: 230,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => setMounted(false));
    }
  }, [backdropOpacity, mounted, translateY, visible]);

  if (!mounted) return null;

  const selectedCategory = CATEGORIES.find((item) => item.id === category) ?? CATEGORIES[0];
  const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(
    2,
    '0',
  )} ${period}`;

  const handleCreate = () => {
    const trimmedName = taskName.trim();
    if (!trimmedName) {
      setNameError(true);
      return;
    }

    onCreate({
      id: `${Date.now()}`,
      title: trimmedName,
      progress: goal.trim() || 'Not started',
      icon: selectedCategory.icon,
      iconColor: selectedCategory.color,
      action: 'add',
      category,
      repeat,
      time: formattedTime,
      createdAt: new Date().toISOString(),
      customDays: repeat === 'Custom' ? customDays : undefined,
    });

    setTaskName('');
    setGoal('');
    setCategory('meditation');
    setRepeat('Daily');
    setCustomDays([new Date().getDay()]);
    setNameError(false);
    onClose();
  };

  return (
    <Modal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end">
        <Animated.View
          pointerEvents="none"
          className="absolute inset-0 bg-black/30"
          style={{ opacity: backdropOpacity }}
        />
        <Pressable className="absolute inset-0" onPress={onClose} />

        <Animated.View
          className="max-h-[86%] rounded-t-[28px] bg-white px-5 pt-3"
          style={{
            paddingBottom: Math.max(bottomInset, 12) + 8,
            transform: [{ translateY }],
          }}>
          <View className="mb-1 h-1 w-10 self-center rounded-full bg-[#e5dfe2]" />
          <View className="h-11 flex-row items-center justify-center">
            <Text className="font-poppins-semibold text-[13px] text-[#2f292c]">
              Create new task
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close create task form"
              onPress={onClose}
              hitSlop={12}
              className="absolute right-0 h-9 w-9 items-center justify-center">
              <Ionicons name="close" size={24} color="#373033" />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 4 }}>
            <Text className="mt-1 font-poppins-medium text-[11px] text-[#393235]">Task name</Text>
            <View
              className={`mt-2 h-11 flex-row items-center rounded-full border bg-white px-4 ${
                nameError ? 'border-[#df739f]' : 'border-[#eee8eb]'
              }`}>
              <TextInput
                value={taskName}
                onChangeText={(value) => {
                  setTaskName(value);
                  if (value.trim()) setNameError(false);
                }}
                placeholder="e.g. Read a book"
                placeholderTextColor="#b7b0b3"
                className="flex-1 font-poppins text-[11px] text-ink"
                returnKeyType="next"
              />
              <MaterialCommunityIcons name="notebook-edit-outline" size={18} color="#e99ac5" />
            </View>
            {nameError ? (
              <Text className="ml-3 mt-1 font-poppins text-[9px] text-[#c85b86]">
                Please enter a task name
              </Text>
            ) : null}

            <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">Category</Text>
            <View className="mt-2 flex-row justify-between">
              {CATEGORIES.map((item) => {
                const selected = category === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setCategory(item.id)}
                    className="w-[16%] items-center">
                    <View
                      className={`h-10 w-10 items-center justify-center rounded-full border ${
                        selected ? 'border-[#e88fbd]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: item.background }}>
                      <MaterialCommunityIcons name={item.icon} size={19} color={item.color} />
                    </View>
                    <Text
                      numberOfLines={1}
                      className="mt-1 font-poppins text-[8px] text-[#514a4d]">
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">
              Goal / Target
            </Text>
            <TextInput
              value={goal}
              onChangeText={setGoal}
              placeholder="e.g. 30 min / 8 glasses"
              placeholderTextColor="#b7b0b3"
              className="mt-2 h-11 rounded-full border border-[#eee8eb] bg-white px-4 font-poppins text-[11px] text-ink"
            />

            <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">Repeat</Text>
            <View className="mt-2 flex-row justify-between gap-2">
              {REPEAT_OPTIONS.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setRepeat(option)}
                  className={`h-10 flex-1 items-center justify-center rounded-full border ${
                    repeat === option
                      ? 'border-[#f4bfdd] bg-[#f5c5df]'
                      : 'border-[#eee8eb] bg-white'
                  }`}>
                  <Text className="font-poppins-medium text-[10px] text-[#393235]">{option}</Text>
                </Pressable>
              ))}
            </View>

            {repeat === 'Custom' ? (
              <View className="mt-2 flex-row justify-between">
                {DAY_NAMES.map((day, index) => {
                  const selected = customDays.includes(index);
                  return (
                    <Pressable
                      key={day}
                      onPress={() =>
                        setCustomDays((days) =>
                          selected ? days.filter((item) => item !== index) : [...days, index],
                        )
                      }
                      className={`h-8 w-8 items-center justify-center rounded-full ${
                        selected ? 'bg-[#efaed3]' : 'bg-[#f7f3f5]'
                      }`}>
                      <Text className="font-poppins-medium text-[9px] text-[#443d40]">
                        {day.slice(0, 1)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">
              Reminder (optional)
            </Text>
            <Pressable
              onPress={() => setShowTimePicker((shown) => !shown)}
              className="mt-2 h-11 flex-row items-center rounded-full border border-[#eee8eb] bg-white px-4">
              <Text className="flex-1 font-poppins-medium text-[11px] text-[#393235]">
                {formattedTime}
              </Text>
              <Ionicons name="time-outline" size={19} color="#e99ac5" />
            </Pressable>

            {showTimePicker ? (
              <TimeStepper
                hour={hour}
                minute={minute}
                period={period}
                onHourChange={setHour}
                onMinuteChange={setMinute}
                onPeriodChange={setPeriod}
              />
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create task"
              onPress={handleCreate}
              className="mt-4 h-12 items-center justify-center rounded-full bg-[#f4bfdd] active:scale-[0.99] active:opacity-80">
              <Text className="font-poppins-medium text-[11px] text-[#332d30]">Create task</Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [createSheetVisible, setCreateSheetVisible] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'left', 'right']}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5"
        contentContainerStyle={{ paddingBottom: 82 + insets.bottom }}
        showsVerticalScrollIndicator={false}>
        <View className="mt-2 flex-row items-start justify-between">
          <View>
            <Text className="font-poppins-medium text-[13px] text-[#2e292c]">Hi, Nova!</Text>
            <Text className="font-poppins-semibold text-[16px] leading-5 text-ink">
              How are you feeling today?
            </Text>
          </View>

          <View className="flex-row items-center pt-1">
            <MaterialCommunityIcons name="fire" size={24} color="#f1afd1" />
            <Text className="ml-1 font-poppins-semibold text-[16px] text-[#50494d]">0</Text>
          </View>
        </View>

        <WeekCalendar />
        <DailyHighlights />
        <Challenges />
        <TodayTasks tasks={tasks} />
      </ScrollView>

      <BottomNavigation
        bottomInset={insets.bottom}
        onAddPress={() => setCreateSheetVisible(true)}
      />
      <CreateTaskSheet
        visible={createSheetVisible}
        bottomInset={insets.bottom}
        onClose={() => setCreateSheetVisible(false)}
        onCreate={(task) => setTasks((currentTasks) => [...currentTasks, task])}
      />
    </SafeAreaView>
  );
}
