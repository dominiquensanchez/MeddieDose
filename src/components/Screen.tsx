import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** Pinned under the scroll area (a composer or a main action). */
  footer?: ReactNode;
  /** Stretch content to the full height, so a spacer can push actions to the bottom. */
  fill?: boolean;
  /** The tab bar draws its own bottom inset, so tab screens skip it here. */
  inTabs?: boolean;
};

export function Screen({ children, footer, fill, inTabs }: ScreenProps) {
  return (
    <SafeAreaView style={styles.root} edges={inTabs ? ['top'] : ['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.root}
          contentContainerStyle={[styles.content, fill && styles.fill]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Flexible empty space: pushes what follows to the bottom of a `fill` screen. */
export function Spacer() {
  return <View style={{ flex: 1 }} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: {
    paddingHorizontal: space.screenX,
    paddingTop: 12,
    paddingBottom: 28,
    gap: space.stack,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  fill: { flexGrow: 1 },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
});
