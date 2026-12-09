import type { LabelHTMLAttributes, ReactNode } from 'react';

export type LabelVariant = 'default' | 'inline';

/**
 * Props for the atomic Label component.
 */
export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: ReactNode;
  variant?: LabelVariant;
}

const variantClasses: Record<LabelVariant, string> = {
  default: 'label',
  inline: 'flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300'
};

/**
 * Atomic typography primitive mapping to `.label` and inline control label tokens.
 */
export function Label({
  children,
  variant = 'default',
  className = '',
  ...props
}: LabelProps) {
  const classes = [variantClasses[variant], className].filter(Boolean).join(' ');

  return (
    <label className={classes} {...props}>
      {children}
    </label>
  );
}
