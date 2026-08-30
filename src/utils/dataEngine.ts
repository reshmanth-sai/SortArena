/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlgorithmType } from '../types';

/** Values accepted from the custom-vector input. */
export const MIN_VALUE = 1;
export const MAX_VALUE = 499;

/**
 * Hard ceiling on how many elements a custom vector (pasted, or from a
 * `?vector=` share link) can contribute. Without this, a several-thousand-
 * element vector fed to an O(n²) generator builds millions of frames
 * synchronously on the first render, freezing the tab.
 */
export const MAX_VECTOR_LENGTH = 300;

/**
 * Generates an array of unique random integers using a Fisher-Yates shuffle.
 * Uniqueness keeps the default view unambiguous; duplicates arrive through the
 * presets and the custom-vector input, both of which preserve them.
 */
export function generateUniqueArray(size: number, min: number, max: number): number[] {
  const range = max - min + 1;
  const targetSize = Math.max(3, Math.min(size, range));

  const pool: number[] = [];
  for (let i = min; i <= max; i++) {
    pool.push(i);
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = pool[i];
    pool[i] = pool[j];
    pool[j] = temp;
  }

  return pool.slice(0, targetSize);
}

/**
 * Parses a comma-separated custom vector.
 *
 * Duplicates are deliberately preserved: without equal keys there is no way to
 * observe stability, which is the whole point of half the roster.
 * Returns null when fewer than three usable numbers are present.
 */
export function parseCustomInput(input: string): number[] | null {
  if (!input || !input.trim()) return null;

  const parsed = input
    .split(',')
    .map((part) => parseInt(part.trim(), 10))
    .filter((val) => !isNaN(val) && val >= MIN_VALUE && val <= MAX_VALUE)
    .slice(0, MAX_VECTOR_LENGTH);

  if (parsed.length < 3) return null;
  return parsed;
}

/* ────────────────────────────── Presets ────────────────────────────── */

export interface PresetDefinition {
  id: string;
  label: string;
  /** Tooltip explaining what the shape is good for. */
  hint: string;
  /** Returns null for "regenerate a fresh random vector". */
  build: (size: number) => number[] | null;
}

export const PRESETS: PresetDefinition[] = [
  {
    id: 'random',
    label: 'Random',
    hint: 'A fresh shuffled vector of distinct values.',
    build: () => null,
  },
  {
    id: 'sorted',
    label: 'Sorted',
    hint: 'Already ascending — the best case for Insertion and Bubble, the worst for QuickSort.',
    build: (size) => Array.from({ length: size }, (_, i) => 10 + i * 3),
  },
  {
    id: 'reversed',
    label: 'Reversed',
    hint: 'Strictly descending — maximum inversions for every comparison sort.',
    build: (size) => Array.from({ length: size }, (_, i) => 10 + (size - i) * 3),
  },
  {
    id: 'nearlysorted',
    label: 'Nearly Sorted',
    hint: 'Ascending with one transposition — where adaptive sorts shine.',
    build: (size) => {
      const arr = Array.from({ length: size }, (_, i) => 10 + i * 3);
      if (arr.length > 3) {
        const temp = arr[2];
        arr[2] = arr[3];
        arr[3] = temp;
      }
      return arr;
    },
  },
  {
    id: 'fewunique',
    label: 'Few Unique',
    hint: 'Three repeating values — the clearest way to watch stability hold or break.',
    build: (size) => Array.from({ length: size }, (_, i) => 10 + (i % 3) * 15),
  },
  {
    id: 'allequal',
    label: 'All Equal',
    hint: 'Every key identical — the degenerate case that separates good partitioning from bad.',
    build: (size) => Array.from({ length: size }, () => 50),
  },
  {
    id: 'sawtooth',
    label: 'Sawtooth',
    hint: 'Three ascending runs — cheap for merge-based sorts to stitch together.',
    build: (size) => {
      const segments = 3;
      const segmentSize = Math.ceil(size / segments);
      return Array.from({ length: size }, (_, i) => {
        const segmentIndex = Math.floor(i / segmentSize);
        return 15 + (i % segmentSize) * 8 + segmentIndex * 4;
      });
    },
  },
  {
    id: 'pyramid',
    label: 'Pyramid',
    hint: 'Symmetric rise and fall around a single peak.',
    build: (size) => {
      const mid = Math.floor(size / 2);
      return Array.from({ length: size }, (_, i) => 95 - Math.abs(i - mid) * 5);
    },
  },
  {
    id: 'doublepeak',
    label: 'Double Peak',
    hint: 'Two mirrored hills, so every value appears more than once.',
    build: (size) => {
      const halfSize = Math.floor(size / 2);
      return Array.from({ length: size }, (_, i) => {
        const isSecondHalf = i >= halfSize;
        const subIdx = isSecondHalf ? i - halfSize : i;
        const subLength = isSecondHalf ? size - halfSize : halfSize;
        const mid = Math.floor(subLength / 2);
        return 85 - Math.abs(subIdx - mid) * 7;
      });
    },
  },
];

