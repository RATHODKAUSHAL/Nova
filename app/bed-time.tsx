import { useLocalSearchParams, useRouter } from 'expo-router';

import { TimeSetupScreen } from '@/components/onboarding/time-setup-screen';

export default function BedTimeScreen() {
  const router = useRouter();
  const { wakeTime } = useLocalSearchParams<{ wakeTime?: string }>();

  return (
    <TimeSetupScreen
      title={'What time do you usually go to\nbed at night?'}
      initialHour={11}
      initialMinute={30}
      initialPeriod="pm"
      progressFrom={0.45}
      progressTo={0.78}
      onContinue={(bedTime) =>
        router.push({
          pathname: '/motivation',
          params: { wakeTime: wakeTime ?? '', bedTime },
        })
      }
    />
  );
}
