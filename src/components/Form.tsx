import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

type LabelSize = 'md' | 'sm';

function labelClass(size: LabelSize) {
  return size === 'sm' ? 'field__label field__label--sm' : 'field__label';
}

export function TextField({
  label,
  labelSize = 'md',
  ...input
}: { label: string; labelSize?: LabelSize } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span className={labelClass(labelSize)}>{label}</span>
      <input className="input" type="text" {...input} />
    </label>
  );
}

export function TextArea({
  label,
  labelSize = 'md',
  ...textarea
}: { label: string; labelSize?: LabelSize } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="field">
      <span className={labelClass(labelSize)}>{label}</span>
      <textarea className="textarea" {...textarea} />
    </label>
  );
}

/** A checkbox with a title and supporting line, on a white or soft-blue panel. */
export function CheckRow({
  title,
  description,
  checked,
  onChange,
  defaultChecked,
  tone = 'surface',
  titleSize = 'md',
}: {
  title: ReactNode;
  description?: ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  defaultChecked?: boolean;
  tone?: 'surface' | 'soft';
  titleSize?: LabelSize;
}) {
  return (
    <label className={tone === 'soft' ? 'check-row check-row--soft' : 'check-row'}>
      <input
        type="checkbox"
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
      />
      <span className="stack">
        <span className={titleSize === 'sm' ? 'check-row__title check-row__title--sm' : 'check-row__title'}>
          {title}
        </span>
        {description && <span className="check-row__desc">{description}</span>}
      </span>
    </label>
  );
}
