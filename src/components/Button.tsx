import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'outline' | 'neutral' | 'inverse' | 'plain';

type CommonProps = {
  variant?: Variant;
  size?: 'lg' | 'md';
  icon?: IconName;
  className?: string;
  children: ReactNode;
};

function classes({ variant = 'primary', size = 'lg', className }: CommonProps) {
  return ['btn', `btn--${variant}`, size === 'md' && 'btn--md', className].filter(Boolean).join(' ');
}

/** Full-width action. Renders a router link when `to` is set, a <button> otherwise. */
export function Button(
  props: CommonProps & ({ to: string } | ({ to?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)),
) {
  const iconSize = props.size === 'md' ? 18 : 20;
  const content = (
    <>
      {props.icon && <Icon name={props.icon} size={iconSize} />}
      {props.children}
    </>
  );
  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={classes(props)}>
        {content}
      </Link>
    );
  }
  const { variant: _v, size: _s, icon: _i, className: _c, children: _ch, to: _t, ...rest } = props;
  return (
    <button type="button" {...rest} className={classes(props)}>
      {content}
    </button>
  );
}

/** Rounded pill action used in screen headers ("Log a concern", "Edit times"). */
export function PillAction({
  to,
  icon,
  tone = 'solid',
  children,
  ...rest
}: {
  to?: string;
  icon?: IconName;
  tone?: 'solid' | 'light' | 'soft';
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const className = `pill-action${tone === 'solid' ? '' : ` pill-action--${tone}`}`;
  const content = (
    <>
      {icon && <Icon name={icon} size={tone === 'solid' ? 18 : 16} />}
      {children}
    </>
  );
  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" className={className} {...rest}>
      {content}
    </button>
  );
}

export function TextLink({
  to,
  align = 'center',
  children,
}: {
  to: string;
  align?: 'center' | 'start';
  children: ReactNode;
}) {
  return (
    <Link to={to} className={`text-link text-link--${align}`}>
      {children}
    </Link>
  );
}
