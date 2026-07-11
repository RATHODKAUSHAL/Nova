import { useRouter } from 'expo-router';

import { TimeSetupScreen } from '@/components/onboarding/time-setup-screen';

export default function WakeTimeScreen() {
  const router = useRouter();

  return (
    <TimeSetupScreen
      title={'What time do you usually wake\nup in the morning?'}
      initialHour={7}
      initialMinute={0}
      initialPeriod="am"
      progressFrom={0}
      progressTo={0.45}
      onContinue={(wakeTime) =>
        router.push({
          pathname: '/bed-time',
          params: { wakeTime },
        })
      }
    />
  );
}
