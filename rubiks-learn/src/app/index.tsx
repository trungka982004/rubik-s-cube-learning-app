import { SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from '@/screens/HomeScreen';

export default function Index() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <HomeScreen />
    </SafeAreaView>
  );
}
