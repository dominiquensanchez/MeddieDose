import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { colors, fonts } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

const tabIcons: Record<string, IconName> = {
  index: 'calendar',
  meds: 'pill',
  meddie: 'sparkle',
  'my-list': 'clipboard',
  circles: 'people',
};

/** The five-tab bar from the design: icon in a pill when selected, label underneath. */
export function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 18) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const label = descriptors[route.key].options.title ?? route.name;
        const color = focused ? colors.primary : colors.muted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            style={styles.item}
          >
            <View style={[styles.iconPill, focused && { backgroundColor: colors.primarySoft }]}>
              <Icon name={tabIcons[route.name] ?? 'calendar'} color={color} />
            </View>
            <Text style={[styles.label, { color, fontFamily: focused ? fonts.bold : fonts.medium }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: 6,
    paddingHorizontal: 6,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  iconPill: { width: 56, height: 30, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11 },
});
