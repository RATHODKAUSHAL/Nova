import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import '../global.css';
import { CreateTaskProvider } from '@/components/tasks/create-task-provider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <CreateTaskProvider>
        <Stack screenOptions={{ contentStyle: { backgroundColor: '#fffdf8' } }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="wake-time" options={{ headerShown: false }} />
          <Stack.Screen name="bed-time" options={{ headerShown: false }} />
          <Stack.Screen name="motivation" options={{ headerShown: false }} />
          <Stack.Screen name="challenges" options={{ headerShown: false }} />
          <Stack.Screen name="reminders" options={{ headerShown: false }} />
          <Stack.Screen name="home" options={{ headerShown: false }} />
          <Stack.Screen name="water-tracking" options={{ headerShown: false }} />
          <Stack.Screen name="pomodoro" options={{ headerShown: false }} />
          <Stack.Screen name="sleep-tracking" options={{ headerShown: false }} />
          <Stack.Screen name="statistics" options={{ headerShown: false }} />
          <Stack.Screen name="real-challenges" options={{ headerShown: false }} />
          <Stack.Screen name="profile" options={{ headerShown: false }} />
        </Stack>
      </CreateTaskProvider>
      <StatusBar style="dark" backgroundColor="#fffdf8" />
    </ThemeProvider>
  );
}
