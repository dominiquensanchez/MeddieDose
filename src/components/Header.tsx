import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';

/** "MeddieDose" wordmark row with an optional action on the right. */
export function BrandBar({ action }: { action?: ReactNode }) {
  return (
    <div className="brandbar">
      <span className="brandbar__name">MeddieDose</span>
      {action}
    </div>
  );
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="back-link">
      <Icon name="back" size={18} />
      {children}
    </Link>
  );
}

type PageHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  size?: 'md' | 'xl';
};

export function PageHeader({ title, subtitle, size = 'md' }: PageHeaderProps) {
  return (
    <div className="page-head">
      <h1 className={size === 'xl' ? 'page-title page-title--xl' : 'page-title'}>{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </div>
  );
}

export function SectionHeader({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      {action}
    </div>
  );
}
