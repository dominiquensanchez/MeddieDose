import type { ReactNode } from 'react';
import { TabBar, type Tab } from './TabBar';

type ScreenProps = {
  children: ReactNode;
  /** Highlights a tab in the bottom bar. Omit `tab` and `tabBar` for full-screen flows. */
  tab?: Tab;
  /** Show the tab bar with no tab highlighted. */
  tabBar?: boolean;
  /** Pinned content between the scroll area and the tab bar (a composer, a primary action). */
  dock?: ReactNode;
};

export function Screen({ children, tab, tabBar, dock }: ScreenProps) {
  return (
    <div className="screen">
      <main className="screen__body">{children}</main>
      {dock && <div className="screen__dock">{dock}</div>}
      {(tab || tabBar) && <TabBar active={tab} />}
    </div>
  );
}
