import { SafeAreaView } from 'react-native-safe-area-context';
import ProfileScreen from '@/screens/ProfileScreen';

export default function ProfileRoute() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ProfileScreen />
    </SafeAreaView>
  );
}