/* ─────────────────────────── Worst cases ─────────────────────────── */

export interface WorstCase {
  /** Short name for the shape being loaded. */
  label: string;
  /** Why this particular arrangement is the hard one. */
  why: string;
  build: (size: number) => number[];
}

const sortedAscending = (size: number) => Array.from({ length: size }, (_, i) => 10 + i * 3);
const strictlyDescending = (size: number) => Array.from({ length: size }, (_, i) => 10 + (size - i) * 3);

/**
 * The input that makes each algorithm work hardest — or, for the algorithms
 * whose cost does not depend on the input, the arrangement that best
 * demonstrates that indifference.
 */
export const WORST_CASES: Record<AlgorithmType, WorstCase> = {
  quicksort: {
    label: 'Sorted ascending',
    why: 'With a last-element pivot, an already-sorted array never splits: every partition peels off exactly one element, so the recursion goes n deep and the cost collapses to O(n²).',
    build: sortedAscending,
  },
  mergesort: {
    label: 'Strictly descending',
    why: 'Merge Sort barely notices. The splits are positional, not value-based, so this costs the same O(n log n) as any other arrangement — compare the counter against QuickSort on the same vector.',
    build: strictlyDescending,
  },
  heapsort: {
    label: 'Sorted ascending',
    why: 'Sorted input is the least heap-like arrangement, so the build phase does maximum sifting — and it still finishes in O(n log n). Heap Sort has no input that degrades it.',
    build: sortedAscending,
  },
  insertionsort: {
    label: 'Strictly descending',
    why: 'Every key is smaller than everything before it, so each insertion shifts the entire sorted prefix — n²/2 moves, the exact opposite of its O(n) best case.',
    build: strictlyDescending,
  },
  selectionsort: {
    label: 'Strictly descending',
    why: 'Watch the compare counter, then shuffle and watch it land on the same number. Selection Sort scans the full unsorted region every pass no matter what the data looks like.',
    build: strictlyDescending,
  },
  bubblesort: {
    label: 'Strictly descending',
    why: 'Every adjacent pair is an inversion, so no pass can terminate early and each element bubbles the full width of the array.',
    build: strictlyDescending,
  },
  countingsort: {
    label: 'Sparse key range',
    why: 'Counting Sort is O(n + k). Here n is small but the keys are spread across a wide range, so the count array — and the time spent walking it — dwarfs the array being sorted.',
    build: (size) => {
      const spread = Math.max(1, Math.floor(460 / Math.max(size, 1)));
      return Array.from({ length: size }, (_, i) => 12 + ((i * 7919) % size) * spread);
    },
  },
  radixsort: {
    label: 'Three-digit keys',
    why: 'Radix Sort costs one full stable pass per digit. Push the keys into the hundreds and d becomes 3, tripling the work for the same number of elements.',
    build: (size) => Array.from({ length: size }, (_, i) => 105 + ((i * 37) % size) * Math.max(1, Math.floor(380 / Math.max(size, 1)))),
  },
};

export function buildWorstCase(algorithm: AlgorithmType, size: number): number[] {
  return WORST_CASES[algorithm].build(size).map((v) => Math.min(MAX_VALUE, Math.max(MIN_VALUE, Math.round(v))));
}
