import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { TrackerBottomNavigation } from '@/components/tracking/tracking-ui';

type MaterialIcon = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const SECTIONS: {
  title: string;
  items: { label: string; icon: MaterialIcon; color: string; background: string }[];
}[] = [
  {
    title: 'Account',
    items: [
      { label: 'Personal Info', icon: 'account-outline', color: '#9d4d7d', background: '#f6c9e2' },
      { label: 'Notifications', icon: 'bell-outline', color: '#586583', background: '#dce2f2' },
      { label: 'Privacy & Security', icon: 'key-outline', color: '#607a33', background: '#dceab9' },
    ],
  },
  {
    title: 'Customization',
    items: [
      { label: 'Display & Appearance', icon: 'monitor', color: '#775b00', background: '#f8d95d' },
      { label: 'Accessibility', icon: 'human', color: '#514376', background: '#e4dcf4' },
      { label: 'Language', icon: 'web', color: '#7c3766', background: '#efc5df' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'App Permissions', icon: 'key-variant', color: '#526284', background: '#dce4f3' },
      { label: 'Support & FAQ', icon: 'headset', color: '#587832', background: '#dfecbd' },
      { label: 'Give us feedback', icon: 'pencil-outline', color: '#8b6c00', background: '#f9dd65' },
    ],
  },
];

function MenuRow({
  item,
}: {
  item: (typeof SECTIONS)[number]['items'][number];
}) {
  return (
    <Pressable className="h-12 flex-row items-center active:opacity-60">
      <View
        className="h-8 w-8 items-center justify-center rounded-full"
        style={{ backgroundColor: item.background }}>
        <MaterialCommunityIcons name={item.icon} size={18} color={item.color} />
      </View>
      <Text className="ml-3 flex-1 font-poppins-medium text-[11px] text-[#292427]">
        {item.label}
      </Text>
      <Ionicons name="chevron-forward" size={18} color="#393335" />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={['top', 'left', 'right']}>
      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 86 + insets.bottom }}>
        <View className="mb-4 mt-4 flex-row items-center">
          <View className="h-[82px] w-[82px] items-center justify-center rounded-full bg-[#f5d5e7]">
            <Text className="text-[46px]">👩🏼</Text>
            <View className="absolute -right-1 top-0 h-7 w-7 items-center justify-center rounded-full bg-cream">
              <MaterialCommunityIcons name="pencil-outline" size={18} color="#3b3437" />
            </View>
          </View>
          <Text className="ml-4 font-poppins-medium text-[25px] leading-[30px] text-[#171317]">
            Nova{'\n'}Anderson
          </Text>
        </View>

        {SECTIONS.map((section) => (
          <View key={section.title} className="mb-4">
            <Text className="font-poppins-medium text-[14px] text-[#2e292c]">{section.title}</Text>
            <View className="mt-1">
              {section.items.map((item) => (
                <MenuRow key={item.label} item={item} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <TrackerBottomNavigation bottomInset={insets.bottom} active="profile" />
    </SafeAreaView>
  );
}

