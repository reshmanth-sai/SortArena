/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, ArrowUpRight, Gauge } from 'lucide-react';
import { AlgorithmType } from '../../types';
import { ALGORITHMS } from '../../algorithms';
import { computeTrace, statAt } from '../../utils/sortTrace';
import { generateUniqueArray } from '../../utils/dataEngine';
import { useReducedMotion } from '../../utils/useReducedMotion';
import { LandingTokens } from './landingTheme';

/** Algorithms offered in the hero, chosen for visually distinct motion. */
const REEL: { id: AlgorithmType; note: string }[] = [
  { id: 'quicksort', note: 'partition around a pivot' },
  { id: 'mergesort', note: 'divide, then merge in order' },
  { id: 'heapsort', note: 'extract the root, sift it down' },
  { id: 'insertionsort', note: 'shift each key into place' },
  { id: 'radixsort', note: 'bucket by digit, twice' },
];

const BAR_COUNT = 20;
const SPEEDS = [1, 2, 4] as const;
const BASE_FRAME_MS = 90;
const HOLD_MS = 1000;

interface LandingHeroDemoProps {
  tokens: LandingTokens;
  onLaunch: (algo: AlgorithmType) => void;
}

/**
 * A real trace running in the hero.
 *
 * This is the product's whole argument, so it is playable rather than
 * decorative: visitors pick an algorithm and a speed before they ever click
 * through to the arena.
 */
