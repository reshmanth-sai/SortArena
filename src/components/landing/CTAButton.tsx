/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode } from 'react';
import { LandingTokens } from './landingTheme';

interface CTAButtonProps {
  tokens: LandingTokens;
  variant?: 'primary' | 'ghost';
  /** sm = inline row action (roster table). md = nav / card actions. lg = hero / final CTA. */
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  className?: string;
  onClick?: () => void;
  'aria-label'?: string;
  children: ReactNode;
}

const SIZE_STYLES = {
  sm: 'px-3 py-2 text-[11px] rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-xs rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-sm rounded-xl gap-2',
};

/**
 * The one button primitive for the landing page. Eight call sites used to
 * hand-roll this className; a single padding/radius/size tier now applies
 * everywhere instead of drifting per section.
 */
export default function CTAButton({
  tokens,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'right',
  fullWidth = false,
  className = '',
  onClick,
  children,
  ...rest
}: CTAButtonProps) {
  const variantStyle = variant === 'primary' ? tokens.ctaPrimary : tokens.ctaGhost;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center border font-bold cursor-pointer active:scale-95 transition-all ${
        SIZE_STYLES[size]
      } ${variantStyle} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon && iconPosition === 'left' && icon}
      {children}
      {icon && iconPosition === 'right' && icon}
    </button>
  );
}
