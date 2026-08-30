/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Cpu, Compass, Info } from 'lucide-react';
import BentoCard from './BentoCard';
import { AlgorithmType } from '../types';

interface TelemetryPanelProps {
  appMode: 'single' | 'race';
  activeAlgorithm: AlgorithmType;
  algoA: AlgorithmType;
  algoB: AlgorithmType;
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
}

interface ComplexityData {
  id: AlgorithmType;
  name: string;
  worst: string;
  average: string;
  best: string;
  space: string;
  spaceBadge: string;
  spaceSeverity: 'green' | 'amber' | 'blue';
  description: string;
}

interface ComplexityExplanations {
  average: string;
  worst: string;
  space: string;
}

const COMPLEXITY_EXPLANATIONS: Record<AlgorithmType, ComplexityExplanations> = {
  quicksort: {
    average: "Averages log(n) partition depth with O(n) comparison work per level when pivots are reasonably balanced.",
    worst: "Hits O(n²) if pivots are consistently the smallest/largest elements, cascading the recursion tree to depth n.",
    space: "Requires log(n) auxiliary call stack space to manage sorting context inside recursive stack runs."
  },
  mergesort: {
    average: "Guarantees log(n) subdivision splits with linear O(n) merging work on every recursion tier.",
    worst: "Guaranteed O(n log n) because splits are strictly binary and independent of element values or positions.",
    space: "Allocates a temporary auxiliary workspace array of size n to reconstruct sorted portions."
  },
  heapsort: {
    average: "Builds the max-heap in O(n), then performs n extractions that each sift a leaf value back down O(log n) levels.",
    worst: "Guaranteed O(n log n): heap depth is log n regardless of input order, so there is no arrangement that degrades it.",
    space: "Reshapes the array into a heap in-place; only the recursive sift-down frames use extra room."
  },
  bubblesort: {
    average: "Requires nested loops to bubble subsequent out-of-order elements, averaging n*(n-1)/4 operations.",
    worst: "Requires comparisons and swaps on every pass when elements are ordered in inverse order.",
    space: "Mutates standard indices directly in-place without copying or allocating any supplemental memory."
  },
  insertionsort: {
    average: "Compares each scanned item with preceding elements, shifting values backward with O(n²) average operations.",
    worst: "Forces a full backward sweep on every item when sorting a strictly reversed array.",
    space: "Sorts directly inside the existing bounds of the source array, reserving O(1) supplementary slots."
  },
  selectionsort: {
    average: "Scans remaining sub-ranges fully to identify the absolute minimum value, executing dual loops uniformly.",
    worst: "Always executes identical matching loops with no early termination check on sorted segments.",
    space: "Retains only tracking index pointers to address current minimum boundaries."
  },
  countingsort: {
    average: "Runs in linear time by calculating element counts and reconstructing position mappings, independent of ordering.",
    worst: "Maintains O(n + k) complexity, where k is the maximum element range, degrading if k is extremely large.",
    space: "Requires O(k) temporary count tracking registers plus O(n) auxiliary output buffering arrays."
  },
  radixsort: {
    average: "Processes numbers digit-by-digit from least to most significant, running counting sort sub-passes.",
    worst: "Maintains O(d * (n + k)) time, where d is key digits (keys lengths) and k is radix size (typically 10).",
    space: "Allocates O(n + k) buffers to partition and gather elements during each counting digit run."
  }
};

