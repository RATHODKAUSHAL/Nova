import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TimeWheel, TIME_WHEEL_HEIGHT } from './time-wheel';

const HOURS = Array.from({ length: 12 }, (_, index) => String(index + 1));
const MINUTES = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'));
const PERIODS = ['am', 'pm'];

type TimeSetupScreenProps = {
  title: string;
  initialHour: number;
  initialMinute: number;
  initialPeriod: 'am' | 'pm';
  progressFrom: number;
  progressTo: number;
  onContinue: (time: string) => void;
};

export function TimeSetupScreen({
  title,
  initialHour,
  initialMinute,
  initialPeriod,
  progressFrom,
  progressTo,
  onContinue,
}: TimeSetupScreenProps) {
  const { height } = useWindowDimensions();
  const compact = height < 720;
  const progress = useRef(new Animated.Value(progressFrom)).current;
  const [hour, setHour] = useState(String(initialHour));
  const [minute, setMinute] = useState(String(initialMinute).padStart(2, '0'));
  const [period, setPeriod] = useState(initialPeriod);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: progressTo,
      duration: 650,
      useNativeDriver: false,
    }).start();
  }, [progress, progressTo]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <View className={`flex-1 items-center px-7 ${compact ? 'pb-5 pt-3' : 'pb-9 pt-6'}`}>
        <View className="h-[7px] w-[132px] overflow-hidden rounded-full bg-[#f3c9e1]">
          <Animated.View
            className="h-full rounded-full bg-[#c467a0]"
            style={{ width: progressWidth }}
          />
        </View>

        <Text
          className={`max-w-[310px] text-center font-poppins-semibold text-[19px] leading-[27px] text-ink ${
            compact ? 'mt-11' : 'mt-16'
          }`}>
          {title}
        </Text>

        <View
          className={`${compact ? 'mt-8' : 'mt-12'} relative items-center justify-center`}
          style={{ height: TIME_WHEEL_HEIGHT, width: 260 }}>
          <View className="absolute left-0 right-0 top-[72px] h-9 rounded-lg bg-[#fde4f2]" />

          <View className="h-full flex-row items-center justify-center">
            <TimeWheel
              values={HOURS}
              initialIndex={initialHour - 1}
              accessibilityLabel="Hour"
              onChange={setHour}
            />
            <TimeWheel
              values={MINUTES}
              initialIndex={initialMinute}
              accessibilityLabel="Minute"
              onChange={setMinute}
            />
            <TimeWheel
              values={PERIODS}
              initialIndex={initialPeriod === 'am' ? 0 : 1}
              accessibilityLabel="AM or PM"
              width={72}
              onChange={(value) => setPeriod(value as 'am' | 'pm')}
            />
          </View>
        </View>

        <View className="flex-1" />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue"
          onPress={() => onContinue(`${hour}:${minute} ${period}`)}
          className="h-[50px] w-[72%] max-w-[260px] items-center justify-center rounded-full bg-[#151515] active:scale-[0.985] active:opacity-80">
          <Text className="font-poppins text-[13px] text-white">Continue</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
