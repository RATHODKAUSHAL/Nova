import { useLocalSearchParams, useRouter } from 'expo-router';

import { QuestionScreen } from '@/components/onboarding/question-screen';

export default function MotivationScreen() {
  const router = useRouter();
  const { wakeTime, bedTime } = useLocalSearchParams<{
    wakeTime?: string;
    bedTime?: string;
  }>();

  return (
    <QuestionScreen
      title={'What motivates you the most in\nhabit tracking?'}
      options={[
        'Points and rewards',
        'Visualizations and charts',
        'Competing with friends',
        'Daily reminders',
      ]}
      initialSelection="Competing with friends"
      progressFrom={0.78}
      progressTo={0.85}
      onContinue={(motivation) =>
        router.push({
          pathname: '/challenges',
          params: {
            wakeTime: wakeTime ?? '',
            bedTime: bedTime ?? '',
            motivation,
          },
        })
      }
    />
  );
}