const COMPLEXITY_MAP: Record<AlgorithmType, ComplexityData> = {
  quicksort: {
    id: 'quicksort',
    name: 'Quick Sort',
    worst: 'O(n²)',
    average: 'O(n log n)',
    best: 'O(n log n)',
    space: 'O(log n)',
    spaceBadge: 'O(log n) Space',
    spaceSeverity: 'blue',
    description: 'Highly efficient divide-and-conquer strategy, but susceptible to O(n²) stack degradation with poor pivots.'
  },
  mergesort: {
    id: 'mergesort',
    name: 'Merge Sort',
    worst: 'O(n log n)',
    average: 'O(n log n)',
    best: 'O(n log n)',
    space: 'O(n)',
    spaceBadge: 'O(n) Aux Space',
    spaceSeverity: 'amber',
    description: 'Guarantees uniform performance and absolute stability at the cost of O(n) auxiliary frame storage.'
  },
  heapsort: {
    id: 'heapsort',
    name: 'Heap Sort',
    worst: 'O(n log n)',
    average: 'O(n log n)',
    best: 'O(n log n)',
    space: 'O(1)',
    spaceBadge: 'O(1) In-Place',
    spaceSeverity: 'green',
    description: 'The only sort here that is both O(n log n) in the worst case and O(1) in memory — paid for with unstable output and poor cache locality.'
  },
  bubblesort: {
    id: 'bubblesort',
    name: 'Bubble Sort',
    worst: 'O(n²)',
    average: 'O(n²)',
    best: 'O(n)',
    space: 'O(1)',
    spaceBadge: 'O(1) In-Place',
    spaceSeverity: 'green',
    description: 'Slower quadratic sorting that operates entirely in-place by cascading adjacent element exchanges.'
  },
  insertionsort: {
    id: 'insertionsort',
    name: 'Insertion Sort',
    worst: 'O(n²)',
    average: 'O(n²)',
    best: 'O(n)',
    space: 'O(1)',
    spaceBadge: 'O(1) In-Place',
    spaceSeverity: 'green',
    description: 'Highly competitive and stable on small and mostly pre-sorted lists with adaptive insertion sweeps.'
  },
  selectionsort: {
    id: 'selectionsort',
    name: 'Selection Sort',
    worst: 'O(n²)',
    average: 'O(n²)',
    best: 'O(n²)',
    space: 'O(1)',
    spaceBadge: 'O(1) In-Place',
    spaceSeverity: 'green',
    description: 'Predictable and stable swap counts regardless of array configuration; always makes exactly O(n) swaps.'
  },
  countingsort: {
    id: 'countingsort',
    name: 'Counting Sort',
    worst: 'O(n + k)',
    average: 'O(n + k)',
    best: 'O(n + k)',
    space: 'O(n + k)',
    spaceBadge: 'O(n + k) Space',
    spaceSeverity: 'amber',
    description: 'Non-comparison integer sorting that records occurrences of values to map positions in O(n + k) time.'
  },
  radixsort: {
    id: 'radixsort',
    name: 'Radix Sort',
    worst: 'O(d * (n + k))',
    average: 'O(d * (n + k))',
    best: 'O(d * (n + k))',
    space: 'O(n + k)',
    spaceBadge: 'O(n + k) Space',
    spaceSeverity: 'amber',
    description: 'Stable, non-comparison digit-by-digit distribution sort that maps keys recursively inside positional bins.'
  }
};

