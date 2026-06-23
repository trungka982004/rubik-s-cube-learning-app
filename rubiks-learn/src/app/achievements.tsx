import { SafeAreaView } from 'react-native-safe-area-context';
import AchievementsScreen from '@/screens/AchievementsScreen';

export default function AchievementsRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <AchievementsScreen />
    </SafeAreaView>
  );
}
