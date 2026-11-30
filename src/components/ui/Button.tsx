import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'silver' | 'ghost' | 'metallic';
type ButtonSize = 'sm' | 'md' | 'lg';

interface SharedStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#C6F432] text-[#05070B] font-semibold hover:bg-[#D4FA58] active:scale-[0.98] border border-[#C6F432] shadow-[0_10px_30px_-12px_rgba(198,244,50,0.55)]',
  silver:
    'bg-[#0F1522]/85 text-[#E6EBF2] font-medium border silver-hairline-strong hover:border-[#C4CCD8]/55 hover:bg-[#151D2E] backdrop-blur-md active:scale-[0.98]',
  metallic:
    'glass-metallic text-[#F1F5F9] font-medium hover:border-[#C6F432]/60 hover:text-[#C6F432] active:scale-[0.98]',
  ghost:
    'bg-transparent text-[#C4CCD8] font-medium border border-transparent hover:text-[#F1F5F9] hover:bg-[#0F1522]/70',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-xs rounded-xl',
  md: 'min-h-[44px] px-5 py-2.5 text-sm rounded-xl',
  lg: 'min-h-[48px] px-7 py-3 text-sm sm:text-base rounded-xl',
};

export function getButtonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className = ''
) {
  return `inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;
}

interface ActionButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    SharedStyleProps {}

export function ActionButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...rest
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClasses(variant, size, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

interface ActionLinkProps extends SharedStyleProps {
  to: string;
}

export function ActionLink({
  to,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
}: ActionLinkProps) {
  return (
    <Link to={to} className={getButtonClasses(variant, size, className)}>
      {children}
    </Link>
  );
}
