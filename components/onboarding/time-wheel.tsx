import { useRef, useState } from 'react';
import {
  FlatList,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

const ITEM_HEIGHT = 36;
const VISIBLE_ITEMS = 5;

type TimeWheelProps = {
  values: string[];
  initialIndex: number;
  accessibilityLabel: string;
  width?: number;
  onChange: (value: string) => void;
};

export function TimeWheel({
  values,
  initialIndex,
  accessibilityLabel,
  width = 62,
  onChange,
}: TimeWheelProps) {
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const lastIndex = useRef(initialIndex);

  const updateSelection = (offsetY: number) => {
    const index = Math.max(0, Math.min(Math.round(offsetY / ITEM_HEIGHT), values.length - 1));

    if (lastIndex.current !== index) {
      lastIndex.current = index;
      setSelectedIndex(index);
      onChange(values[index]);
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    updateSelection(event.nativeEvent.contentOffset.y);
  };

  return (
    <View style={{ width }} accessibilityLabel={accessibilityLabel}>
      <FlatList
        data={values}
        keyExtractor={(item, index) => `${item}-${index}`}
        initialScrollIndex={initialIndex}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * ((VISIBLE_ITEMS - 1) / 2) }}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        bounces={false}
        nestedScrollEnabled
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleScroll}
        onScrollEndDrag={handleScroll}
        renderItem={({ item, index }) => {
          const distance = Math.abs(index - selectedIndex);

          return (
            <View className="items-center justify-center" style={{ height: ITEM_HEIGHT }}>
              <Text
                className={`font-poppins-medium text-[17px] ${
                  distance === 0
                    ? 'text-ink'
                    : distance === 1
                      ? 'text-[#aaa6a7]'
                      : 'text-[#dedadb]'
                }`}>
                {item}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

export const TIME_WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
