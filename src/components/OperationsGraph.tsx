/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import BentoCard from './BentoCard';
import { AreaChart } from 'lucide-react';
import { Snapshot } from '../types';

interface OperationsGraphProps {
  snapshots: Snapshot[];
  snapshotsA: Snapshot[];
  snapshotsB: Snapshot[];
  currentStepIndex: number;
  appMode: 'single' | 'race';
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
}

export default function OperationsGraph({
  snapshots,
  snapshotsA,
  snapshotsB,
  currentStepIndex,
  appMode,
  theme
}: OperationsGraphProps) {
  const isLight = theme === 'washi';

  // Helper to pre-calculate cumulative stats for each step frame
  const getStatsTimeline = (steps: Snapshot[]) => {
    let compares = 0;
    let swaps = 0;
    const timeline: { compares: number; swaps: number; total: number }[] = [];

    for (let i = 0; i < steps.length; i++) {
      const snap = steps[i];
      const prevSnap = i > 0 ? steps[i - 1] : null;

      if (snap.comparing.length > 0) {
        if (!prevSnap || prevSnap.comparing.length === 0 || prevSnap.comparing.join(',') !== snap.comparing.join(',')) {
          compares++;
        }
      }
      if (snap.swapping.length > 0) {
        if (!prevSnap || prevSnap.swapping.length === 0 || prevSnap.swapping.join(',') !== snap.swapping.join(',')) {
          swaps++;
        }
      }
      timeline.push({ compares, swaps, total: compares + swaps });
    }
    return timeline;
  };

  const timelineSingle = useMemo(() => getStatsTimeline(snapshots), [snapshots]);
  const timelineA = useMemo(() => getStatsTimeline(snapshotsA), [snapshotsA]);
  const timelineB = useMemo(() => getStatsTimeline(snapshotsB), [snapshotsB]);

  // Determine lines to draw based on appMode
  const { points, maxVal, cursorX, cursorPoints } = useMemo(() => {
    const width = 300;
    const height = 120;
    const padding = 10;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    if (appMode === 'single') {
      const len = timelineSingle.length;
      if (len <= 1) return { points: [], maxVal: 0, cursorX: 0, cursorPoints: [] };

      // Find max value to scale Y
      const maxC = timelineSingle[len - 1].compares;
      const maxS = timelineSingle[len - 1].swaps;
      const maxVal = Math.max(10, maxC, maxS);

      const comparePoints: string[] = [];
      const swapPoints: string[] = [];

      timelineSingle.forEach((stat, idx) => {
        const x = padding + (idx / (len - 1)) * chartWidth;
        const yComp = height - padding - (stat.compares / maxVal) * chartHeight;
        const ySwap = height - padding - (stat.swaps / maxVal) * chartHeight;

        comparePoints.push(`${x.toFixed(1)},${yComp.toFixed(1)}`);
        swapPoints.push(`${x.toFixed(1)},${ySwap.toFixed(1)}`);
      });

      const currentIdx = Math.min(currentStepIndex, len - 1);
      const cursorX = padding + (currentIdx / (len - 1)) * chartWidth;
      const currentStat = timelineSingle[currentIdx] || { compares: 0, swaps: 0 };
      
      const cursorPoints = [
        {
          y: height - padding - (currentStat.compares / maxVal) * chartHeight,
          color: isLight ? '#7A9277' : '#22d3ee', // Matcha / Cyan
          label: `C: ${currentStat.compares}`
        },
        {
          y: height - padding - (currentStat.swaps / maxVal) * chartHeight,
          color: isLight ? '#D78B95' : '#f43f5e', // Sakura / Rose
          label: `S: ${currentStat.swaps}`
        }
      ];

      return {
        points: [
          { d: `M ${comparePoints.join(' L ')}`, color: isLight ? '#7A9277' : '#22d3ee', label: 'Compares' },
          { d: `M ${swapPoints.join(' L ')}`, color: isLight ? '#D78B95' : '#f43f5e', label: 'Swaps/Writes' }
        ],
        maxVal,
        cursorX,
        cursorPoints
      };
    } else {
      const lenA = timelineA.length;
      const lenB = timelineB.length;
      const maxLen = Math.max(lenA, lenB);
      if (maxLen <= 1) return { points: [], maxVal: 0, cursorX: 0, cursorPoints: [] };

      const totalA = lenA > 0 ? timelineA[lenA - 1].total : 0;
      const totalB = lenB > 0 ? timelineB[lenB - 1].total : 0;
      const maxVal = Math.max(10, totalA, totalB);

      const pathAPoints: string[] = [];
      const pathBPoints: string[] = [];

      for (let i = 0; i < maxLen; i++) {
        const x = padding + (i / (maxLen - 1)) * chartWidth;
        
        const statA = timelineA[Math.min(i, lenA - 1)] || { total: totalA };
        const yA = height - padding - (statA.total / maxVal) * chartHeight;
        pathAPoints.push(`${x.toFixed(1)},${yA.toFixed(1)}`);

        const statB = timelineB[Math.min(i, lenB - 1)] || { total: totalB };
        const yB = height - padding - (statB.total / maxVal) * chartHeight;
        pathBPoints.push(`${x.toFixed(1)},${yB.toFixed(1)}`);
      }

      const currentIdx = Math.min(currentStepIndex, maxLen - 1);
      const cursorX = padding + (currentIdx / (maxLen - 1)) * chartWidth;
      
      const currentStatA = timelineA[Math.min(currentIdx, lenA - 1)] || { total: totalA };
      const currentStatB = timelineB[Math.min(currentIdx, lenB - 1)] || { total: totalB };

      const cursorPoints = [
        {
          y: height - padding - (currentStatA.total / maxVal) * chartHeight,
          color: '#22d3ee', // Cyan Track A
          label: `A: ${currentStatA.total}`
        },
        {
          y: height - padding - (currentStatB.total / maxVal) * chartHeight,
          color: '#818cf8', // Indigo Track B
          label: `B: ${currentStatB.total}`
        }
      ];

      return {
        points: [
          { d: `M ${pathAPoints.join(' L ')}`, color: '#22d3ee', label: 'Track A Ops' },
          { d: `M ${pathBPoints.join(' L ')}`, color: '#818cf8', label: 'Track B Ops' }
        ],
        maxVal,
        cursorX,
        cursorPoints
      };
    }
  }, [timelineSingle, timelineA, timelineB, currentStepIndex, appMode, isLight]);

  if (points.length === 0) return null;

  return (
    <BentoCard
      id="operations-graph-panel"
      title="Complexity Slope"
      subtitle="Execution history curve mapping step density"
      icon={<AreaChart size={18} />}
      theme={isLight ? 'light' : 'dark'}
      animateHover={false}
      className="w-full"
    >
      <div className="flex flex-col gap-3 font-mono text-[10px] w-full">
        {/* SVG Chart area */}
        <div className="relative h-[120px] w-full mt-1">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 300 120" preserveAspectRatio="none">
            {/* Draw grid lines */}
            <line x1="10" y1="10" x2="290" y2="10" stroke={isLight ? '#e5e7eb' : 'rgba(255,255,255,0.05)'} strokeWidth="1" />
            <line x1="10" y1="60" x2="290" y2="60" stroke={isLight ? '#e5e7eb' : 'rgba(255,255,255,0.05)'} strokeWidth="1" />
            <line x1="10" y1="110" x2="290" y2="110" stroke={isLight ? '#e5e7eb' : 'rgba(255,255,255,0.05)'} strokeWidth="1" />

            {/* Draw data lines */}
            {points.map((p, idx) => (
              <path
                key={idx}
                d={p.d}
                fill="none"
                stroke={p.color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-300"
              />
            ))}

            {/* Vertical slider cursor line */}
            <line
              x1={cursorX}
              y1="5"
              x2={cursorX}
              y2="115"
              stroke={isLight ? '#5b4636' : '#94a3b8'}
              strokeWidth="1.5"
              strokeDasharray="2,3"
            />

            {/* Pulsing indicator dots */}
            {cursorPoints.map((pt, idx) => (
              <g key={idx} className="transition-all duration-300">
                <circle
                  cx={cursorX}
                  cy={pt.y}
                  r="5"
                  fill={pt.color}
                  className="animate-pulse opacity-40"
                />
                <circle
                  cx={cursorX}
                  cy={pt.y}
                  r="3.5"
                  fill={pt.color}
                  stroke={isLight ? '#fff' : '#030712'}
                  strokeWidth="1"
                />
              </g>
            ))}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex justify-between items-center px-1 text-[9px] opacity-70">
          <div className="flex gap-3">
            {points.map((p, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                <span>{p.label}</span>
              </div>
            ))}
          </div>
          <span>Max Ops: {maxVal}</span>
        </div>
      </div>
    </BentoCard>
  );
}
