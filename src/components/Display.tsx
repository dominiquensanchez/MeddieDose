import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './Icon';

export function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}

export function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="tag-list">
      {tags.map((t) => (
        <Tag key={t}>{t}</Tag>
      ))}
    </div>
  );
}

/** Green status pill, e.g. "✓ 7:12 AM" or "✓ Resolved". */
export function StatusTag({ children, check = true }: { children: ReactNode; check?: boolean }) {
  return (
    <span className="tag tag--success">
      {check && <Icon name="check" size={14} />}
      {children}
    </span>
  );
}

/** Small square label: NOW, NEW. */
export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>;
}

export function IconTile({
  icon,
  round,
  className,
}: {
  icon: IconName;
  round?: boolean;
  className?: string;
}) {
  return (
    <span className={['icon-tile', round && 'icon-tile--round', className].filter(Boolean).join(' ')}>
      <Icon name={icon} />
    </span>
  );
}

/** Example pill image: a two-tone capsule or a tablet. */
export function PillSwatch({
  colors,
  shape = 'capsule',
  size = 'md',
}: {
  colors: [string, string];
  shape?: 'capsule' | 'tablet';
  size?: 'md' | 'lg';
}) {
  const style = {
    background: `linear-gradient(90deg, ${colors[0]} 50%, ${colors[1]} 50%)`,
    borderRadius: shape === 'capsule' ? 999 : '40%',
    ...(size === 'lg' ? { width: 70, height: 30 } : {}),
  };
  return <span aria-hidden="true" className="pill-swatch__pill" style={style} />;
}

/** Tappable card row with a title, a subtitle and a chevron. */
export function NavCard({
  to,
  icon,
  title,
  subtitle,
  tone = 'surface',
}: {
  to: string;
  icon?: IconName;
  title: ReactNode;
  subtitle: ReactNode;
  tone?: 'surface' | 'soft';
}) {
  return (
    <Link
      to={to}
      className={`card card--row${tone === 'soft' ? ' card--soft row--between' : ''}`}
    >
      {icon && <IconTile icon={icon} />}
      <span className="stack grow" style={{ gap: tone === 'soft' ? 4 : 2 }}>
        <span className="strong">{title}</span>
        <span className="meta" style={{ fontSize: 13 }}>
          {subtitle}
        </span>
      </span>
      <span style={{ color: 'var(--color-primary)', display: 'flex' }}>
        <Icon name="chevron" />
      </span>
    </Link>
  );
}

/** A row in a list card, separated by a hairline. */
export function ListRow({
  to,
  children,
  tight,
}: {
  to?: string;
  children: ReactNode;
  tight?: boolean;
}) {
  const className = tight ? 'list-row list-row--tight' : 'list-row';
  return to ? (
    <Link to={to} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

export function Chevron() {
  return (
    <span style={{ color: 'var(--color-primary)', display: 'flex' }}>
      <Icon name="chevron" />
    </span>
  );
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return <p className="fineprint">{children}</p>;
}
