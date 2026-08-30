/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useTransition } from 'react';
import { Flame, RefreshCw, BarChart3, Info } from 'lucide-react';
import BentoCard from './BentoCard';
import { AlgorithmType } from '../types';
import { algorithmName } from '../algorithms';

interface BenchmarkPanelProps {
  activeAlgorithm: AlgorithmType;
  appMode: 'single' | 'race';
  algoA: AlgorithmType;
  algoB: AlgorithmType;
  theme: 'midnight' | 'washi' | 'nordic' | 'cyberpunk';
}

interface BenchmarkResult {
  size: number;
  timeA: string;
  stepsA: number;
  timeB?: string;
  stepsB?: number;
}

export default function BenchmarkPanel({
  activeAlgorithm,
  appMode,
  algoA,
  algoB,
  theme
}: BenchmarkPanelProps) {
  const isLight = theme === 'washi';
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<BenchmarkResult[] | null>(null);

  const subTextStyle = isLight ? 'text-[#8A7261]' : 'text-slate-400';
  const labelStyle = isLight ? 'text-[#5B4636] font-semibold' : 'text-slate-200 font-semibold';
  const thStyle = `py-2 px-3 text-left font-mono text-[10px] tracking-wider uppercase border-b ${
    isLight ? 'border-[#E8DDD5] text-[#5B4636]' : 'border-white/10 text-slate-400'
  }`;
  const tdStyle = `py-2 px-3 border-b text-xs font-mono font-medium ${
    isLight ? 'border-[#F0EAE3] text-[#5B4636]' : 'border-white/5 text-slate-300'
  }`;

  // Classic high-performance non-generator algorithms for execution speed testing
  const runSortBenchmark = (algoType: AlgorithmType, inputArr: number[]): { timeMs: number; steps: number } => {
    const arr = [...inputArr];
    const n = arr.length;
    let steps = 0;
    
    const start = performance.now();

    if (algoType === 'bubblesort') {
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
          steps++;
          if (arr[j] > arr[j + 1]) {
            const tmp = arr[j];
            arr[j] = arr[j + 1];
            arr[j + 1] = tmp;
            steps++;
          }
        }
      }
    } else if (algoType === 'insertionsort') {
      for (let i = 1; i < n; i++) {
        const key = arr[i];
        let j = i - 1;
        steps++;
        while (j >= 0 && arr[j] > key) {
          arr[j + 1] = arr[j];
          j--;
          steps += 2;
        }
        arr[j + 1] = key;
        steps++;
      }
    } else if (algoType === 'selectionsort') {
      for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
          steps++;
          if (arr[j] < arr[minIdx]) {
            minIdx = j;
          }
        }
        if (minIdx !== i) {
          const tmp = arr[i];
          arr[i] = arr[minIdx];
          arr[minIdx] = tmp;
          steps++;
        }
      }
    } else if (algoType === 'heapsort') {
      const sift = (size: number, root: number) => {
        let largest = root;
        const left = 2 * root + 1;
        const right = 2 * root + 2;
        if (left < size) {
          steps++;
          if (arr[left] > arr[largest]) largest = left;
        }
        if (right < size) {
          steps++;
          if (arr[right] > arr[largest]) largest = right;
        }
        if (largest !== root) {
          const tmp = arr[root];
          arr[root] = arr[largest];
          arr[largest] = tmp;
          steps++;
          sift(size, largest);
        }
      };
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) sift(n, i);
      for (let end = n - 1; end > 0; end--) {
        const tmp = arr[0];
        arr[0] = arr[end];
        arr[end] = tmp;
        steps++;
        sift(end, 0);
      }
    } else if (algoType === 'quicksort') {
      const qsort = (low: number, high: number) => {
        if (low < high) {
          const pivot = arr[high];
          let i = low - 1;
          for (let j = low; j < high; j++) {
            steps++;
            if (arr[j] <= pivot) {
              i++;
              const tmp = arr[i];
              arr[i] = arr[j];
              arr[j] = tmp;
              steps++;
            }
          }
          const tmp = arr[i + 1];
          arr[i + 1] = arr[high];
          arr[high] = tmp;
          steps++;
          const p = i + 1;
          qsort(low, p - 1);
          qsort(p + 1, high);
        }
      };
      qsort(0, n - 1);
    } else if (algoType === 'mergesort') {
      const merge = (low: number, mid: number, high: number) => {
        const left = arr.slice(low, mid + 1);
        const right = arr.slice(mid + 1, high + 1);
        let i = 0, j = 0, k = low;
        while (i < left.length && j < right.length) {
          steps++;
          if (left[i] <= right[j]) {
            arr[k] = left[i];
            i++;
          } else {
            arr[k] = right[j];
            j++;
          }
          k++;
          steps++;
        }
        while (i < left.length) {
          arr[k] = left[i];
          i++;
          k++;
          steps++;
        }
        while (j < right.length) {
          arr[k] = right[j];
          j++;
          k++;
          steps++;
        }
      };
      const msort = (low: number, high: number) => {
        if (low < high) {
          const mid = Math.floor((low + high) / 2);
          msort(low, mid);
          msort(mid + 1, high);
          merge(low, mid, high);
        }
      };
      msort(0, n - 1);
    } else if (algoType === 'countingsort') {
      let maxVal = arr[0] || 0;
      for (let i = 1; i < n; i++) {
        steps++;
        if (arr[i] > maxVal) {
          maxVal = arr[i];
        }
      }
      const count = new Array(maxVal + 1).fill(0);
      for (let i = 0; i < n; i++) {
        count[arr[i]]++;
        steps++;
      }
      let idx = 0;
      for (let i = 0; i <= maxVal; i++) {
        while (count[i] > 0) {
          arr[idx++] = i;
          count[i]--;
          steps++;
        }
      }
    } else if (algoType === 'radixsort') {
      let maxVal = arr[0] || 0;
      for (let i = 1; i < n; i++) {
        steps++;
        if (arr[i] > maxVal) {
          maxVal = arr[i];
        }
      }
      const countingSortForRadix = (exp: number) => {
        const output = new Array(n).fill(0);
        const count = new Array(10).fill(0);
        for (let i = 0; i < n; i++) {
          const digit = Math.floor(arr[i] / exp) % 10;
          count[digit]++;
          steps++;
        }
        for (let i = 1; i < 10; i++) {
          count[i] += count[i - 1];
        }
        for (let i = n - 1; i >= 0; i--) {
          const digit = Math.floor(arr[i] / exp) % 10;
          output[count[digit] - 1] = arr[i];
          count[digit]--;
          steps++;
        }
        for (let i = 0; i < n; i++) {
          arr[i] = output[i];
          steps++;
        }
      };
      for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
        countingSortForRadix(exp);
      }
    }


    const end = performance.now();
    return {
      // Return accurate averaged speeds by doing iterations on larger sets, or pure performance diff
      timeMs: Number((end - start).toFixed(4)),
      steps
    };
  };

  const executeBenchmark = () => {
    startTransition(() => {
      const sizes = [50, 100, 200];
      const newResults: BenchmarkResult[] = [];

      sizes.forEach((size) => {
        // Generate uniform random array
        const randomArray = Array.from({ length: size }, () => Math.floor(Math.random() * 500) + 1);

        if (appMode === 'single') {
          // Heat up iteration pass
          runSortBenchmark(activeAlgorithm, randomArray);
          
          // Averaged run for stability
          let totalTime = 0;
          let totalSteps = 0;
          const iterations = 100;
          for (let k = 0; k < iterations; k++) {
            const res = runSortBenchmark(activeAlgorithm, [...randomArray]);
            totalTime += res.timeMs;
            totalSteps = res.steps; // steps count is static per input
          }

          newResults.push({
            size,
            timeA: (totalTime / iterations).toFixed(4),
            stepsA: totalSteps
          });
        } else {
          // Heat up track keys
          runSortBenchmark(algoA, randomArray);
          runSortBenchmark(algoB, randomArray);

          let totalTimeA = 0;
          let totalTimeB = 0;
          let stepsA = 0;
          let stepsB = 0;
          const iterations = 100;

          for (let k = 0; k < iterations; k++) {
            const resA = runSortBenchmark(algoA, [...randomArray]);
            const resB = runSortBenchmark(algoB, [...randomArray]);
            totalTimeA += resA.timeMs;
            totalTimeB += resB.timeMs;
            stepsA = resA.steps;
            stepsB = resB.steps;
          }

          newResults.push({
            size,
            timeA: (totalTimeA / iterations).toFixed(4),
            stepsA,
            timeB: (totalTimeB / iterations).toFixed(4),
            stepsB
          });
        }
      });

      setResults(newResults);
    });
  };

  const getAlgoLabel = (type: AlgorithmType) => algorithmName(type);

  return (
    <BentoCard
      id="benchmark-panel-card"
      theme={isLight ? 'light' : 'dark'}
      title="Performance Benchmarking Table"
      subtitle="Verify exact runtime speeds and instruction steps under distinct scale-up vectors"
      icon={<Flame size={18} />}
      animateHover={false}
      className="w-full mt-4"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono opacity-70">
            {appMode === 'single' ? (
              <span>Target: <strong className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'}>{getAlgoLabel(activeAlgorithm)}</strong></span>
            ) : (
              <span>Comparing: <strong className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'}>{getAlgoLabel(algoA)}</strong> vs <strong className="text-rose-400">{getAlgoLabel(algoB)}</strong></span>
            )}
          </span>

          <button
            id="run-benchmark-btn"
            onClick={executeBenchmark}
            disabled={isPending}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all duration-300 ${
              isPending
                ? 'opacity-50 cursor-not-allowed'
                : isLight
                ? 'bg-[#B36A42] text-white hover:bg-[#975532]'
                : 'bg-cyan-500 text-black hover:bg-cyan-400'
            }`}
          >
            {isPending ? (
              <RefreshCw size={12} className="animate-spin" />
            ) : (
              <BarChart3 size={12} />
            )}
            {isPending ? 'Benchmarking...' : 'Run Benchmark'}
          </button>
        </div>

        {results ? (
          <div className="overflow-x-auto rounded-lg border dark:border-white/10 border-black/10">
            <table className="w-full border-collapse">
              <thead>
                <tr className={isLight ? 'bg-[#FAF8F5]' : 'bg-white/5'}>
                  <th className={thStyle}>Array Size</th>
                  <th className={thStyle}>
                    {appMode === 'single' ? 'Avg Run Time' : `${getAlgoLabel(algoA)} (Time)`}
                  </th>
                  <th className={thStyle}>
                    {appMode === 'single' ? 'Comparison Steps' : `${getAlgoLabel(algoA)} (Steps)`}
                  </th>
                  {appMode === 'race' && (
                    <>
                      <th className={thStyle}>{getAlgoLabel(algoB)} (Time)</th>
                      <th className={thStyle}>{getAlgoLabel(algoB)} (Steps)</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {results.map((r, index) => {
                  const isAWinning = r.timeB ? parseFloat(r.timeA) < parseFloat(r.timeB) : true;
                  return (
                    <tr
                      key={index}
                      className={isLight ? 'hover:bg-[#FCFAFC]' : 'hover:bg-white/[0.02]'}
                    >
                      <td className={tdStyle}>
                        <span className="font-bold text-gray-400 font-mono">{r.size} vars</span>
                      </td>
                      <td className={tdStyle}>
                        <span className={appMode === 'race' && isAWinning ? 'text-emerald-400 font-semibold' : ''}>
                          {r.timeA} ms
                        </span>
                      </td>
                      <td className={tdStyle}>{r.stepsA.toLocaleString()}</td>
                      {appMode === 'race' && r.timeB !== undefined && r.stepsB !== undefined && (
                        <>
                          <td className={tdStyle}>
                            <span className={!isAWinning ? 'text-emerald-400 font-semibold' : ''}>
                              {r.timeB} ms
                            </span>
                          </td>
                          <td className={tdStyle}>{r.stepsB.toLocaleString()}</td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={`p-4 rounded-lg border border-dashed text-center flex flex-col items-center gap-2 ${
            isLight ? 'bg-[#FCFAF7] border-[#E8DDD5]' : 'bg-white/[0.01] border-white/5'
          }`}>
            <Info size={20} className={isLight ? 'text-[#B36A42]' : 'text-cyan-400'} />
            <span className={`text-xs ${subTextStyle}`}>
              Click "Run Benchmark" to execute deep multi-scale run trials (50, 100, and 200 elements) and compare exact operational speeds.
            </span>
          </div>
        )}
      </div>
    </BentoCard>
  );
}
