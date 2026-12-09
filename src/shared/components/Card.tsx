import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'default' | 'subtle';
export type CardElement = 'section' | 'div' | 'article';

/**
 * Props for the atomic Card layout container.
 */
export interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  variant?: CardVariant;
  as?: CardElement;
}

const variantClasses: Record<CardVariant, string> = {
  default: 'panel',
  subtle:
    'rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
};

/**
 * Atomic surface container encapsulating global `.panel` and dark-mode layout contracts.
 */
export function Card({
  children,
  variant = 'default',
  as: Component = 'section',
  className = '',
  ...props
}: CardProps) {
  const classes = [variantClasses[variant], className].filter(Boolean).join(' ');

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}
