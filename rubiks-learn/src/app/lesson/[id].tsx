import { SafeAreaView } from 'react-native-safe-area-context';
import LessonDetailScreen from '@/screens/LessonDetailScreen';

export default function LessonDetailRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <LessonDetailScreen />
    </SafeAreaView>
  );
}
