import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '../../components/TabBar';
import { strings } from '../../data/en/strings';
import { useColors } from '../../theme';

/** Due · Courses · Settings, as drawn on the brand canvas. */
export default function TabsLayout() {
  const c = useColors();
  const t = strings.tabs;
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.background } }}
    >
      <Tabs.Screen name="index" options={{ title: t.due }} />
      <Tabs.Screen name="courses" options={{ title: t.courses }} />
      <Tabs.Screen name="settings" options={{ title: t.settings }} />
    </Tabs>
  );
}
