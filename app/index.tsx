import { Image, type ImageSource } from 'expo-image';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Slide = {
  id: string;
  image: ImageSource;
  imageLabel: string;
  title: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    id: 'habits',
    image: require('../assets/first-splash-screen.png'),
    imageLabel: 'A person completing a daily habit checklist',
    title: 'Manage Your Daily Habits',
    description: 'Keep up your streaks by completing\ndaily tasks. Reach big goals with\nconsistent habits.',
  },
  {
    id: 'friends',
    image: require('../assets/second-splash-screen.png'),
    imageLabel: 'A cheerful group of colorful friends',
    title: 'Compete with Friends',
    description: 'Follow your friends, earn points, and\ncompete. Fun competition keeps you\nmotivated.',
  },
  {
    id: 'challenge',
    image: require('../assets/third-splash-screen.png'),
    imageLabel: 'A smiling trophy celebrating a challenge',
    title: 'Challenge Yourself!',
    description: 'Join 30-day challenges to set new\ngoals for yourself. Push your limits\nwith challenges.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const listRef = useRef<FlatList<Slide>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = useState(0);
  const { height, width } = useWindowDimensions();
  const compact = height < 720;
  const imageWidth = Math.min(width * 0.88, compact ? 310 : 350);
  const imageHeight = compact ? 320 : 390;

  const handleNext = () => {
    if (activeIndex === SLIDES.length - 1) {
      router.push('/wake-time');
      return;
    }

    listRef.current?.scrollToIndex({
      index: activeIndex + 1,
      animated: true,
    });
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(Math.max(0, Math.min(nextIndex, SLIDES.length - 1)));
  };

  const indicatorPosition = scrollX.interpolate({
    inputRange: [0, width, width * 2],
    outputRange: [0, 29, 58],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleScrollEnd}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true },
        )}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => (
          <View
            className={`flex-1 items-center px-7 ${compact ? 'pb-1' : 'pb-3'}`}
            style={{ width }}>
            <View
              className={`flex-1 items-center justify-end ${
                compact ? 'min-h-[275px]' : 'min-h-[330px]'
              }`}>
              <Image
                source={item.image}
                style={{ width: imageWidth, height: imageHeight }}
                contentFit="contain"
                accessibilityLabel={item.imageLabel}
              />
            </View>

            <View
              className="h-11 items-center justify-center"
              accessibilityLabel={`Page ${activeIndex + 1} of ${SLIDES.length}`}>
              <View className="relative h-6 w-[63px]">
                <View className="absolute inset-0 flex-row items-center justify-between px-[2px]">
                  {SLIDES.map((slide) => (
                    <View key={slide.id} className="h-[5px] w-[5px] rounded-full bg-blush-light" />
                  ))}
                </View>
                <Animated.View
                  className="absolute left-0 top-[9px] h-[5px] w-6 rounded-full bg-ink"
                  style={{ transform: [{ translateX: indicatorPosition }] }}
                />
              </View>
            </View>

            <View
              className={`items-center ${compact ? 'pb-[22px] pt-2' : 'pb-9 pt-[19px]'}`}>
              <Text className="text-center font-poppins-semibold text-[20px] leading-7 text-ink">
                {item.title}
              </Text>
              <Text className="mt-[15px] text-center font-poppins text-[13px] leading-[19px] text-[#2d2b2b]">
                {item.description}
              </Text>
            </View>
          </View>
        )}
      />

      <View className={`${compact ? 'pb-5 pt-1' : 'pb-[34px] pt-2'} items-center px-7`}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={activeIndex === SLIDES.length - 1 ? 'Get started' : 'Next'}
          onPress={handleNext}
          className="h-[49px] w-[67%] min-w-[205px] max-w-[240px] items-center justify-center rounded-full bg-blush active:scale-[0.985] active:opacity-80">
          <Text className="font-poppins-medium text-[13px] leading-[18px] text-[#171117]">
            {activeIndex === SLIDES.length - 1 ? 'GET STARTED' : 'NEXT'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
