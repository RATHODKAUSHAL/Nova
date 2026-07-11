import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AnimatedBottomSheet,
  TrackerBottomNavigation,
  TrackingHeader,
} from '@/components/tracking/tracking-ui';

type TimerPhase = 'idle' | 'focus' | 'break' | 'complete';
type SavedPomodoro = {
  id: string;
  focusMinutes: number;
  breakMinutes: number;
  completedAt: string;
};

const FOCUS_OPTIONS = [25, 45, 60];
const BREAK_OPTIONS = [5, 10, 25];
const TIMER_DOTS = 72;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function formatTimer(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return [hours, minutes, remainingSeconds].map((item) => String(item).padStart(2, '0')).join(':');
}

async function prepareNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('pomodoro', {
      name: 'Pomodoro',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#f4b8db',
    });
  }

  const currentPermission = await Notifications.getPermissionsAsync();
  if (currentPermission.status === 'granted') return true;

  const requestedPermission = await Notifications.requestPermissionsAsync();
  return requestedPermission.status === 'granted';
}

async function scheduleTimerNotification(title: string, body: string, seconds: number) {
  const allowed = await prepareNotifications();
  if (!allowed) return;

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, seconds),
    },
  });
}

function DurationPicker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: number;
  options: number[];
  onChange: (value: number) => void;
}) {
  return (
    <View className="mt-5">
      <View className="flex-row items-center justify-between">
        <Text className="font-poppins-medium text-[12px] text-[#342d31]">{label}</Text>
        <Text className="font-poppins-semibold text-[12px] text-ink">{value} min</Text>
      </View>
      <View className="mt-3 flex-row gap-2">
        {options.map((option) => {
          const active = value === option;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option)}
              className={`h-10 flex-1 items-center justify-center rounded-full border ${
                active ? 'border-[#ebb2d0] bg-[#f5c5df]' : 'border-[#eee7e9] bg-white'
              }`}>
              <Text className="font-poppins-medium text-[10px] text-[#342d31]">
                {option === 60 ? '1 hour' : `${option} min`}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View className="mt-3 h-11 flex-row items-center rounded-[14px] border border-[#eee7e9] bg-white px-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          onPress={() => onChange(Math.max(1, value - 5))}
          className="h-8 w-8 items-center justify-center rounded-full bg-[#f8e4ef]">
          <Ionicons name="remove" size={18} color="#8f5274" />
        </Pressable>
        <TextInput
          value={String(value)}
          onChangeText={(text) => {
            const next = Number(text.replace(/[^0-9]/g, ''));
            onChange(Number.isFinite(next) && next > 0 ? Math.min(next, 240) : 1);
          }}
          keyboardType="number-pad"
          className="mx-3 flex-1 text-center font-poppins-semibold text-[14px] text-ink"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          onPress={() => onChange(Math.min(240, value + 5))}
          className="h-8 w-8 items-center justify-center rounded-full bg-[#f8e4ef]">
          <Ionicons name="add" size={18} color="#8f5274" />
        </Pressable>
      </View>
    </View>
  );
}

function ProgressCircle({
  progress,
  phase,
  time,
}: {
  progress: number;
  phase: TimerPhase;
  time: string;
}) {
  const activeDots = Math.round(TIMER_DOTS * progress);
  const activeColor = phase === 'break' ? '#8cb6d8' : '#df83b7';

  return (
    <View className="mt-8 h-[270px] items-center justify-center">
      <View className="h-[246px] w-[246px] items-center justify-center rounded-full bg-white">
        {Array.from({ length: TIMER_DOTS }, (_, index) => {
          const angle = (360 / TIMER_DOTS) * index;
          const isActive = index < activeDots;

          return (
            <View
              key={index}
              className="absolute left-1/2 top-1/2 h-3 w-1 rounded-full"
              style={{
                marginLeft: -2,
                marginTop: -6,
                backgroundColor: isActive ? activeColor : '#eee8eb',
                transform: [{ rotate: `${angle}deg` }, { translateY: -112 }],
              }}
            />
          );
        })}
        <View className="h-[184px] w-[184px] items-center justify-center rounded-full bg-[#fff9f1]">
          <Text className="font-poppins-medium text-[11px] text-[#857b80]">
            {phase === 'focus' ? 'Focus time' : phase === 'break' ? 'Break time' : 'Ready'}
          </Text>
          <Text className="mt-2 font-poppins-semibold text-[34px] leading-[40px] text-ink">
            {time}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function PomodoroScreen() {
  const insets = useSafeAreaInsets();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notificationRef = useRef<string | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [saveChoiceVisible, setSaveChoiceVisible] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [phaseTotalSeconds, setPhaseTotalSeconds] = useState(25 * 60);
  const [savedPomodoros, setSavedPomodoros] = useState<SavedPomodoro[]>([]);

  const progress = useMemo(() => {
    if (!phaseTotalSeconds) return 0;
    return secondsLeft / phaseTotalSeconds;
  }, [phaseTotalSeconds, secondsLeft]);

  const startTimer = (nextPhase: 'focus' | 'break', minutes: number) => {
    const totalSeconds = Math.max(1, minutes * 60);
    setPhase(nextPhase);
    setPhaseTotalSeconds(totalSeconds);
    setSecondsLeft(totalSeconds);

    if (notificationRef.current) {
      Notifications.cancelScheduledNotificationAsync(notificationRef.current);
    }

    scheduleTimerNotification(
      nextPhase === 'focus' ? 'Take rest' : 'Break time is complete',
      nextPhase === 'focus'
        ? 'Your Pomodoro is complete. Break time starts now.'
        : 'Ready for another Pomodoro?',
      totalSeconds,
    ).then((notificationId) => {
      notificationRef.current = notificationId ?? null;
    });
  };

  const startPomodoro = () => {
    setSheetVisible(false);
    startTimer('focus', focusMinutes);
  };

  const saveCurrentPomodoro = () => {
    setSavedPomodoros((current) => [
      {
        id: `${Date.now()}`,
        focusMinutes,
        breakMinutes,
        completedAt: new Date().toISOString(),
      },
      ...current,
    ]);
  };

  const restartCurrentPomodoro = () => {
    startTimer('focus', focusMinutes);
  };

  const openNewPomodoroChoice = () => {
    setSaveChoiceVisible(true);
  };

  const startFreshPomodoro = (shouldSave: boolean) => {
    if (shouldSave) saveCurrentPomodoro();
    setSaveChoiceVisible(false);
    setPhase('idle');
    setSecondsLeft(focusMinutes * 60);
    setPhaseTotalSeconds(focusMinutes * 60);
    setSheetVisible(true);
  };

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (phase !== 'focus' && phase !== 'break') return undefined;

    intervalRef.current = setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [phase]);

  useEffect(() => {
    if (secondsLeft > 0) return;

    if (phase === 'focus') {
      startTimer('break', breakMinutes);
      return;
    }

    if (phase === 'break') {
      notificationRef.current = null;
      setPhase('complete');
    }
  }, [breakMinutes, phase, secondsLeft]);

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'left', 'right']}>
      <TrackingHeader title="Pomodoro" />

      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 86 + insets.bottom }}>
        <View className="mt-4 rounded-[18px] bg-[#fff4e5] px-4 py-4">
          <View className="flex-row items-center">
            <View className="h-11 w-11 items-center justify-center rounded-[14px] bg-white">
              <MaterialCommunityIcons name="timer-sand" size={24} color="#9c6b35" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-poppins-semibold text-[17px] text-ink">
                {phase === 'break'
                  ? 'Rest your mind'
                  : phase === 'complete'
                    ? 'Cycle complete'
                    : 'Start a focus session'}
              </Text>
              <Text className="mt-1 font-poppins text-[10px] leading-4 text-[#73696d]">
                {focusMinutes} min focus + {breakMinutes} min break
              </Text>
            </View>
          </View>
        </View>

        <ProgressCircle progress={progress} phase={phase} time={formatTimer(secondsLeft)} />

        {phase === 'idle' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start Pomodoro"
            onPress={() => setSheetVisible(true)}
            className="mt-2 h-13 items-center justify-center rounded-full bg-[#171717] py-4 active:opacity-80">
            <Text className="font-poppins-semibold text-[12px] text-white">Start Pomodoro</Text>
          </Pressable>
        ) : null}

        {phase === 'focus' || phase === 'break' ? (
          <View className="mt-3 flex-row items-center justify-center rounded-full bg-white px-4 py-3">
            <Ionicons
              name={phase === 'focus' ? 'radio-button-on' : 'cafe-outline'}
              size={18}
              color={phase === 'focus' ? '#df83b7' : '#6096bd'}
            />
            <Text className="ml-2 font-poppins-medium text-[11px] text-[#40393c]">
              {phase === 'focus' ? 'Pomodoro is running' : 'Break timer is running'}
            </Text>
          </View>
        ) : null}

        {phase === 'complete' ? (
          <View className="mt-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Start again"
              onPress={restartCurrentPomodoro}
              className="h-13 items-center justify-center rounded-full bg-[#171717] py-4 active:opacity-80">
              <Text className="font-poppins-semibold text-[12px] text-white">Start again</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Start new Pomodoro"
              onPress={openNewPomodoroChoice}
              className="mt-3 h-12 items-center justify-center rounded-full border border-[#e9dce3] bg-white active:opacity-80">
              <Text className="font-poppins-semibold text-[11px] text-[#342d31]">
                Start new Pomodoro
              </Text>
            </Pressable>
          </View>
        ) : null}

        <View className="mt-5">
          <Text className="font-poppins-semibold text-[14px] text-ink">Saved pomodoros</Text>
          <View className="mt-2 rounded-[16px] bg-white px-4 py-3">
            <Text className="font-poppins-semibold text-[24px] text-ink">
              {savedPomodoros.length}
            </Text>
            <Text className="font-poppins text-[9px] text-[#837b7f]">
              Completed sessions saved from this device
            </Text>
          </View>
        </View>
      </ScrollView>

      <TrackerBottomNavigation bottomInset={insets.bottom} />

      <AnimatedBottomSheet
        visible={sheetVisible}
        title="Start Pomodoro"
        bottomInset={insets.bottom}
        onClose={() => setSheetVisible(false)}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <DurationPicker
            label="Pomodoro time"
            value={focusMinutes}
            options={FOCUS_OPTIONS}
            onChange={setFocusMinutes}
          />
          <DurationPicker
            label="Break time"
            value={breakMinutes}
            options={BREAK_OPTIONS}
            onChange={setBreakMinutes}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start reverse timer"
            onPress={startPomodoro}
            className="mb-1 mt-6 h-12 items-center justify-center rounded-full bg-[#171717] active:opacity-80">
            <Text className="font-poppins-semibold text-[12px] text-white">Start reverse timer</Text>
          </Pressable>
        </ScrollView>
      </AnimatedBottomSheet>

      <AnimatedBottomSheet
        visible={saveChoiceVisible}
        title="Start new Pomodoro"
        bottomInset={insets.bottom}
        onClose={() => setSaveChoiceVisible(false)}>
        <View className="pt-5">
          <Text className="font-poppins text-[11px] leading-5 text-[#595154]">
            Save this completed Pomodoro before starting fresh, or remove it and continue without
            saving.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save this Pomodoro and start new"
            onPress={() => startFreshPomodoro(true)}
            className="mt-5 h-12 items-center justify-center rounded-full bg-[#171717] active:opacity-80">
            <Text className="font-poppins-semibold text-[11px] text-white">
              Save this Pomodoro and start new
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove this Pomodoro and start new"
            onPress={() => startFreshPomodoro(false)}
            className="mb-1 mt-3 h-12 items-center justify-center rounded-full border border-[#e9dce3] bg-white active:opacity-80">
            <Text className="font-poppins-semibold text-[11px] text-[#342d31]">
              Remove it and start new
            </Text>
          </Pressable>
        </View>
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
}
