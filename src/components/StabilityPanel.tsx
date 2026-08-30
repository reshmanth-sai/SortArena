/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Scale, Check, X, Sparkles } from 'lucide-react';
import BentoCard from './BentoCard';

interface StabilityPanelProps {
  /** The vector as the user supplied it. */
  initialArray: number[];
  /** The vector at the frame currently on screen. */
  currentArray: number[];
  /** Stable per-element keys for the current frame. */
  currentIds: string[] | undefined;
  /** elementId → 'a' | 'b' | … for values that occur more than once. */
  duplicateTags: Record<string, string>;
  /** True once the trace has played to its final frame. */
  isComplete: boolean;
  /** Whether equal keys actually survived in order (null until judgeable). */
  observedStable: boolean | null;
  /** What the algorithm claims about itself. */
  algorithmIsStable: boolean;
  algorithmName: string;
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
  /** Loads a vector that contains duplicates, so there is something to watch. */
  onLoadDuplicates: () => void;
}

/**
 * Makes stability observable.
 *
 * Equal keys are tagged a, b, c… in input order. If the tags still read in
 * alphabetical order at the end, the algorithm preserved the relative order of
 * equal elements; if they are scrambled, it did not.
 */
export default function StabilityPanel({
  initialArray,
  currentArray,
  currentIds,
  duplicateTags,
  isComplete,
  observedStable,
  algorithmIsStable,
  algorithmName,
  theme,
  onLoadDuplicates,
}: StabilityPanelProps) {
  const isLight = theme === 'washi';
  const hasDuplicates = Object.keys(duplicateTags).length > 0;

  const mutedStyle = isLight ? 'text-[#8A7261]' : 'text-slate-400';
  const tileStyle = isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5';
  const plainChip = isLight
    ? 'bg-[#FFFDF9] border-[#E8DDD5] text-[#A2907E]'
    : 'bg-black/20 border-white/5 text-slate-500';
  const taggedChip = isLight
    ? 'bg-[#B36A42]/10 border-[#B36A42]/30 text-[#8D4A27]'
    : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300';

  const renderRow = (values: number[], ids: string[] | undefined, label: string) => (
    <div className="flex flex-col gap-1.5">
      <span className={`text-[9px] font-mono uppercase tracking-wider ${mutedStyle}`}>{label}</span>
      <div className="flex flex-wrap gap-1">
        {values.map((value, idx) => {
          const id = ids?.[idx];
          const tag = id ? duplicateTags[id] : undefined;
          return (
            <span
              key={`${label}-${id ?? idx}`}
              className={`px-2 py-1 rounded-lg border text-[11px] font-mono leading-none ${
                tag ? `font-bold ${taggedChip}` : plainChip
              }`}
            >
              {value}
              {tag && <sub className="ml-0.5 text-[9px] opacity-80">{tag}</sub>}
            </span>
          );
        })}
      </div>
    </div>
  );

  const initialIds = initialArray.map((_, idx) => `el-${idx}`);

  return (
    <BentoCard
      id="stability-panel"
      title="Stability Check"
      subtitle="Do equal keys keep their original order?"
      icon={<Scale size={18} />}
      animateHover={false}
      className="w-full transition-all duration-700 ease-in-out"
      theme={isLight ? 'light' : 'dark'}
      headerAction={
        <span
          className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-mono font-bold uppercase tracking-wider ${
            algorithmIsStable
              ? isLight
                ? 'bg-[#7A9277]/15 border-[#7A9277]/30 text-[#5A7157]'
                : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
              : isLight
                ? 'bg-[#D78B95]/15 border-[#D78B95]/30 text-[#9E4D58]'
                : 'bg-rose-500/10 border-rose-500/25 text-rose-400'
          }`}
        >
          {algorithmIsStable ? 'stable' : 'unstable'}
        </span>
      }
    >
      {!hasDuplicates ? (
        <div className={`rounded-xl p-4 border flex flex-col items-start gap-3 ${tileStyle}`}>
          <p className={`text-[11px] font-mono leading-relaxed ${mutedStyle}`}>
            Stability is only observable when two elements share a key. This vector has no repeats, so
            there is nothing to reorder.
          </p>
          <button
            type="button"
            onClick={onLoadDuplicates}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[11px] font-semibold cursor-pointer active:scale-95 transition-all ${
              isLight
                ? 'bg-[#FFFDF9] border-[#E8DDD5] text-[#5B4636] hover:bg-[#F5EFE8]'
                : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Sparkles size={12} className="stroke-[2.5]" />
            Load a vector with duplicates
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {renderRow(initialArray, initialIds, 'Input order')}
          {renderRow(currentArray, currentIds, isComplete ? 'Final order' : 'Current frame')}

          <div
            className={`rounded-xl p-3 border text-[11px] leading-relaxed font-mono flex items-start gap-2.5 ${tileStyle} ${mutedStyle}`}
          >
            {isComplete && observedStable !== null ? (
              <>
                {observedStable ? (
                  <Check size={14} className={`mt-0.5 shrink-0 stroke-[3] ${isLight ? 'text-[#5A7157]' : 'text-emerald-400'}`} />
                ) : (
                  <X size={14} className={`mt-0.5 shrink-0 stroke-[3] ${isLight ? 'text-[#9E4D58]' : 'text-rose-400'}`} />
                )}
                <span>
                  {observedStable
                    ? algorithmIsStable
                      ? `The tags still read in alphabetical order. ${algorithmName} is stable, so that holds for every input, not just this one.`
                      : `The tags happen to have survived on this vector — but ${algorithmName} is not stable, so nothing guarantees it. Reshuffle and watch it break.`
                    : `The tags came out scrambled: ${algorithmName} moved equal elements past each other. That is exactly what "unstable" costs you.`}
                </span>
              </>
            ) : (
              <span>
                Watch the subscripts. If they still read a, b, c inside each value group when the trace
                finishes, the sort was stable on this input.
              </span>
            )}
          </div>
        </div>
      )}
    </BentoCard>
  );
}
