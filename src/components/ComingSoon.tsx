import { View } from 'react-native';

import { BrandBar, Card, IconTile, PageHeader } from './Layout';
import type { IconName } from './Icon';
import { Screen } from './Screen';
import { Text } from './Text';

/** Placeholder for tabs we haven't rebuilt yet. Replaced page by page. */
export function ComingSoon({ title, subtitle, icon, next }: { title: string; subtitle: string; icon: IconName; next: string }) {
  return (
    <Screen inTabs>
      <BrandBar />
      <PageHeader title={title} subtitle={subtitle} />
      <Card row style={{ gap: 14, alignItems: 'flex-start' }}>
        <IconTile icon={icon} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="bodyStrong">Coming soon</Text>
          <Text variant="meta" style={{ fontSize: 13.5, lineHeight: 19 }}>
            {next}
          </Text>
        </View>
      </Card>
    </Screen>
  );
}