export default function LandingHeroDemo({ tokens, onLaunch }: LandingHeroDemoProps) {
  const prefersReducedMotion = useReducedMotion();

  const [reelIndex, setReelIndex] = useState(0);
  const [seed, setSeed] = useState(0);
  const [step, setStep] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(2);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  /** True once the visitor picks an algorithm; stops the reel from rotating away. */
  const [isPinned, setIsPinned] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = REEL[reelIndex];
  const entry = ALGORITHMS[current.id];

  const array = useMemo(
    // eslint-disable-next-line react-hooks/exhaustive-deps
    () => generateUniqueArray(BAR_COUNT, 8, 99),
    [seed],
  );

  const trace = useMemo(() => computeTrace(current.id, array), [current.id, array]);
  const steps = trace.steps;

  useEffect(() => {
    if (prefersReducedMotion) setIsPlaying(false);
  }, [prefersReducedMotion]);

  // Frame driver.
  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    const interval = BASE_FRAME_MS / speed;
    const id = setInterval(() => {
      setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, interval);
    return () => clearInterval(id);
  }, [isPlaying, steps.length, speed]);

  // Hold on the sorted result, then roll a new vector (and algorithm, unless pinned).
  useEffect(() => {
    if (!isPlaying || steps.length === 0 || step < steps.length - 1) return;

    holdTimer.current = setTimeout(() => {
      setStep(0);
      setSeed((s) => s + 1);
      if (!isPinned) setReelIndex((i) => (i + 1) % REEL.length);
    }, HOLD_MS);

    return () => {
      if (holdTimer.current) clearTimeout(holdTimer.current);
    };
  }, [step, steps.length, isPlaying, isPinned]);

  const selectAlgorithm = (index: number) => {
    setIsPinned(true);
    setReelIndex(index);
    setStep(0);
    setSeed((s) => s + 1);
    setIsPlaying(true);
  };

  const snapshot = steps.length > 0 ? steps[Math.min(step, steps.length - 1)] : null;
  const isComplete = steps.length > 0 && step >= steps.length - 1;
  const maxValue = snapshot ? Math.max(...snapshot.array) : 100;

  const barBackground = (idx: number): string => {
    if (!snapshot) return tokens.demo.idle;
    if (isComplete) return tokens.demo.sorted;
    if (snapshot.swapping.includes(idx)) return tokens.demo.swap;
    if (snapshot.pivot === idx) return tokens.demo.pivot;
    if (snapshot.comparing.includes(idx)) return tokens.demo.compare;
    return tokens.demo.idle;
  };

  const isHot = (idx: number): boolean =>
    !!snapshot &&
    !isComplete &&
    (snapshot.swapping.includes(idx) || snapshot.comparing.includes(idx) || snapshot.pivot === idx);

  return (
    <div className={`relative rounded-3xl border p-4 sm:p-5 ${tokens.panel}`} id="hero-demo">
      {/* Algorithm picker — the demo is playable, not decorative */}
      <div className="flex items-center gap-2">
        <div
          className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto"
          role="group"
          aria-label="Choose an algorithm to preview"
        >
          {REEL.map((item, index) => {
            const isActive = index === reelIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectAlgorithm(index)}
                aria-pressed={isActive}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-all ${
                  isActive ? tokens.chip : `${tokens.tile} ${tokens.inkFaint} hover:opacity-80`
                }`}
              >
                {ALGORITHMS[item.id].short}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? 'Pause the preview' : 'Play the preview'}
          className={`shrink-0 flex items-center justify-center h-8 w-8 rounded-lg border cursor-pointer active:scale-95 ${tokens.ctaGhost}`}
        >
          {isPlaying ? <Pause size={13} className="stroke-[2.5]" /> : <Play size={13} className="stroke-[2.5]" />}
        </button>
      </div>

      {/* Bars */}
      <div
        className={`relative mt-3 rounded-2xl border overflow-hidden ${tokens.tile}`}
        role="img"
        aria-label={`Live ${entry.definition.name} visualization, step ${step + 1} of ${steps.length}`}
      >
        <div className={`absolute inset-0 pointer-events-none ${tokens.grid}`} />

        <div className={`relative flex items-center justify-between gap-3 px-4 pt-3 pb-1 ${tokens.inkFaint}`}>
          <div className="min-w-0">
            <div className={`text-[13px] font-bold font-display-sans tracking-tight ${tokens.ink}`}>
              {entry.definition.name}
            </div>
            <div className="text-[10px] font-mono truncate">{current.note}</div>
          </div>
          <div className="text-[10px] font-mono whitespace-nowrap">
            <span className={`font-extrabold ${tokens.accent}`}>{step + 1}</span>
            <span className="opacity-30"> / </span>
            {steps.length}
          </div>
        </div>

        <div className="relative flex items-end justify-center gap-[3px] sm:gap-1.5 h-[190px] sm:h-[240px] px-3 pb-3 pt-2">
          {snapshot?.array.map((value, idx) => (
            <div
              key={snapshot.elementIds?.[idx] ?? idx}
              className="flex-1 min-w-0 rounded-t-md border transition-[height,background] duration-150 ease-out"
              style={{
                height: `${Math.max(6, (value / maxValue) * 100)}%`,
                background: barBackground(idx),
                borderColor: isHot(idx) ? 'transparent' : tokens.demo.idleBorder,
              }}
            />
          ))}
        </div>
      </div>

      {/* Live commentary + counters */}
      <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
        <p className={`text-[11px] font-mono leading-relaxed flex-1 line-clamp-2 ${tokens.inkMuted}`}>
          {isComplete ? 'Sorted. Rolling a fresh vector…' : snapshot?.description}
        </p>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`px-2 py-1.5 rounded-lg border text-[10px] font-mono ${tokens.tile} ${tokens.inkMuted}`}>
            cmp <b className={tokens.accent}>{statAt(trace.stats.compares, step)}</b>
          </span>
          <span className={`px-2 py-1.5 rounded-lg border text-[10px] font-mono ${tokens.tile} ${tokens.inkMuted}`}>
            swap <b className={tokens.accent}>{statAt(trace.stats.swaps, step)}</b>
          </span>

          <span className={`flex items-center gap-1 px-1.5 py-1 rounded-lg border ${tokens.tile}`}>
            <Gauge size={11} className={`stroke-[2.5] ${tokens.inkFaint}`} />
            {SPEEDS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSpeed(option)}
                aria-pressed={speed === option}
                aria-label={`${option} times speed`}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-pointer ${
                  speed === option ? tokens.chip : tokens.inkFaint
                }`}
              >
                {option}×
              </button>
            ))}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onLaunch(current.id)}
        className={`mt-3 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer active:scale-[0.99] ${tokens.ctaGhost}`}
      >
        Open {entry.definition.name} in the arena
        <ArrowUpRight size={14} className="stroke-[2.5]" />
      </button>
    </div>
  );
}
