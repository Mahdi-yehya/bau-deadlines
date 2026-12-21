import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { border, fonts, minTap, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { AppText } from './AppText';
import { CoursesIcon } from './CoursesIcon';
import { PressableScale } from './PressableScale';
import { DueIcon, SettingsIcon, type TabIconProps } from './TabIcons';
import { useGutter } from '../hooks/useGutter';

/** Route name → icon. Every tab's icon fills Noodle yellow when it's the tab you're on. */
const ICONS: Record<string, ComponentType<TabIconProps>> = {
  index: DueIcon,
  courses: CoursesIcon,
  settings: SettingsIcon,
};

/**
 * noodle's tab bar, as drawn on the brand canvas: a white, ink-outlined bar with three tabs.
 * It sits in the layout (not floating over content), so nothing scrolls underneath it.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const c = useColors();
  const g = useGutter();

  return (
    <View style={[styles.outer, g(space.sm), { paddingBottom: Math.max(insets.bottom, space.sm), backgroundColor: c.background }]}>
      <View role="tablist" style={[styles.bar, { backgroundColor: c.surface, borderColor: c.line }]}>
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { options } = descriptors[route.key];
          const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : (options.title ?? route.name);
          const Icon = ICONS[route.name];

          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              haptic.select();
              navigateToTab(route.key);
            }
          };

          return (
            <PressableScale
              key={route.key}
              role="tab"
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              haptics="none"
              pressedScale={0.92}
              style={styles.tab}
            >
              {Icon && <Icon active={focused} size={28} color={c.textMuted} />}
              <AppText
                numberOfLines={1}
                style={[styles.label, focused ? styles.labelOn : styles.labelOff, { color: focused ? c.text : c.textMuted }]}
              >
                {label}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { paddingHorizontal: space.sm, paddingTop: space.xs },
  bar: {
    flexDirection: 'row',
    borderWidth: border.card,
    borderRadius: radius.card + 8,
    paddingHorizontal: space.xs,
    paddingVertical: 6,
  },
  tab: { flex: 1, minHeight: minTap + 12, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: space.xs },
  label: { fontSize: 13, lineHeight: 16 },
  labelOn: { fontFamily: fonts.bodyBold },
  labelOff: { fontFamily: fonts.bodyMedium },
});
