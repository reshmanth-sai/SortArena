/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface CodePanelProps {
  code: string[];
  activeLine: number;
  theme: 'dark' | 'light';
}

export default function CodePanel({ code, activeLine, theme }: CodePanelProps) {
  const isLight = theme === 'light';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll the active line into center view smoothly
  useEffect(() => {
    if (containerRef.current && activeLineRef.current) {
      const container = containerRef.current;
      const activeEl = activeLineRef.current;
      container.scrollTo({
        top: activeEl.offsetTop - container.clientHeight / 2 + activeEl.clientHeight / 2,
        behavior: 'smooth'
      });
    }
  }, [activeLine]);

  // Style mapping for standard lines vs highlighted lines
  const textIdleClass = isLight
    ? 'text-[#8A7261]/60 hover:text-[#5B4636]/80'
    : 'text-slate-500/70 hover:text-slate-300';

  const codeblockContainerClass = isLight
    ? 'bg-[#FAF8F5] border-[#E8DDD5]'
    : 'bg-black/30 border-white/5';

  return (
    <div 
      ref={containerRef}
      className={`rounded-xl max-h-[400px] overflow-y-auto relative border p-3 flex flex-col gap-1 font-mono text-[10px] sm:text-xs leading-relaxed transition-all duration-500 ${codeblockContainerClass}`}
      id="codeblock-container"
    >
      {code.map((line, index) => {
        const isActive = index === activeLine;
        
        let activeLineClass = '';
        if (isActive) {
          activeLineClass = isLight
            ? 'bg-[#E8DDD5]/50 border-l-2 border-[#7A9277] text-black font-semibold shadow-inner'
            : 'bg-white/10 border-l-2 border-[#7A9277] text-white';
        } else {
          activeLineClass = textIdleClass;
        }

        return (
          <div
            key={index}
            ref={isActive ? activeLineRef : null}
            id={`pseudocode-line-${index}`}
            className={`flex items-start gap-2.5 py-1 px-2.5 rounded-md transition-all duration-300 ${activeLineClass}`}
          >
            <span className="text-[9px] w-4 opacity-40 select-none text-right font-mono self-center">
              {index + 1}
            </span>
            <pre className="font-mono whitespace-pre flex-1 select-none">
              {line}
            </pre>
          </div>
        );
      })}
    </div>
  );
}
