import { Link } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { routes } from '../routes';

export type Tab = 'today' | 'meds' | 'meddie' | 'list' | 'circles';

const tabs: { id: Tab; label: string; icon: IconName; to: string }[] = [
  { id: 'today', label: 'Today', icon: 'calendar', to: routes.today },
  { id: 'meds', label: 'MyMeds', icon: 'pill', to: routes.meds },
  { id: 'meddie', label: 'MeddieAI', icon: 'sparkle', to: routes.meddie },
  { id: 'list', label: 'My List', icon: 'clipboard', to: routes.myList },
  { id: 'circles', label: 'Circles', icon: 'people', to: routes.circles },
];

export function TabBar({ active }: { active?: Tab }) {
  return (
    <nav aria-label="Main" className="tabbar">
      {tabs.map((t) => (
        <Link
          key={t.id}
          to={t.to}
          className="tabbar__item"
          aria-current={t.id === active ? 'page' : undefined}
        >
          <span className="tabbar__icon">
            <Icon name={t.icon} />
          </span>
          <span className="tabbar__label">{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}
