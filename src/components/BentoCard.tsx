/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode } from 'react';
import { motion } from 'motion/react';

interface BentoCardProps {
  id: string;
  children: ReactNode;
  theme: 'light' | 'dark';
  className?: string; // Additional layout classes
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  headerAction?: ReactNode;
  animateHover?: boolean;
}

export default function BentoCard({
  id,
  children,
  theme,
  className = '',
  title,
  subtitle,
  icon,
  headerAction,
  animateHover = true
}: BentoCardProps) {
  const isLight = theme === 'light';

  // Card background and border setups
  const cardBaseStyle = isLight
    ? 'border-[#E8DDD5] bg-[#FFFDF9] shadow-[0_4px_25px_rgba(80,60,40,0.06)] backdrop-blur-md'
    : 'border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl';

  const innerReflectStyle = isLight
    ? 'bg-gradient-to-tr from-[#FFFDF9]/40 via-transparent to-[#F7E7EA]/20'
    : 'bg-gradient-to-tr from-white/[0.01] via-transparent to-white/[0.04]';

  // Header setups
  const headerBorderStyle = isLight ? 'border-[#E8DDD5]' : 'border-white/5';
  
  const iconWrapperStyle = isLight
    ? 'text-[#B36A42] bg-[#FAF8F5] border-[#E8DDD5] shadow-sm'
    : 'text-cyan-400 bg-white/5 border-white/5 shadow-inner';

  const titleStyle = isLight
    ? 'text-sm font-bold tracking-wide text-[#5B4636] font-display-serif'
    : 'text-sm font-bold tracking-wider text-slate-100 uppercase font-display-sans';

  const subtitleStyle = isLight
    ? 'text-[10px] sm:text-xs text-[#8A7261] font-mono tracking-tight mt-0.5'
    : 'text-[10px] sm:text-xs text-slate-400 font-mono mt-0.5';

  const contentTextStyle = isLight ? 'text-[#5B4636]' : 'text-slate-100';

  return (
    <motion.div
      id={id}
      whileHover={animateHover ? { y: -2, scale: 1.002 } : undefined}
      transition={{ type: 'spring', stiffness: 220, damping: 25 }}
      className={`relative overflow-hidden rounded-2xl border p-6 flex flex-col justify-between transition-all duration-700 ease-in-out ${cardBaseStyle} ${className}`}
    >
      {/* Decorative reflection glaze */}
      <div className={`absolute inset-0 pointer-events-none ${innerReflectStyle}`} />
      
      {/* Dynamic Header */}
      {(title || subtitle || icon || headerAction) && (
        <div 
          className={`flex items-center justify-between gap-4 border-b pb-3 mb-5 shrink-0 ${headerBorderStyle}`}
          id={`${id}-header`}
        >
          <div className="flex items-center gap-3">
            {icon && (
              <div className={`flex items-center justify-center p-2 rounded-xl border ${iconWrapperStyle}`}>
                {icon}
              </div>
            )}
            <div>
              {title && (
                <h3 className={titleStyle}>
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className={subtitleStyle}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {headerAction && (
            <div className="flex items-center">
              {headerAction}
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col justify-between relative z-10 ${contentTextStyle}`} id={`${id}-content`}>
        {children}
      </div>
    </motion.div>
  );
}
