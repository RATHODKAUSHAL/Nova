import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type QuestionScreenProps = {
  title: string;
  options: string[];
  initialSelection: string;
  progressFrom: number;
  progressTo: number;
  onContinue: (answer: string) => void;
};

export function QuestionScreen({
  title,
  options,
  initialSelection,
  progressFrom,
  progressTo,
  onContinue,
}: QuestionScreenProps) {
  const { height } = useWindowDimensions();
  const compact = height < 720;
  const [selection, setSelection] = useState(initialSelection);
  const progress = useRef(new Animated.Value(progressFrom)).current;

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
          className={`max-w-[310px] text-center font-poppins-semibold text-[19px] leading-[28px] text-ink ${
            compact ? 'mt-11' : 'mt-16'
          }`}>
          {title}
        </Text>

        <View className={`${compact ? 'mt-10' : 'mt-14'} w-full max-w-[310px] gap-2`}>
          {options.map((option) => {
            const selected = selection === option;

            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setSelection(option)}
                className="h-[46px] w-full flex-row items-center rounded-[3px] border border-[#c8c5c5] bg-cream px-3 active:opacity-75">
                <View
                  className={`h-[19px] w-[19px] items-center justify-center rounded-full border-2 ${
                    selected ? 'border-[#e7afd1]' : 'border-[#8d9291]'
                  }`}>
                  {selected && <View className="h-[11px] w-[11px] rounded-full bg-[#e7afd1]" />}
                </View>
                <Text className="ml-4 font-poppins text-[14px] text-[#262424]">{option}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-1" />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue"
          onPress={() => onContinue(selection)}
          className="h-[50px] w-[72%] max-w-[260px] items-center justify-center rounded-full bg-[#151515] active:scale-[0.985] active:opacity-80">
          <Text className="font-poppins text-[13px] text-white">Continue</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