export default function TelemetryPanel({
  appMode,
  activeAlgorithm,
  algoA,
  algoB,
  theme
}: TelemetryPanelProps) {
  const isLight = theme === 'washi';

  const subTextStyle = isLight ? 'text-[#8A7261]' : 'text-slate-400';
  const labelStyle = isLight ? 'text-[#5B4636] font-medium' : 'text-slate-300';
  const valueColor = isLight ? 'text-[#B36A42]' : 'text-cyan-400';

  // Micro-Tooltip component for displaying short, plain-English popovers
  const Tooltip = ({ text, align = 'center' }: { text: string; align?: 'left' | 'center' | 'right' }) => {
    const isRight = align === 'right';
    const isLeft = align === 'left';

    return (
      <span className="group relative inline-flex items-center ml-1 cursor-help select-none align-middle">
        <Info size={11} className={`opacity-50 hover:opacity-100 transition-opacity ${isLight ? 'text-[#B36A42]' : 'text-cyan-400'}`} />
        <span className={`absolute bottom-full mb-2 w-52 p-2 rounded-lg border text-[10px] uppercase-none font-sans font-normal leading-normal opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-250 z-50 shadow-xl text-center pointer-events-none ${
          isRight 
            ? 'right-0 origin-bottom-right' 
            : isLeft 
            ? 'left-0 origin-bottom-left' 
            : 'left-1/2 -translate-x-1/2 origin-bottom'
        } ${
          isLight 
            ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636]' 
            : 'bg-[#0E131F] border-white/15 text-slate-100'
        }`}>
          {text}
          <span className={`absolute top-full border-[5px] border-transparent ${
            isRight 
              ? 'right-[4px]' 
              : isLeft 
              ? 'left-[4px]' 
              : 'left-1/2 -translate-x-1/2'
          } ${
            isLight ? 'border-t-[#FAF8F5]' : 'border-t-[#0E131F]'
          }`} />
        </span>
      </span>
    );
  };

  // Space badge styles helper
  const getBadgeClasses = (severity: 'green' | 'amber' | 'blue') => {
    if (severity === 'green') {
      return isLight
        ? 'bg-[#EBF7EE] text-[#1E5C2D] border-[#C8EFCF]'
        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    } else if (severity === 'blue') {
      return isLight
        ? 'bg-[#EEF6FC] text-[#1B4E79] border-[#D2E7F7]'
        : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
    } else {
      return isLight
        ? 'bg-[#FFF9EB] text-[#694E1B] border-[#FCE6BD]'
        : 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
  };

  const renderSingleComplexity = (data: ComplexityData) => {
    const explanation = COMPLEXITY_EXPLANATIONS[data.id];
    return (
      <div className="flex flex-col gap-4 animate-fade-in" id={`telemetry-${data.id}`}>
        {/* Main Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          {/* Average Case */}
          <div className={`p-3 rounded-lg border flex flex-col justify-between ${
            isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'
          }`}>
            <span className="text-[9px] uppercase tracking-wider font-mono opacity-65 flex items-center gap-0.5">
              Avg Time
            </span>
            <span className={`text-sm sm:text-base font-mono font-bold mt-1 ${valueColor} flex items-center justify-between`}>
              {data.average}
              <Tooltip text={explanation.average} />
            </span>
          </div>

          {/* Worst Case */}
          <div className={`p-3 rounded-lg border flex flex-col justify-between ${
            isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'
          }`}>
            <span className="text-[9px] uppercase tracking-wider font-mono opacity-65 flex items-center gap-0.5">
              Worst Time
            </span>
            <span className="text-sm sm:text-base font-mono font-bold mt-1 text-rose-500 flex items-center justify-between">
              {data.worst}
              <Tooltip text={explanation.worst} />
            </span>
          </div>

          {/* Space Complexity */}
          <div className={`p-3 rounded-lg border flex flex-col justify-between ${
            isLight ? 'bg-[#FAF8F5] border-[#E8DDD5]' : 'bg-white/[0.02] border-white/5'
          }`}>
            <span className="text-[9px] uppercase tracking-wider font-mono opacity-65 flex items-center gap-0.5">
              Aux Space
            </span>
            <div className="mt-1 flex items-center justify-between">
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${getBadgeClasses(data.spaceSeverity)}`}>
                {data.space}
              </span>
              <Tooltip text={explanation.space} align="right" />
            </div>
          </div>
        </div>

        {/* Detailed Info Card */}
        <div className={`p-3 rounded-lg border text-xs leading-relaxed font-sans ${
          isLight ? 'bg-[#FCFAF7] border-[#E8DDD5]' : 'bg-white/[0.01] border-white/5'
        }`}>
          <div className="flex items-center gap-1.5 font-medium mb-1.5">
            <Compass size={13} className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'} />
            <span className={labelStyle}>Behavioral Assessment</span>
          </div>
          <span className={subTextStyle}>{data.description}</span>
        </div>
      </div>
    );
  };

  const renderRaceComparison = (dataA: ComplexityData, dataB: ComplexityData) => {
    const expA = COMPLEXITY_EXPLANATIONS[dataA.id];
    const expB = COMPLEXITY_EXPLANATIONS[dataB.id];

    return (
      <div className="flex flex-col gap-4 animate-fade-in" id="telemetry-race-grid">
        <div className="grid grid-cols-2 gap-4">
          {/* Track A Complexity */}
          <div className="flex flex-col gap-2">
            <div className={`text-[10px] font-mono px-2 py-1 rounded border inline-self-start font-semibold flex items-center justify-between ${
              isLight ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636]' : 'bg-white/5 border-white/10 text-cyan-400'
            }`}>
              <span>TRACK A: {dataA.name}</span>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs p-2 rounded bg-black/5 dark:bg-white/[0.01] border border-transparent dark:border-white/[0.02]">
                <span className="font-mono text-[10px] opacity-65 flex items-center gap-0.5">Avg Comp:</span>
                <span className={`font-mono font-bold ${valueColor} flex items-center gap-1`}>
                  {dataA.average}
                  <Tooltip text={expA.average} />
                </span>
              </div>
              <div className="flex justify-between items-center text-xs p-2 rounded bg-black/5 dark:bg-white/[0.01] border border-transparent dark:border-white/[0.02]">
                <span className="font-mono text-[10px] opacity-65 flex items-center gap-0.5">Worst:</span>
                <span className="font-mono font-bold text-rose-500 flex items-center gap-1">
                  {dataA.worst}
                  <Tooltip text={expA.worst} />
                </span>
              </div>
              <div className="flex justify-between items-center text-xs p-2 rounded bg-black/5 dark:bg-white/[0.01] border border-transparent dark:border-white/[0.02]">
                <span className="font-mono text-[10px] opacity-65 flex items-center gap-0.5">Space:</span>
                <span className="font-mono flex items-center gap-1">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] border ${getBadgeClasses(dataA.spaceSeverity)}`}>
                    {dataA.space}
                  </span>
                  <Tooltip text={expA.space} />
                </span>
              </div>
            </div>
          </div>

          {/* Track B Complexity */}
          <div className="flex flex-col gap-2">
            <div className={`text-[10px] font-mono px-2 py-1 rounded border inline-self-start font-semibold flex items-center justify-between ${
              isLight ? 'bg-[#FAF8F5] border-[#E8DDD5] text-[#5B4636]' : 'bg-white/5 border-white/10 text-amber-400'
            }`}>
              <span>TRACK B: {dataB.name}</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs p-2 rounded bg-black/5 dark:bg-white/[0.01] border border-transparent dark:border-white/[0.02]">
                <span className="font-mono text-[10px] opacity-65 flex items-center gap-0.5">Avg Comp:</span>
                <span className={`font-mono font-bold ${isLight ? 'text-[#B36A42]' : 'text-cyan-400'} flex items-center gap-1`}>
                  {dataB.average}
                  <Tooltip text={expB.average} align="right" />
                </span>
              </div>
              <div className="flex justify-between items-center text-xs p-2 rounded bg-black/5 dark:bg-white/[0.01] border border-transparent dark:border-white/[0.02]">
                <span className="font-mono text-[10px] opacity-65 flex items-center gap-0.5">Worst:</span>
                <span className="font-mono font-bold text-rose-500 flex items-center gap-1">
                  {dataB.worst}
                  <Tooltip text={expB.worst} align="right" />
                </span>
              </div>
              <div className="flex justify-between items-center text-xs p-2 rounded bg-black/5 dark:bg-white/[0.01] border border-transparent dark:border-white/[0.02]">
                <span className="font-mono text-[10px] opacity-65 flex items-center gap-0.5">Space:</span>
                <span className="font-mono flex items-center gap-1">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] border ${getBadgeClasses(dataB.spaceSeverity)}`}>
                    {dataB.space}
                  </span>
                  <Tooltip text={expB.space} align="right" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Competitive brief */}
        <div className={`p-2.5 rounded border text-[10px] font-mono text-center ${
          isLight ? 'bg-[#FCFAF7] border-[#E8DDD5]' : 'bg-white/[0.01] border-white/5'
        }`}>
          <span className={subTextStyle}>
            {dataA.spaceSeverity === 'green' && dataB.spaceSeverity !== 'green' ? (
              `💡 Efficiency Tip: ${dataA.name} is significantly friendlier on runtime stack overhead than ${dataB.name}.`
            ) : dataB.spaceSeverity === 'green' && dataA.spaceSeverity !== 'green' ? (
              `💡 Efficiency Tip: ${dataB.name} is significantly friendlier on runtime stack overhead than ${dataA.name}.`
            ) : dataA.worst === 'O(n log n)' && dataB.worst !== 'O(n log n)' ? (
              `🚀 Efficiency Tip: ${dataA.name} guarantees a strict O(n log n) bound, protecting against quadratic degradation.`
            ) : dataB.worst === 'O(n log n)' && dataA.worst !== 'O(n log n)' ? (
              `🚀 Efficiency Tip: ${dataB.name} guarantees a strict O(n log n) bound, protecting against quadratic degradation.`
            ) : (
              `🔍 Both selected sweep generators operate in distinct, contrasting performance realms.`
            )}
          </span>
        </div>
      </div>
    );
  };

  const activeData = COMPLEXITY_MAP[activeAlgorithm];
  const dataA = COMPLEXITY_MAP[algoA];
  const dataB = COMPLEXITY_MAP[algoB];

  return (
    <BentoCard
      id="telemetry-panel-card"
      theme={isLight ? 'light' : 'dark'}
      title={appMode === 'single' ? "Algorithm Blueprint" : "Performance Battlecard"}
      subtitle={appMode === 'single' ? "Asymptotic complexity profile and resource footprint" : "Comparative structural complexity profiles"}
      icon={<Cpu size={18} />}
      animateHover={false}
      className="w-full"
    >
      <div className="flex flex-col gap-4">
        {appMode === 'single' ? renderSingleComplexity(activeData) : renderRaceComparison(dataA, dataB)}
      </div>
    </BentoCard>
  );
}
