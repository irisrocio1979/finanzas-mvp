import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * Visual style variants supported by the atomic Button primitive.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'tab' | 'ghost';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  active?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  tab: 'tab',
  ghost:
    'inline-flex items-center justify-center rounded-lg p-1.5 text-sm font-medium transition hover:bg-slate-100 dark:hover:bg-slate-800'
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-2.5 py-1.5 text-xs',
  md: ''
};

/**
 * Atomic interactive button encapsulating semantic variants and active tab states.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  active = false,
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  const classes = [
    variantClasses[variant],
    variant === 'tab' && active ? 'tab-active' : '',
    sizeClasses[size],
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}