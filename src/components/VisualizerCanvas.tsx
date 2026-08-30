/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Snapshot } from '../types';
import { Leaf, Sparkles, ArrowDown } from 'lucide-react';

interface VisualizerCanvasProps {
  key?: string;
  snapshot: Snapshot;
  arrayLength: number;
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
  algorithm: string;
  /** elementId → 'a' | 'b' | … for values that appear more than once. */
  duplicateTags?: Record<string, string>;
  onReorderElement?: (fromIdx: number, toIdx: number) => void;
  onPause?: () => void;
}

export default function VisualizerCanvas({ 
  snapshot, 
  arrayLength, 
  theme,
  algorithm,
  duplicateTags,
  onReorderElement,
  onPause
}: VisualizerCanvasProps) {
  const { array, comparing, swapping, pivot, elementIds } = snapshot;
  const isLight = theme === 'washi';
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const barPositions = useRef<{ index: number; left: number; right: number; center: number }[]>([]);

  // Track max value dynamically to scale height percentages correctly relative to the whole
  const maxValue = array.length > 0 ? Math.max(...array) : 100;

  // Background radial indicator grid
  const radialGridStyle = isLight
    ? 'bg-[radial-gradient(#8a726115_1px,transparent_1px)] [background-size:16px_16px]'
    : 'bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:20px_20px]';

  // Performance-optimized transition configurations
  const transitionConfig = useMemo(() => {
    if (arrayLength > 15) {
      return { type: 'tween', duration: 0.15, ease: 'easeOut' };
    }
    return isLight
      ? { type: 'spring', stiffness: 120, damping: 20, mass: 0.9 }
      : { type: 'spring', stiffness: 150, damping: 18, mass: 0.8 };
  }, [arrayLength, isLight]);

  // Drag-to-Reorder event handlers
  const handleDragStart = (idx: number) => {
    onPause?.();
    setDraggedIdx(idx);

    if (containerRef.current) {
      const barElements = containerRef.current.querySelectorAll('[id^="array-bar-"]');
      const positions: { index: number; left: number; right: number; center: number }[] = [];
      barElements.forEach((el) => {
        const idMatch = el.id.match(/array-bar-(\d+)/);
        if (idMatch) {
          const index = parseInt(idMatch[1]);
          const rect = el.getBoundingClientRect();
          positions.push({
            index,
            left: rect.left,
            right: rect.right,
            center: rect.left + rect.width / 2
          });
        }
      });
      positions.sort((a, b) => a.index - b.index);
      barPositions.current = positions;
    }
  };

  const handleDragEnd = (idx: number, event: any, info: any) => {
    setDraggedIdx(null);
    const dropX = info.point.x;
    
    let targetIdx = idx;
    let minDistance = Infinity;
    
    barPositions.current.forEach((pos) => {
      const dist = Math.abs(pos.center - dropX);
      if (dist < minDistance) {
        minDistance = dist;
        targetIdx = pos.index;
      }
    });
    
    if (targetIdx !== idx) {
      onReorderElement?.(idx, targetIdx);
    }
  };

  // Theme styling configurations
  const getThemeStyles = (idx: number, value: number, isSwapping: boolean, isPivot: boolean, isComparing: boolean) => {
    let barStyle = '';
    let textStyle = '';
    let statusIndicator = null;

    switch (theme) {
      case 'washi':
        if (isSwapping) {
          barStyle = 'bg-[#D78B95] border-[#B9707C] shadow-[0_4px_16px_rgba(215,139,149,0.35)] z-10 text-white';
          textStyle = 'text-[#9E4D58] font-bold scale-110';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D78B95] animate-ping" />
            </div>
          );
        } else if (isPivot) {
          barStyle = 'bg-[#B36A42] border-[#8D4A27] shadow-[0_4px_16px_rgba(179,106,66,0.35)] z-10 text-white';
          textStyle = 'text-[#8D4A27] font-extrabold scale-115';
          statusIndicator = (
            <div className="absolute -top-7 text-[#B36A42] animate-bounce">
              <ArrowDown size={14} className="stroke-[2.5]" />
            </div>
          );
        } else if (isComparing) {
          barStyle = 'bg-[#7A9277] border-[#5A7157] shadow-[0_4px_16px_rgba(122,146,119,0.35)] z-10 text-white';
          textStyle = 'text-[#5A7157] font-bold';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7A9277] animate-pulse" />
            </div>
          );
        } else {
          barStyle = 'bg-[#A8A29E]/25 border-[#A8A29E]/35';
          textStyle = 'text-[#8A7261] font-medium';
        }
        break;

      case 'nordic':
        if (isSwapping) {
          barStyle = 'bg-gradient-to-t from-indigo-600 to-purple-500 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.5)] z-10';
          textStyle = 'text-purple-100 font-bold scale-110';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 blur-sm animate-pulse" />
            </div>
          );
        } else if (isPivot) {
          barStyle = 'bg-gradient-to-t from-slate-200 to-slate-100 border-white shadow-[0_0_20px_rgba(255,255,255,0.4)] z-10';
          textStyle = 'text-slate-100 font-extrabold scale-115';
          statusIndicator = (
            <div className="absolute -top-7 text-white animate-bounce">
              <ArrowDown size={14} className="stroke-[2.5]" />
            </div>
          );
        } else if (isComparing) {
          barStyle = 'bg-gradient-to-t from-sky-600 to-teal-400 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.5)] z-10';
          textStyle = 'text-sky-100 font-semibold';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 blur-sm animate-ping" />
            </div>
          );
        } else {
          barStyle = 'bg-sky-500/10 border-sky-500/20 shadow-[0_0_15px_rgba(56,189,248,0.03)]';
          textStyle = 'text-sky-300/80';
        }
        break;

      case 'cyberpunk':
        if (isSwapping) {
          barStyle = 'bg-gradient-to-t from-fuchsia-600 to-pink-500 border-pink-400 shadow-[0_0_20px_rgba(244,63,94,0.7)] z-10';
          textStyle = 'text-pink-100 font-bold scale-110';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400 blur-sm animate-pulse" />
            </div>
          );
        } else if (isPivot) {
          barStyle = 'bg-gradient-to-t from-yellow-500 to-yellow-400 border-yellow-300 shadow-[0_0_20px_rgba(250,204,21,0.7)] z-10';
          textStyle = 'text-yellow-100 font-extrabold scale-115';
          statusIndicator = (
            <div className="absolute -top-7 text-yellow-400 animate-bounce">
              <ArrowDown size={14} className="stroke-[2.5]" />
            </div>
          );
        } else if (isComparing) {
          barStyle = 'bg-gradient-to-t from-purple-600 to-blue-500 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.6)] z-10';
          textStyle = 'text-blue-100 font-semibold';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 blur-sm animate-ping" />
            </div>
          );
        } else {
          barStyle = 'bg-purple-950/15 border-purple-500/15 shadow-[0_0_15px_rgba(168,85,247,0.03)]';
          textStyle = 'text-purple-400/80';
        }
        break;

      case 'midnight':
      default:
        if (isSwapping) {
          barStyle = 'bg-gradient-to-t from-rose-600 to-pink-500 border-pink-400 shadow-[0_0_20px_rgba(244,63,94,0.6)] z-10';
          textStyle = 'text-pink-100 font-bold scale-110';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400 blur-sm animate-pulse" />
            </div>
          );
        } else if (isPivot) {
          barStyle = 'bg-gradient-to-t from-amber-600 to-amber-400 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.6)] z-10';
          textStyle = 'text-amber-100 font-extrabold scale-115';
          statusIndicator = (
            <div className="absolute -top-7 text-amber-400 animate-bounce">
              <ArrowDown size={14} className="stroke-[2.5]" />
            </div>
          );
        } else if (isComparing) {
          barStyle = 'bg-gradient-to-t from-cyan-600 to-emerald-400 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.5)] z-10 text-cyan-100';
          textStyle = 'text-cyan-100 font-semibold';
          statusIndicator = (
            <div className="absolute inset-x-0 -top-2.5 flex justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee] blur-sm animate-ping" />
            </div>
          );
        } else {
          barStyle = 'bg-cyan-500/10 border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.05)]';
          textStyle = 'text-cyan-300/80';
        }
        break;
    }

    return { barStyle, textStyle, statusIndicator };
  };

  const getLegendColors = () => {
    switch (theme) {
      case 'washi':
        return {
          idleBg: 'bg-[#A8A29E]/30',
          idleLabel: 'Idle',
          compBg: 'bg-[#7A9277]',
          compLabel: 'Matcha Compare',
          compText: 'text-[#5A7157]',
          swapBg: 'bg-[#D78B95]',
          swapLabel: 'Sakura Swap',
          swapText: 'text-[#9E4D58]',
          pivBg: 'bg-[#B36A42]',
          pivLabel: 'Kohaku Pivot',
          pivText: 'text-[#8D4A27]',
          cardBg: 'bg-[#FFFDF9] border-[#E8DDD5]',
          labelColor: 'text-[#8A7261]'
        };
      case 'nordic':
        return {
          idleBg: 'bg-sky-500/15 border border-sky-500/25',
          idleLabel: 'Idle',
          compBg: 'bg-gradient-to-r from-sky-500 to-teal-400',
          compLabel: 'Teal Compare',
          compText: 'text-sky-300',
          swapBg: 'bg-gradient-to-r from-indigo-500 to-purple-500',
          swapLabel: 'Purple Swap',
          swapText: 'text-purple-300',
          pivBg: 'bg-gradient-to-r from-slate-200 to-slate-100',
          pivLabel: 'Silver Pivot',
          pivText: 'text-slate-200',
          cardBg: 'bg-slate-900/35 border-sky-500/10',
          labelColor: 'text-slate-400'
        };
      case 'cyberpunk':
        return {
          idleBg: 'bg-purple-950/20 border border-purple-800/25',
          idleLabel: 'Idle',
          compBg: 'bg-gradient-to-r from-purple-500 to-blue-500',
          compLabel: 'Blue Compare',
          compText: 'text-blue-300',
          swapBg: 'bg-gradient-to-r from-fuchsia-500 to-pink-500',
          swapLabel: 'Pink Swap',
          swapText: 'text-pink-300',
          pivBg: 'bg-gradient-to-r from-yellow-500 to-yellow-400',
          pivLabel: 'Neon Pivot',
          pivText: 'text-yellow-300',
          cardBg: 'bg-[#0a051b]/35 border-pink-500/10',
          labelColor: 'text-purple-400'
        };
      case 'midnight':
      default:
        return {
          idleBg: 'bg-cyan-500/15 border border-cyan-500/25',
          idleLabel: 'Idle',
          compBg: 'bg-gradient-to-r from-cyan-500 to-emerald-400',
          compLabel: 'Cyan Compare',
          compText: 'text-cyan-300',
          swapBg: 'bg-gradient-to-r from-rose-500 to-pink-500',
          swapLabel: 'Rose Swap',
          swapText: 'text-pink-300',
          pivBg: 'bg-amber-400',
          pivLabel: 'Amber Pivot',
          pivText: 'text-amber-300',
          cardBg: 'bg-black/35 border-white/5',
          labelColor: 'text-slate-400'
        };
    }
  };

  const legend = getLegendColors();

  // Dynamic gap spacing based on array size to prevent horizontal overflows
  const gapClass = arrayLength > 25 
    ? 'gap-1' 
    : arrayLength > 15 
    ? 'gap-1.5 sm:gap-2' 
    : 'gap-2 sm:gap-3';

  return (
    <div 
      className={`relative flex flex-col justify-between h-full min-h-[260px] sm:min-h-[300px] md:min-h-[350px] w-full p-4 sm:p-5 transition-colors duration-350 select-none ${
        isLight ? 'text-[#5B4636]' : 'text-slate-100'
      }`}
      id="visualizer-canvas-container"
    >
      {/* Dynamic background geometric trace elements */}
      <div className={`absolute inset-0 pointer-events-none rounded-2xl ${radialGridStyle}`} />

      {/* Primary Rendering Row */}
      <div 
        ref={containerRef}
        className={`relative h-[180px] xs:h-[200px] sm:h-[240px] md:h-[270px] flex items-end justify-center ${gapClass} px-1 pt-20 pb-4 border-b ${
          isLight ? 'border-[#E8DDD5]' : 'border-white/5'
        }`}
        id="array-bars-track"
      >
        {array.map((value, idx) => {
          const isComparing = comparing.includes(idx);
          const isDragging = draggedIdx === idx;
          const isSwapping = swapping.includes(idx) || isDragging;
          const isPivot = pivot === idx;

          // Calculate height percentage correctly mapped to max value
          const heightPercent = `${(value / maxValue) * 100}%`;

          const { barStyle, textStyle, statusIndicator } = getThemeStyles(idx, value, isSwapping, isPivot, isComparing);

          // Compute dynamic annotations for annotation overlay
          let annotationText = "";
          let annotationStyle = "";
          let arrowStyle = "";

          let pivotLabel = "Pivot";
          if (algorithm === 'insertionsort') {
            pivotLabel = "Key";
          } else if (algorithm === 'selectionsort') {
            pivotLabel = "Min";
          }

          if (isPivot) {
            annotationText = pivotLabel;
            annotationStyle = isLight 
              ? 'bg-[#B36A42] text-white border-[#8D4A27]' 
              : 'bg-gradient-to-r from-amber-600 to-amber-500 text-white border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.35)]';
            arrowStyle = isLight ? 'bg-[#B36A42] border-[#8D4A27]' : 'bg-amber-500 border-amber-400';
          } else if (isSwapping) {
            annotationText = "Swap";
            annotationStyle = isLight 
              ? 'bg-[#D78B95] text-white border-[#B9707C]' 
              : 'bg-gradient-to-r from-rose-600 to-pink-500 text-white border-pink-400 shadow-[0_0_8px_rgba(244,63,94,0.35)]';
            arrowStyle = isLight ? 'bg-[#D78B95] border-[#B9707C]' : 'bg-pink-500 border-pink-400';
          } else if (isComparing) {
            if (
              (algorithm === 'quicksort' || algorithm === 'mergesort') &&
              comparing.length > 1
            ) {
              if (idx === Math.min(...comparing)) {
                annotationText = "L-Bound";
              } else if (idx === Math.max(...comparing)) {
                annotationText = "R-Bound";
              } else {
                annotationText = "Compare";
              }
            } else {
              annotationText = algorithm === 'countingsort' || algorithm === 'radixsort'
                ? "Inspect"
                : "Compare";
            }
            annotationStyle = isLight 
              ? 'bg-[#7A9277] text-white border-[#5A7157]' 
              : 'bg-gradient-to-r from-cyan-600 to-emerald-500 text-white border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.35)]';
            arrowStyle = isLight ? 'bg-[#7A9277] border-[#5A7157]' : 'bg-cyan-500 border-cyan-400';
          } else if (hoveredIdx === idx) {
            annotationText = "Item";
            annotationStyle = isLight 
              ? 'bg-[#FAF8F5] text-[#5B4636] border-[#E8DDD5]' 
              : 'bg-[#0E131F] text-slate-100 border-white/10';
            arrowStyle = isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-[#0E131F] border-white/10';
          }

          const isHovered = hoveredIdx === idx;
          const shouldShowAnnotation = annotationText !== "" && (arrayLength <= 40 || isHovered);

          // Determine if we have a pair swap and who is the larger vs smaller element
          const isPairSwap = isSwapping && swapping.length === 2;
          let swapDirection: 'up' | 'down' | 'single' | null = null;
          
          if (isDragging) {
            swapDirection = 'up';
          } else if (isSwapping) {
            if (isPairSwap) {
              const otherIdx = swapping[0] === idx ? swapping[1] : swapping[0];
              const otherVal = array[otherIdx];
              if (otherVal !== undefined) {
                swapDirection = value >= otherVal ? 'up' : 'down';
              } else {
                swapDirection = 'up';
              }
            } else {
              swapDirection = 'single';
            }
          }

          // Define premium 3D-like animation targets for swapping and comparing states
          // If array length is large, bypass scale/rotate transforms to prevent rendering lags
          const isLargeArray = arrayLength > 15;
          const animationTarget = {
            y: isSwapping
              ? swapDirection === 'up'
                ? -24
                : swapDirection === 'down'
                ? 12
                : -12
              : 0,
            scale: isLargeArray
              ? 1
              : isSwapping
              ? swapDirection === 'up'
                ? 1.12
                : swapDirection === 'down'
                ? 0.92
                : 1.06
              : isComparing
              ? 1.04
              : 1,
            rotate: isLargeArray
              ? 0
              : isSwapping
              ? swapDirection === 'up'
                ? 3
                : swapDirection === 'down'
                ? -3
                : 0
              : 0,
          };

          const customTransition = isLargeArray
            ? {
                layout: transitionConfig,
                y: { type: 'tween', duration: 0.15, ease: 'easeOut' },
                scale: { type: 'tween', duration: 0.15, ease: 'easeOut' },
                rotate: { type: 'tween', duration: 0.15, ease: 'easeOut' },
              }
            : {
                layout: transitionConfig,
                y: isSwapping 
                  ? { type: 'spring', stiffness: 180, damping: 15 } 
                  : { type: 'spring', stiffness: 200, damping: 20 },
                scale: { type: 'spring', stiffness: 200, damping: 18 },
                rotate: { type: 'spring', stiffness: 180, damping: 12 },
              };

          const cursorClass = onReorderElement ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer';
          const barKey = elementIds ? elementIds[idx] : `fallback-${idx}-${value}`;

          return (
            <motion.div
              key={barKey}
              layout={isLargeArray ? 'position' : true}
              id={`array-bar-${idx}`}
              className={`relative flex flex-col items-center justify-end flex-1 max-w-[45px] rounded-lg border transition-shadow duration-200 ${cursorClass} ${barStyle}`}
              style={{ 
                height: heightPercent,
                zIndex: isSwapping
                  ? swapDirection === 'up'
                    ? 30
                    : 10
                  : isPivot
                  ? 25
                  : isComparing
                  ? 15
                  : 1
              }}
              animate={animationTarget}
              transition={customTransition}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              drag={onReorderElement ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.8}
              onDragStart={() => handleDragStart(idx)}
              onDragEnd={(event, info) => handleDragEnd(idx, event, info)}
            >
              {statusIndicator}

              {/* Annotation Overlay */}
              {shouldShowAnnotation && (
                <div
                  className={`absolute bottom-full left-1/2 -translate-x-1/2 ${isPivot ? 'mb-9' : 'mb-5'} flex flex-col items-center z-30 pointer-events-none`}
                  id={`annotation-overlay-${idx}`}
                >
                  <div className={`px-2 py-0.5 rounded-lg text-[9px] font-mono leading-none font-bold uppercase tracking-wider shadow-md whitespace-nowrap border ${annotationStyle}`}>
                    {isHovered ? `${annotationText} [Val: ${value}]` : annotationText}
                  </div>
                  <div className={`w-1.5 h-1.5 rotate-45 -mt-0.5 border-r border-b ${arrowStyle}`} />
                </div>
              )}

              {/* Floating Value indicator - animates dynamically higher when annotation overlays are shown to prevent overlaps */}
              <div 
                className={`absolute left-1/2 -translate-x-1/2 text-[10px] sm:text-xs font-mono transition-all duration-300 ${textStyle} ${arrayLength > 40 ? 'hidden' : 'block'}`}
                style={{
                  top: shouldShowAnnotation 
                    ? (isPivot ? '-72px' : '-56px') 
                    : '-24px'
                }}
              >
                {value}
                {duplicateTags?.[barKey] && (
                  <sub className="ml-0.5 text-[8px] opacity-90 font-bold">{duplicateTags[barKey]}</sub>
                )}
              </div>

              {/* Mini index inside the bar */}
              <div className="mb-2 text-[9px] font-mono select-none hidden sm:block opacity-75">
                {idx}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Live Text Array Representation (Visible for arrays up to size 25) */}
      {arrayLength <= 25 && (
        <div className={`mt-2.5 flex items-center justify-center gap-1.5 flex-wrap p-2.5 rounded-xl border text-[11px] font-mono select-none transition-colors duration-300 ${
          isLight ? 'bg-[#FAF8F5]/80 border-[#E8DDD5]' : 'bg-black/20 border-white/5'
        }`}>
          <span className={`opacity-60 text-[9px] uppercase font-bold tracking-wider mr-1 ${legend.labelColor}`}>Live Vector:</span>
          <span className={isLight ? 'text-[#8A7261]' : 'text-slate-500'}>[</span>
          {array.map((val, i) => {
            const isComp = comparing.includes(i);
            const isSwap = swapping.includes(i);
            const isPiv = pivot === i;
            
            let badgeClass = '';
            if (theme === 'washi') {
              badgeClass = isSwap
                ? 'bg-[#D78B95] text-white border-[#B9707C] font-bold shadow-[0_2px_6px_rgba(215,139,149,0.2)]'
                : isPiv
                ? 'bg-[#B36A42] text-white border-[#8D4A27] font-bold shadow-[0_2px_6px_rgba(179,106,66,0.2)]'
                : isComp
                ? 'bg-[#7A9277] text-white border-[#5A7157] font-bold'
                : 'bg-[#FAF8F5] border-[#E8DDD5]/60 text-[#5B4636] hover:bg-[#FAF8F5]/50';
            } else if (theme === 'nordic') {
              badgeClass = isSwap
                ? 'bg-purple-500/25 border-purple-500/40 text-purple-300 font-bold'
                : isPiv
                ? 'bg-slate-200/25 border-slate-200/40 text-slate-100 font-bold'
                : isComp
                ? 'bg-sky-500/25 border-sky-500/40 text-sky-300 font-bold'
                : 'bg-white/5 border-white/10 text-slate-400';
            } else if (theme === 'cyberpunk') {
              badgeClass = isSwap
                ? 'bg-pink-500/25 border-pink-500/40 text-pink-300 font-bold'
                : isPiv
                ? 'bg-yellow-500/25 border-yellow-500/40 text-yellow-300 font-bold'
                : isComp
                ? 'bg-blue-500/25 border-blue-500/40 text-blue-300 font-bold'
                : 'bg-white/5 border-white/10 text-purple-400';
            } else {
              badgeClass = isSwap
                ? 'bg-rose-500/25 border-rose-500/40 text-rose-300 font-bold shadow-[0_0_8px_rgba(244,63,94,0.3)]'
                : isPiv
                ? 'bg-amber-500/25 border-amber-500/40 text-amber-300 font-bold shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                : isComp
                ? 'bg-cyan-500/25 border-cyan-500/40 text-cyan-300 font-bold shadow-[0_0_8px_rgba(34,211,238,0.2)]'
                : 'bg-white/5 border-white/10 text-slate-400';
            }
            
            return (
              <span key={i} className={`flex items-center justify-center min-w-[26px] h-5.5 px-1.5 rounded-lg border text-[10px] leading-none transition-all duration-300 ${badgeClass}`}>
                {val}
              </span>
            );
          })}
          <span className={isLight ? 'text-[#8A7261]' : 'text-slate-500'}>]</span>
        </div>
      )}

      {/* Descriptive Color Legend / Dashboard info footer */}
      <div 
        className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono"
        id="canvas-footer-legend"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border shadow-xs ${legend.cardBg}`}>
            <span className={`w-2.5 h-2.5 rounded ${legend.idleBg}`} />
            <span className={legend.labelColor}>{legend.idleLabel}</span>
          </div>

          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border shadow-xs ${legend.cardBg}`}>
            <span className={`w-2.5 h-2.5 rounded ${legend.compBg}`} />
            <span className={`${legend.compText} font-medium`}>
              {legend.compLabel}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border shadow-xs ${legend.cardBg}`}>
            <span className={`w-2.5 h-2.5 rounded ${legend.swapBg}`} />
            <span className={`${legend.swapText} font-medium`}>
              {legend.swapLabel}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border shadow-xs ${legend.cardBg}`}>
            <span className={`w-2.5 h-2.5 rounded ${legend.pivBg}`} />
            <span className={`${legend.pivText} font-medium`}>
              {legend.pivLabel}
            </span>
          </div>
        </div>

        {/* Dynamic telemetry decoration widget */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] ${
          isLight ? 'text-[#8A7261] bg-[#FAF8F5] border-[#E8DDD5]' : 'text-slate-400 bg-black/20 border-white/5'
        }`}>
          {isLight ? (
            <>
              <Leaf className="text-[#7A9277]" size={11} />
              <span>N = {arrayLength} workspace elements</span>
            </>
          ) : (
            <>
              <Sparkles className="text-cyan-400 animate-spin-slow" size={12} />
              <span>Vector matrix size: {arrayLength}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
