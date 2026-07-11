import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useCreateTask } from '@/components/tasks/create-task-provider';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

export function TrackingHeader({ title }: { title: string }) {
  const router = useRouter();

  return (
    <View className="h-14 flex-row items-center justify-center px-5">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={12}
        onPress={() => router.back()}
        className="absolute left-5 h-10 w-10 items-center justify-center rounded-full border border-dashed border-[#8f898b]">
        <Ionicons name="chevron-back" size={22} color="#302b2d" />
      </Pressable>
      <Text className="font-poppins-semibold text-[15px] text-ink">{title}</Text>
    </View>
  );
}

export function TrackingCalendar({
  selectedDate,
  onSelectDate,
}: {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}) {
  const days = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    return Array.from({ length: 9 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index - 3);
      return date;
    });
  }, []);

  return (
    <View className="h-[76px] flex-row items-center justify-between bg-[#fff9e8] px-3">
      {days.map((date) => {
        const selected = dateKey(date) === dateKey(selectedDate);
        const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));

        return (
          <Pressable
            key={dateKey(date)}
            onPress={() => onSelectDate(date)}
            className={`h-[60px] min-w-[32px] items-center justify-center rounded-[18px] ${
              selected ? 'bg-[#191719]' : ''
            }`}>
            <Text
              className={`font-poppins text-[8px] ${
                selected ? 'text-white' : 'text-[#a6a0a2]'
              }`}>
              {DAY_NAMES[date.getDay()]}
            </Text>
            <View
              className={`mt-1 h-7 w-7 items-center justify-center rounded-full ${
                !selected && isPast ? 'border border-[#373234]' : ''
              }`}>
              <Text
                className={`font-poppins-medium text-[10px] ${
                  selected ? 'text-white' : 'text-[#3d3739]'
                }`}>
                {date.getDate()}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function TrackerBottomNavigation({
  bottomInset,
  active = 'home',
}: {
  bottomInset: number;
  active?: 'home' | 'statistics' | 'challenges' | 'profile';
}) {
  const router = useRouter();
  const { openTaskCreator } = useCreateTask();

  return (
    <View
      className="absolute left-[14px] right-[14px] h-[58px] flex-row items-center rounded-[18px] bg-[#171717] px-2"
      style={{ bottom: Math.max(bottomInset, 8) }}>
      <Pressable onPress={() => router.replace('/home')} className="flex-1 items-center">
        <Ionicons name="grid-outline" size={21} color={active === 'home' ? '#f0d6e5' : '#968a91'} />
        {active === 'home' ? (
          <View className="mt-[3px] h-[2px] w-[18px] rounded-full bg-[#f0d6e5]" />
        ) : null}
      </Pressable>
      <Pressable onPress={() => router.push('/statistics')} className="flex-1 items-center">
        <Ionicons
          name="stats-chart-outline"
          size={20}
          color={active === 'statistics' ? '#f0d6e5' : '#968a91'}
        />
      </Pressable>
      <Pressable onPress={openTaskCreator} className="flex-1 items-center">
        <View className="h-[52px] w-[52px] -translate-y-[13px] items-center justify-center rounded-full border-[5px] border-cream bg-[#efaed3]">
          <Ionicons name="add" size={27} color="#2e292c" />
        </View>
      </Pressable>
      <Pressable onPress={() => router.push('/real-challenges')} className="flex-1 items-center">
        <Ionicons
          name="compass-outline"
          size={20}
          color={active === 'challenges' ? '#f0d6e5' : '#968a91'}
        />
      </Pressable>
      <Pressable onPress={() => router.push('/profile')} className="flex-1 items-center">
        <Ionicons
          name="person-outline"
          size={20}
          color={active === 'profile' ? '#f0d6e5' : '#968a91'}
        />
      </Pressable>
    </View>
  );
}

export function AnimatedBottomSheet({
  visible,
  title,
  bottomInset,
  onClose,
  children,
  maxHeight = '82%',
}: {
  visible: boolean;
  title: string;
  bottomInset: number;
  onClose: () => void;
  children: ReactNode;
  maxHeight?: number | `${number}%`;
}) {
  const translateY = useRef(new Animated.Value(760)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 210,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          damping: 25,
          stiffness: 225,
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
          duration: 170,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 760,
          duration: 230,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => setMounted(false));
    }
  }, [backdropOpacity, mounted, translateY, visible]);

  if (!mounted) return null;

  return (
    <Modal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end">
        <Animated.View
          pointerEvents="none"
          className="absolute inset-0 bg-black/50"
          style={{ opacity: backdropOpacity }}
        />
        <Pressable className="absolute inset-0" onPress={onClose} />
        <Animated.View
          className="rounded-t-[26px] bg-[#fffdf8] px-5 pt-2"
          style={{
            maxHeight,
            paddingBottom: Math.max(bottomInset, 12) + 8,
            transform: [{ translateY }],
          }}>
          <View className="h-12 flex-row items-center justify-center border-b border-[#eee8e9]">
            <Text className="font-poppins-semibold text-[14px] text-[#2c2729]">{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Close ${title}`}
              onPress={onClose}
              hitSlop={12}
              className="absolute right-0 h-10 w-10 items-center justify-center">
              <Ionicons name="close" size={25} color="#322c2f" />
            </Pressable>
          </View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Toggle({
  value,
  onValueChange,
  color = '#161416',
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      className="h-6 w-11 justify-center rounded-full px-[3px]"
      style={{ backgroundColor: value ? color : '#d8d4d5' }}>
      <View
        className={`h-[18px] w-[18px] rounded-full bg-white ${value ? 'self-end' : 'self-start'}`}
      />
    </Pressable>
  );
}
