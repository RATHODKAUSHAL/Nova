import { useLocalSearchParams, useRouter } from 'expo-router';

import { QuestionScreen } from '@/components/onboarding/question-screen';

export default function RemindersScreen() {
  const router = useRouter();
  const { wakeTime, bedTime, motivation, challenge } = useLocalSearchParams<{
    wakeTime?: string;
    bedTime?: string;
    motivation?: string;
    challenge?: string;
  }>();

  return (
    <QuestionScreen
      title={'What kind of reminders do you\nprefer when building habits?'}
      options={['Notifications', 'Email', 'Calendar events', 'None']}
      initialSelection="Notifications"
      progressFrom={0.93}
      progressTo={1}
      onContinue={(reminder) =>
        router.replace({
          pathname: '/home',
          params: {
            wakeTime: wakeTime ?? '',
            bedTime: bedTime ?? '',
            motivation: motivation ?? '',
            challenge: challenge ?? '',
            reminder,
          },
        })
      }
    />
  );
}
