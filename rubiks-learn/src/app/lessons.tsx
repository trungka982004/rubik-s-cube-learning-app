import { SafeAreaView } from 'react-native-safe-area-context';
import LessonsScreen from '@/screens/LessonsScreen';

export default function LessonsRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <LessonsScreen />
    </SafeAreaView>
  );
}
