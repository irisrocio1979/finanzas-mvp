import type { ReactNode, SelectHTMLAttributes } from 'react';
import { Label } from './Label';

/**
 * Props for the atomic Select dropdown control.
 */
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
  label?: string;
}

/**
 * Atomic select control encapsulating `.field` styling and optional Label composition.
 */
export function Select({
  children,
  label,
  className = '',
  ...props
}: SelectProps) {
  const classes = ['field', className].filter(Boolean).join(' ');

  const control = (
    <select className={classes} {...props}>
      {children}
    </select>
  );

  if (!label) {
    return control;
  }

  return (
    <Label>
      {label}
      {control}
    </Label>
  );
}
