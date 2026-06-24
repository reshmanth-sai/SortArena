/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { Layers, Server } from 'lucide-react';
import BentoCard from './BentoCard';

interface CallStackPanelProps {
  callStack?: string[];
  theme: 'light' | 'dark';
}

export default function CallStackPanel({ callStack = [], theme }: CallStackPanelProps) {
  const isLight = theme === 'light';
  
  // Calculate depth
  const depth = callStack.length;
  
  // LIFO: last in (highest index) is on top of visual stack
  // We reverse the array to render the last element first
  const reversedStack = [...callStack].reverse();

  return (
    <BentoCard
      id="call-stack-panel"
      theme={theme}
      title="Call Stack"
      subtitle="Visualizing Recursive Call Stack & Auxiliary Space"
      icon={<Layers size={16} />}
      headerAction={
        <div className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
          isLight 
            ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636]' 
            : 'bg-cyan-950/40 border-cyan-500/20 text-cyan-300'
        }`}>
          Depth: {depth}
        </div>
      }
    >
      <div className="flex flex-col gap-3 h-full justify-between" id="stack-layout-container">
        {depth <= 1 ? (
          <div 
            className={`flex flex-col items-center justify-center py-8 px-4 text-center rounded-xl border border-dashed min-h-[140px] ${
              isLight 
                ? 'border-[#E8DDD5] text-[#8A7261]' 
                : 'border-white/5 text-slate-400'
            }`}
            id="idle-stack-placeholder"
          >
            <Server size={24} className={`opacity-40 mb-2 ${isLight ? 'text-[#B36A42]' : 'text-cyan-400'}`} />
            <p className="text-xs font-semibold tracking-wide">Idle / O(1) Space</p>
            <p className="text-[10px] opacity-75 mt-1 max-w-[200px]">
              No active recursive call context detected in stack memory.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2" id="stack-frames-list">
            <div className="flex justify-between items-center text-[10px] opacity-75 px-1 font-mono mb-1">
              <span className="uppercase">Stack Memory (LIFO)</span>
              <span>Recursion Depth: {depth}</span>
            </div>
            
            <div
              className={`flex flex-col gap-2 rounded-xl p-3 border ${
                isLight ? 'bg-[#FAF8F5]/80 border-[#E8DDD5]' : 'bg-black/25 border-white/5'
              }`}
              id="memory-beaker"
            >
              <AnimatePresence mode="popLayout">
                {reversedStack.map((frame, index) => {
                  const isTopFrame = index === 0;
                  return (
                    <motion.div
                      key={`${frame}-${depth - index}`}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                      className={`relative flex items-center justify-between p-3 rounded-lg text-xs font-mono border shadow-sm transition-all duration-200 ${
                        isTopFrame
                          ? isLight
                            ? 'bg-[#E8DDD5]/50 border-[#D78B95] text-[#9E4D58] ring-1 ring-[#D78B95]/30'
                            : 'bg-cyan-900/30 border-cyan-500/30 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.15)] ring-1 ring-cyan-500/20'
                          : isLight
                            ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#8A7261]/70 border-dashed opacity-75'
                            : 'bg-white/[0.02] border-white/10 text-slate-300 opacity-60'
                      }`}
                      id={`stack-frame-${depth - index}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] px-1 py-0.2 rounded border font-semibold ${
                          isTopFrame
                            ? isLight
                              ? 'bg-[#FAF8F5]/80 border-[#D78B95]/30 text-[#9E4D58]'
                              : 'bg-cyan-950 border-cyan-500/40 text-cyan-300'
                            : isLight
                              ? 'bg-black/5 border-[#E8DDD5]'
                              : 'bg-white/5 border-white/5 text-slate-400'
                        }`}>
                          SP-{depth - index}
                        </span>
                        <span>{frame}</span>
                      </div>
                      {isTopFrame && (
                        <span className={`text-[8px] font-semibold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                          isLight ? 'bg-[#9E4D58]/10 text-[#9E4D58]' : 'bg-cyan-500/15 text-cyan-300 animate-pulse'
                        }`}>
                          Active
                        </span>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </BentoCard>
  );
}
