import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#111827' }}>
      <Tabs.Screen name="index" options={{ title: 'Chat' }} />
      <Tabs.Screen name="history" options={{ title: 'Riwayat', headerShown: false }} />
      <Tabs.Screen name="settings" options={{ title: 'Pengaturan', headerShown: false }} />
    </Tabs>
  );
}
