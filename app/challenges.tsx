import { useLocalSearchParams, useRouter } from 'expo-router';

import { QuestionScreen } from '@/components/onboarding/question-screen';

export default function ChallengesScreen() {
  const router = useRouter();
  const { wakeTime, bedTime, motivation } = useLocalSearchParams<{
    wakeTime?: string;
    bedTime?: string;
    motivation?: string;
  }>();

  return (
    <QuestionScreen
      title={'What challenges do you face in\nthe habit-building process?'}
      options={['Lack of motivation', 'Maintaining consistency', 'Time management', 'Setting goals']}
      initialSelection="Maintaining consistency"
      progressFrom={0.85}
      progressTo={0.93}
      onContinue={(challenge) =>
        router.push({
          pathname: '/reminders',
          params: {
            wakeTime: wakeTime ?? '',
            bedTime: bedTime ?? '',
            motivation: motivation ?? '',
            challenge,
          },
        })
      }
    />
  );
}
