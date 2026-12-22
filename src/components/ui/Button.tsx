import React from 'react';

type ButtonVariant = 'primary' | 'burgundy' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  pill?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#9A3F23] text-white hover:bg-[#7D3018] active:bg-[#642411] border border-transparent shadow-sm',
  burgundy:
    'bg-[#5E1D16] text-white hover:bg-[#4A1610] active:bg-[#3A100B] border border-transparent shadow-sm',
  secondary:
    'bg-[#FFFDF9] text-[#2B1810] hover:bg-[#F4EBDD] border border-[#E6D8C8]',
  ghost:
    'bg-transparent text-[#6E564B] hover:text-[#2B1810] hover:bg-[#F4EBDD]/70 border border-transparent',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-transparent shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  pill = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3F23] focus-visible:ring-offset-2 ${
        pill ? 'rounded-full' : 'rounded-xl'
      } ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
}
