/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import BentoCard from './BentoCard';
import { motion, AnimatePresence } from 'motion/react';
import { Hash, Columns, Sliders } from 'lucide-react';
import { Snapshot } from '../types';

interface AuxiliaryStatePanelProps {
  auxiliaryState: Snapshot['auxiliaryState'];
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
  algorithm: string;
  comparing?: number[];
  swapping?: number[];
  array?: number[];
}

export default function AuxiliaryStatePanel({
  auxiliaryState,
  theme,
  algorithm,
  comparing = [],
  swapping = [],
  array = [],
}: AuxiliaryStatePanelProps) {
  const isLight = theme === 'washi';

  const renderCountingSort = () => {
    const counts = auxiliaryState?.counts || [];
    if (counts.length === 0) {
      return (
        <div className="flex-1 flex items-center justify-center p-6 text-center text-xs opacity-60 font-mono">
          Waiting for counting array initialization...
        </div>
      );
    }

    // Find the active value being counted/placed
    let activeVal: number | null = null;
    if (comparing.length > 0 && array.length > 0) {
      activeVal = array[comparing[0]];
    } else if (swapping.length > 0 && array.length > 0) {
      activeVal = array[swapping[0]];
    }

    return (
      <div className="flex-1 flex flex-col gap-3">
        <div className="text-[10px] uppercase font-mono tracking-wider opacity-60">
          Frequency counts for each element:
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(52px,1fr))] gap-2 max-h-[160px] overflow-y-auto pr-1">
          {counts.map((cnt, idx) => {
            const isActive = activeVal === idx;
            
            let cellStyle = '';
            if (isActive) {
              cellStyle = theme === 'washi'
                ? 'bg-[#B36A42]/10 border-[#B36A42] text-[#B36A42] shadow-[0_0_12px_rgba(179,106,66,0.2)]'
                : theme === 'cyberpunk'
                ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300 shadow-[0_0_12px_rgba(250,204,21,0.3)]'
                : theme === 'nordic'
                ? 'bg-sky-500/20 border-sky-400/50 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.3)]'
                : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)]';
            } else {
              cellStyle = theme === 'washi'
                ? 'bg-stone-50 border-stone-200 text-[#5B4636]'
                : theme === 'cyberpunk'
                ? 'bg-purple-950/20 border-purple-900/35 text-purple-300'
                : theme === 'nordic'
                ? 'bg-slate-800/40 border-slate-700/30 text-slate-300'
                : 'bg-white/[0.02] border-white/5 text-slate-300';
            }

            return (
              <motion.div
                key={idx}
                layout
                className={`flex flex-col items-center justify-between p-2 rounded-lg border font-mono transition-all duration-300 ${cellStyle}`}
              >
                <span className="text-[8px] opacity-60">Val {idx}</span>
                <span className={`text-sm font-bold ${isActive ? 'scale-110' : ''}`}>{cnt}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderRadixSort = () => {
    const buckets = auxiliaryState?.buckets;
    const activeDigitIndex = auxiliaryState?.activeDigitIndex || 1;

    if (!buckets) {
      return (
        <div className="flex-1 flex items-center justify-center p-6 text-center text-xs opacity-60 font-mono">
          Waiting for buckets initialization...
        </div>
      );
    }

    // Get active digit label
    const digitPlaceLabel = activeDigitIndex === 1
      ? 'Ones (1s) Digit Place'
      : activeDigitIndex === 10
      ? 'Tens (10s) Digit Place'
      : activeDigitIndex === 100
      ? 'Hundreds (100s) Digit Place'
      : `${activeDigitIndex}s Digit Place`;

    const formatAndHighlight = (val: number, exp: number) => {
      // Format value as 3-digit padded string
      const valStr = val.toString().padStart(3, '0');
      // Calculate character index from right
      // exp = 1 -> index length - 1
      // exp = 10 -> index length - 2
      // exp = 100 -> index length - 3
      const exponentPower = Math.round(Math.log10(exp));
      const activeCharIdx = valStr.length - 1 - exponentPower;

      const highlightTextClass = theme === 'washi'
        ? 'text-[#B36A42] font-black'
        : theme === 'cyberpunk'
        ? 'text-yellow-300 font-extrabold drop-shadow-[0_0_6px_rgba(250,204,21,0.5)]'
        : theme === 'nordic'
        ? 'text-sky-300 font-extrabold drop-shadow-[0_0_6px_rgba(56,189,248,0.5)]'
        : 'text-cyan-300 font-extrabold drop-shadow-[0_0_6px_rgba(6,182,212,0.5)]';

      return (
        <div className="flex font-mono text-[10px] tracking-tight">
          {valStr.split('').map((char, charIdx) => {
            const isDigitActive = charIdx === activeCharIdx;
            return (
              <span
                key={charIdx}
                className={isDigitActive ? highlightTextClass : "opacity-45"}
              >
                {char}
              </span>
            );
          })}
        </div>
      );
    };

    const activeColumnStyle = theme === 'washi'
      ? 'border-[#B36A42]/30 bg-[#B36A42]/5'
      : theme === 'cyberpunk'
      ? 'border-yellow-400/20 bg-yellow-400/5'
      : theme === 'nordic'
      ? 'border-sky-400/20 bg-sky-400/5'
      : 'border-cyan-400/20 bg-cyan-400/5';

    const defaultColumnStyle = theme === 'washi'
      ? 'border-stone-100 bg-stone-50/50'
      : theme === 'cyberpunk'
      ? 'border-purple-950/40 bg-purple-950/10'
      : theme === 'nordic'
      ? 'border-slate-800/40 bg-slate-800/10'
      : 'border-white/5 bg-white/[0.01]';

    const itemStyle = theme === 'washi'
      ? 'bg-stone-50 border-stone-200 shadow-sm text-stone-700'
      : theme === 'cyberpunk'
      ? 'bg-purple-950/40 border-purple-900/35 text-slate-300'
      : theme === 'nordic'
      ? 'bg-slate-800/60 border-slate-700/50 text-slate-300'
      : 'bg-white/[0.03] border-white/10 text-slate-300';

    const bucketLabelStyle = theme === 'washi'
      ? 'bg-stone-100 text-[#5B4636] font-bold border-stone-200'
      : theme === 'cyberpunk'
      ? 'bg-purple-900/40 text-purple-400 font-bold border-purple-900/35'
      : theme === 'nordic'
      ? 'bg-slate-800/50 text-slate-400 font-bold border-slate-700/30'
      : 'bg-white/[0.04] text-slate-400 font-bold border-white/5';

    const bucketActiveLabelStyle = theme === 'washi'
      ? 'bg-[#B36A42] text-white border-[#B36A42]'
      : theme === 'cyberpunk'
      ? 'bg-yellow-400 text-black border-yellow-400 font-bold shadow-[0_0_8px_rgba(250,204,21,0.25)]'
      : theme === 'nordic'
      ? 'bg-sky-500 text-slate-900 border-sky-400 font-bold shadow-[0_0_8px_rgba(56,189,248,0.25)]'
      : 'bg-cyan-500 text-slate-900 border-cyan-400 font-bold shadow-[0_0_8px_rgba(6,182,212,0.25)]';

    return (
      <div className="flex-1 flex flex-col gap-3">
        <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider opacity-60">
          <span>Digit buckets distribution</span>
          <span className="font-extrabold text-[11px] normal-case tracking-normal px-2 py-0.5 rounded border border-current opacity-90">
            Digit: {digitPlaceLabel}
          </span>
        </div>
        
        {/* 10 Bucket Columns */}
        <div className="grid grid-cols-10 gap-1 sm:gap-2 w-full select-none">
          {Array.from({ length: 10 }).map((_, d) => {
            const list = buckets[d] || [];
            const hasItems = list.length > 0;
            
            return (
              <div
                key={d}
                className={`flex flex-col items-center rounded-lg border transition-all duration-500 ${
                  hasItems ? activeColumnStyle : defaultColumnStyle
                }`}
              >
                {/* Bucket Header */}
                <div className={`w-full py-1 text-center text-xs font-mono rounded-t-lg border-b transition-all duration-300 ${
                  hasItems ? bucketActiveLabelStyle : bucketLabelStyle
                }`}>
                  {d}
                </div>
                
                {/* Stacked Numbers */}
                <div className="w-full flex flex-col gap-1 items-center justify-start p-1 min-h-[100px] max-h-[140px] overflow-y-auto">
                  <AnimatePresence>
                    {list.map((val, idx) => (
                      <motion.div
                        key={`${val}-${idx}`}
                        initial={{ scale: 0.8, opacity: 0, y: -5 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.8, opacity: 0, y: 5 }}
                        layout
                        className={`w-full py-0.5 rounded border text-center shadow-sm flex items-center justify-center ${itemStyle}`}
                      >
                        {formatAndHighlight(val, activeDigitIndex)}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderLoopState = () => {
    const loopVars = auxiliaryState?.loopVariables;
    if (!loopVars) {
      return (
        <div className="flex-1 flex items-center justify-center p-6 text-center text-xs opacity-60 font-mono">
          Waiting for loop parameters...
        </div>
      );
    }

    const n = array.length || 0;
    const blocks: {
      label: string;
      value: string | number;
      description: string;
      progress?: number;
      progressLabel?: string;
    }[] = [];

    const addBlock = (
      label: string,
      value: string | number | undefined,
      desc: string,
      prog?: number,
      progLabel?: string
    ) => {
      if (value !== undefined) {
        blocks.push({ label, value, description: desc, progress: prog, progressLabel: progLabel });
      }
    };

    if (algorithm === 'bubblesort') {
      const { i, j } = loopVars;
      addBlock(
        'Sorted Bound (i)',
        i,
        'Count of fully sorted elements locked at the array end.',
        i !== undefined && n > 0 ? (i / n) * 100 : undefined,
        i !== undefined ? `${i} / ${n}` : undefined
      );
      addBlock(
        'Scan Index (j)',
        j,
        'Active scanning pointer comparing element values.',
        j !== undefined && n > 1 ? (j / (n - (i || 0) - 1)) * 100 : undefined,
        j !== undefined ? `${j} / ${Math.max(0, n - (i || 0) - 1)}` : undefined
      );
    } else if (algorithm === 'insertionsort') {
      const { i, j, key } = loopVars;
      addBlock(
        'Unsorted Index (i)',
        i,
        'Dividing boundary separating sorted and unsorted sections.',
        i !== undefined && n > 0 ? (i / n) * 100 : undefined,
        i !== undefined ? `${i} / ${n}` : undefined
      );
      addBlock(
        'Shift Pointer (j)',
        j,
        'Backwards search index checking values larger than key.',
        j !== undefined && i !== undefined && i > 0 ? (Math.max(0, j + 1) / i) * 100 : undefined,
        j !== undefined ? `${j}` : undefined
      );
      addBlock(
        'Selected Key (key)',
        key !== undefined ? key : '-',
        'Value being shifted backwards into its sorted slot.',
        undefined
      );
    } else if (algorithm === 'selectionsort') {
      const { i, j, minIdx } = loopVars;
      addBlock(
        'Pass Boundary (i)',
        i,
        'Starting position index of the current minimum search.',
        i !== undefined && n > 0 ? (i / n) * 100 : undefined,
        i !== undefined ? `${i} / ${n}` : undefined
      );
      addBlock(
        'Min Search Index (j)',
        j,
        'Active pointer looking for smaller items in remaining array.',
        j !== undefined && i !== undefined && n > 0 && n - i - 1 > 0 ? ((j - i - 1) / (n - i - 1)) * 100 : undefined,
        j !== undefined ? `${j} / ${n - 1}` : undefined
      );
      addBlock(
        'Index of Min (minIdx)',
        minIdx !== undefined ? minIdx : '-',
        'Location of the lowest value discovered so far in this pass.',
        undefined,
        minIdx !== undefined && minIdx >= 0 && minIdx < array.length ? `Value: ${array[minIdx]}` : undefined
      );
    }

    const cardStyle = isLight
      ? 'bg-[#FAF8F5] border-[#E8DDD5] shadow-sm text-[#5B4636]'
      : theme === 'cyberpunk'
      ? 'bg-purple-950/20 border-purple-900/35 shadow-inner text-slate-300'
      : theme === 'nordic'
      ? 'bg-slate-800/40 border-slate-700/30 shadow-inner text-slate-300'
      : 'bg-white/[0.02] border-white/5 shadow-inner text-slate-300';

    const valGlowClass = isLight
      ? 'text-[#B36A42]'
      : theme === 'cyberpunk'
      ? 'text-yellow-300 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]'
      : theme === 'nordic'
      ? 'text-sky-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]'
      : 'text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]';

    const progressBgStyle = isLight
      ? 'bg-stone-200'
      : 'bg-white/10';

    const progressBarStyle = theme === 'washi'
      ? 'bg-[#B36A42]'
      : theme === 'cyberpunk'
      ? 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]'
      : theme === 'nordic'
      ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]'
      : 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)]';

    return (
      <div className="flex-1 flex flex-col gap-3">
        <div className="text-[10px] uppercase font-mono tracking-wider opacity-60">
          Loop pointer inspection:
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full">
          {blocks.map((block, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-2.5 transition-all duration-500 ${cardStyle}`}
            >
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider opacity-50">
                  {block.label}
                </span>
                {block.progressLabel && (
                  <span className="text-[8px] font-mono font-semibold opacity-60 bg-white/5 border border-white/5 px-1.5 py-0.5 rounded">
                    {block.progressLabel}
                  </span>
                )}
              </div>

              <div className={`text-2xl font-mono font-extrabold ${valGlowClass}`}>
                {block.value}
              </div>

              <p className="text-[9px] opacity-60 leading-relaxed font-mono font-medium">
                {block.description}
              </p>

              {block.progress !== undefined && (
                <div className="w-full mt-1">
                  <div className={`w-full h-1 rounded-full overflow-hidden ${progressBgStyle}`}>
                    <motion.div
                      className={`h-full rounded-full ${progressBarStyle}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(0, Math.min(100, block.progress))}%` }}
                      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const getHeaderInfo = () => {
    switch (algorithm) {
      case 'countingsort':
        return {
          title: 'Frequency Map',
          subtitle: 'Frequency tally for each element',
          icon: <Hash size={18} />,
        };
      case 'radixsort':
        return {
          title: 'Radix Buckets',
          subtitle: 'Grouped values by active digit',
          icon: <Columns size={18} />,
        };
      default:
        return {
          title: 'Loop State Telemetry',
          subtitle: 'Live loop pointer states & index values',
          icon: <Sliders size={18} />,
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <BentoCard
      id="auxiliary-state-panel"
      title={headerInfo.title}
      subtitle={headerInfo.subtitle}
      icon={headerInfo.icon}
      theme={isLight ? 'light' : 'dark'}
      animateHover={false}
      className="w-full"
    >
      <div className="flex w-full min-h-[120px]">
        {algorithm === 'countingsort' && renderCountingSort()}
        {algorithm === 'radixsort' && renderRadixSort()}
        {algorithm !== 'countingsort' && algorithm !== 'radixsort' && renderLoopState()}
      </div>
    </BentoCard>
  );
}
