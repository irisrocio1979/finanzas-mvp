import type { InputHTMLAttributes } from 'react';
import { Label } from './Label';

/**
 * Props for the atomic Input form control.
 */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const checkboxClasses =
  'h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800';

/**
 * Atomic input control wrapping `.field` styling rules and checkbox normalization.
 */
export function Input({
  label,
  type = 'text',
  className = '',
  ...props
}: InputProps) {
  const isCheckbox = type === 'checkbox';
  const baseClass = isCheckbox ? checkboxClasses : 'field';
  const classes = [baseClass, className].filter(Boolean).join(' ');

  const control = <input type={type} className={classes} {...props} />;

  if (!label) {
    return control;
  }

  return (
    <Label variant={isCheckbox ? 'inline' : 'default'}>
      {isCheckbox ? (
        <>
          {control}
          {label}
        </>
      ) : (
        <>
          {label}
          {control}
        </>
      )}
    </Label>
  );
}
