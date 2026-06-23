import { SafeAreaView } from 'react-native-safe-area-context';
import PracticeScreen from '@/screens/PracticeScreen';

export default function PracticeRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <PracticeScreen />
    </SafeAreaView>
  );
}
