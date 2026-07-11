import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type CreatedTask = {
  id: string;
  name: string;
  category: string;
  target: string;
  repeat: string;
  time: string;
};

type CreateTaskContextValue = {
  openTaskCreator: () => void;
  tasks: CreatedTask[];
};

const CreateTaskContext = createContext<CreateTaskContextValue | null>(null);

const CATEGORIES = [
  ['Meditation', 'meditation', '#c25791', '#f9dfed'],
  ['Water', 'water', '#39aee7', '#ddf3fd'],
  ['Medication', 'pill', '#d5a700', '#fff4c9'],
  ['Study', 'book-open-variant', '#667151', '#e9eddb'],
  ['Exercise', 'dumbbell', '#745f94', '#ece4f6'],
  ['Other', 'dots-horizontal', '#555052', '#ecebea'],
] as const;

export function CreateTaskProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(700)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [tasks, setTasks] = useState<CreatedTask[]>([]);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('Meditation');
  const [repeat, setRepeat] = useState('Daily');
  const [time, setTime] = useState('09:00 AM');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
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
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 170, useNativeDriver: true }),
        Animated.timing(translateY, {
          toValue: 700,
          duration: 220,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => setMounted(false));
    }
  }, [mounted, opacity, translateY, visible]);

  const close = () => setVisible(false);
  const save = () => {
    if (!name.trim()) {
      setError(true);
      return;
    }
    setTasks((current) => [
      ...current,
      {
        id: String(Date.now()),
        name: name.trim(),
        category,
        target: target.trim() || 'Not started',
        repeat,
        time,
      },
    ]);
    setName('');
    setTarget('');
    setCategory('Meditation');
    setRepeat('Daily');
    setTime('09:00 AM');
    setError(false);
    close();
  };

  return (
    <CreateTaskContext.Provider value={{ openTaskCreator: () => setVisible(true), tasks }}>
      {children}
      {mounted ? (
        <Modal transparent visible statusBarTranslucent animationType="none" onRequestClose={close}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 justify-end">
            <Animated.View
              pointerEvents="none"
              className="absolute inset-0 bg-black/45"
              style={{ opacity }}
            />
            <Pressable className="absolute inset-0" onPress={close} />
            <Animated.View
              className="max-h-[88%] rounded-t-[28px] bg-white px-5 pt-2"
              style={{
                paddingBottom: Math.max(insets.bottom, 12) + 8,
                transform: [{ translateY }],
              }}>
              <View className="mb-1 h-1 w-10 self-center rounded-full bg-[#ddd7da]" />
              <View className="h-12 flex-row items-center justify-center">
                <Text className="font-poppins-semibold text-[13px] text-ink">Create new task</Text>
                <Pressable onPress={close} hitSlop={12} className="absolute right-0 p-2">
                  <Ionicons name="close" size={24} color="#393235" />
                </Pressable>
              </View>
              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <Text className="font-poppins-medium text-[11px] text-[#393235]">Task name</Text>
                <View
                  className={`mt-2 h-11 flex-row items-center rounded-full border px-4 ${
                    error ? 'border-[#d96591]' : 'border-[#eee8eb]'
                  }`}>
                  <TextInput
                    value={name}
                    onChangeText={(value) => {
                      setName(value);
                      if (value.trim()) setError(false);
                    }}
                    placeholder="e.g. Read a book"
                    placeholderTextColor="#b7b0b3"
                    className="flex-1 font-poppins text-[11px] text-ink"
                  />
                  <MaterialCommunityIcons
                    name="notebook-edit-outline"
                    size={18}
                    color="#e99ac5"
                  />
                </View>
                {error ? (
                  <Text className="ml-3 mt-1 font-poppins text-[9px] text-[#c85b86]">
                    Please enter a task name
                  </Text>
                ) : null}

                <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">
                  Category
                </Text>
                <View className="mt-2 flex-row justify-between">
                  {CATEGORIES.map(([label, icon, color, background]) => (
                    <Pressable
                      key={label}
                      onPress={() => setCategory(label)}
                      className="w-[16%] items-center">
                      <View
                        className={`h-10 w-10 items-center justify-center rounded-full border ${
                          category === label ? 'border-[#e88fbd]' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: background }}>
                        <MaterialCommunityIcons name={icon} size={19} color={color} />
                      </View>
                      <Text numberOfLines={1} className="mt-1 font-poppins text-[7px] text-[#514a4d]">
                        {label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">
                  Goal / Target
                </Text>
                <TextInput
                  value={target}
                  onChangeText={setTarget}
                  placeholder="e.g. 30 min / 8 glasses"
                  placeholderTextColor="#b7b0b3"
                  className="mt-2 h-11 rounded-full border border-[#eee8eb] px-4 font-poppins text-[11px] text-ink"
                />

                <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">Repeat</Text>
                <View className="mt-2 flex-row gap-2">
                  {['Daily', 'Weekly', 'Monthly', 'Custom'].map((option) => (
                    <Pressable
                      key={option}
                      onPress={() => setRepeat(option)}
                      className={`h-10 flex-1 items-center justify-center rounded-full border ${
                        repeat === option
                          ? 'border-[#f4bfdd] bg-[#f5c5df]'
                          : 'border-[#eee8eb]'
                      }`}>
                      <Text className="font-poppins-medium text-[9px] text-[#393235]">{option}</Text>
                    </Pressable>
                  ))}
                </View>

                <Text className="mt-4 font-poppins-medium text-[11px] text-[#393235]">
                  Reminder
                </Text>
                <Pressable
                  onPress={() => setTime((value) => (value === '09:00 AM' ? '09:30 AM' : '09:00 AM'))}
                  className="mt-2 h-11 flex-row items-center rounded-full border border-[#eee8eb] px-4">
                  <Text className="flex-1 font-poppins-medium text-[11px] text-[#393235]">{time}</Text>
                  <Ionicons name="time-outline" size={19} color="#e99ac5" />
                </Pressable>

                <Pressable
                  onPress={save}
                  className="mb-1 mt-5 h-12 items-center justify-center rounded-full bg-[#f4bfdd]">
                  <Text className="font-poppins-medium text-[11px] text-[#332d30]">Create task</Text>
                </Pressable>
              </ScrollView>
            </Animated.View>
          </KeyboardAvoidingView>
        </Modal>
      ) : null}
    </CreateTaskContext.Provider>
  );
}

export function useCreateTask() {
  const context = useContext(CreateTaskContext);
  if (!context) throw new Error('useCreateTask must be used inside CreateTaskProvider');
  return context;
}

