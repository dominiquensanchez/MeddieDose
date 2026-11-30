import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

export type IconName =
  | 'back'
  | 'chevron'
  | 'plus'
  | 'check'
  | 'search'
  | 'camera'
  | 'speaker'
  | 'calendar'
  | 'pill'
  | 'sparkle'
  | 'clipboard'
  | 'people'
  | 'mic'
  | 'lock'
  | 'shield'
  | 'pencil'
  | 'bell'
  | 'send'
  | 'trash'
  | 'mail'
  | 'eye'
  | 'eyeOff';

function Shape({ name }: { name: IconName }) {
  switch (name) {
    case 'back':
      return <Path d="M15 5l-7 7 7 7" />;
    case 'chevron':
      return <Path d="M9 5l7 7-7 7" />;
    case 'plus':
      return <Path d="M12 5v14M5 12h14" />;
    case 'check':
      return <Path d="M5 12.5l4.5 4.5L19 7.5" />;
    case 'search':
      return (
        <>
          <Circle cx="11" cy="11" r="6.5" />
          <Path d="M16 16l4.5 4.5" />
        </>
      );
    case 'camera':
      return (
        <>
          <Path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z" />
          <Circle cx="12" cy="13.2" r="3.4" />
        </>
      );
    case 'speaker':
      return (
        <>
          <Path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
          <Path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11" />
        </>
      );
    case 'calendar':
      return (
        <>
          <Rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <Path d="M8 3v4M16 3v4M3.5 10h17" />
        </>
      );
    case 'pill':
      return (
        <>
          <Rect x="2.8" y="8.2" width="18.4" height="7.6" rx="3.8" transform="rotate(-35 12 12)" />
          <Path d="M9.3 8.1l5.4 7.8" />
        </>
      );
    case 'sparkle':
      return (
        <>
          <Path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
          <Path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
        </>
      );
    case 'clipboard':
      return (
        <>
          <Rect x="5" y="4" width="14" height="17" rx="2.5" />
          <Path d="M9 3h6v3H9zM8.5 11h7M8.5 15h5" />
        </>
      );
    case 'people':
      return (
        <>
          <Circle cx="9" cy="8.5" r="3.2" />
          <Path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
          <Circle cx="17" cy="9.5" r="2.4" />
          <Path d="M16 14.6c2.3.1 4 1.6 4.5 4.4" />
        </>
      );
    case 'mic':
      return (
        <>
          <Rect x="9" y="3.5" width="6" height="11" rx="3" />
          <Path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" />
        </>
      );
    case 'lock':
      return (
        <>
          <Rect x="5" y="10.5" width="14" height="10" rx="2" />
          <Path d="M8 10.5V7.5a4 4 0 018 0v3" />
        </>
      );
    case 'shield':
      return (
        <>
          <Path d="M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z" />
          <Path d="M8.5 12l2.5 2.5 4.5-5" />
        </>
      );
    case 'pencil':
      return <Path d="M4 20h4L19 9l-4-4L4 16z" />;
    case 'bell':
      return (
        <>
          <Path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z" />
          <Path d="M10 20.5a2 2 0 004 0" />
        </>
      );
    case 'send':
      return <Path d="M4 12l16-8-6 16-2.5-6.5z" />;
    case 'trash':
      return <Path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />;
    case 'mail':
      return (
        <>
          <Rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <Path d="M4 7l8 6 8-6" />
        </>
      );
    case 'eye':
      return (
        <>
          <Path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
          <Circle cx="12" cy="12" r="2.8" />
        </>
      );
    case 'eyeOff':
      return (
        <>
          <Path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
          <Path d="M4 4l16 16" />
        </>
      );
  }
}

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

/** Stroke icons drawn for MeddieDose (24×24 grid). Decorative: hidden from screen readers. */
export function Icon({ name, size = 22, color = colors.primary, strokeWidth }: IconProps) {
  const heavy = name === 'check' || name === 'plus';
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth ?? (heavy ? 2.2 : 1.8)}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Shape name={name} />
    </Svg>
  );
}
