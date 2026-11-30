import type { ReactNode } from 'react';

type ChipSize = 'md' | 'sm' | 'xs';

type ChipProps = {
  selected: boolean;
  onClick: () => void;
  size?: ChipSize;
  children: ReactNode;
};

/** A toggle pill. Selected state is exposed with aria-pressed. */
export function Chip({ selected, onClick, size = 'md', children }: ChipProps) {
  return (
    <button
      type="button"
      className={size === 'md' ? 'chip' : `chip chip--${size}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

type GroupBase = {
  options: readonly string[];
  size?: ChipSize;
  label?: string;
};

export function SingleChoice({
  options,
  value,
  onChange,
  size,
  label,
}: GroupBase & { value: string | null; onChange: (v: string) => void }) {
  return (
    <div className="chip-group" role="group" aria-label={label}>
      {options.map((o) => (
        <Chip key={o} size={size} selected={value === o} onClick={() => onChange(o)}>
          {o}
        </Chip>
      ))}
    </div>
  );
}

export function MultiChoice({
  options,
  value,
  onChange,
  size,
  label,
}: GroupBase & { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="chip-group" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <Chip
            key={o}
            size={size}
            selected={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
          >
            {o}
          </Chip>
        );
      })}
    </div>
  );
}

/** A labelled question with a chip answer: "How often?" + chips. */
export function ChoiceField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="stack stack--10">
      <div className="stack">
        <span className="field__label">{label}</span>
        {hint && <span className="field__hint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function Segmented({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly string[];
  value: string | undefined;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          className="segmented__item"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
