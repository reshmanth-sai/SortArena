/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlgorithmDefinition, AlgorithmType, Snapshot } from '../types';
import { QuickSortDefinition, quickSortGenerator } from './quicksort';
import { MergeSortDefinition, mergeSortGenerator } from './mergesort';
import { HeapSortDefinition, heapSortGenerator } from './heapsort';
import { InsertionSortDefinition, insertionSortGenerator } from './insertionsort';
import { SelectionSortDefinition, selectionSortGenerator } from './selectionsort';
import { BubbleSortDefinition, bubbleSortGenerator } from './bubblesort';
import { CountingSortDefinition, countingSortGenerator } from './countingsort';
import { RadixSortDefinition, radixSortGenerator } from './radixsort';

export interface AlgorithmEntry {
  definition: AlgorithmDefinition;
  /** `ids` is mutated in lockstep with the array so element identity survives. */
  generator: (arr: number[], ids?: string[]) => Generator<Snapshot>;
  /** Compact label for tight controls. */
  short: string;
  /** Whether equal keys keep their original relative order. */
  stable: boolean;
  /** Family the algorithm belongs to. */
  method: 'Divide & conquer' | 'Selection' | 'Insertion' | 'Exchange' | 'Distribution';
  /** Whether it sorts within the input array. */
  inPlace: boolean;
  /** True when every mutation is a swap of two elements already in the array. */
  swapsOnly: boolean;
  /** One-line takeaway shown under the pseudocode and on the landing page. */
  insight: string;
  /** Where the algorithm's memory actually goes. */
  spaceNote: string;
}

/**
 * Single source of truth for the algorithm roster. Adding a sort means adding
 * one entry here — the controls, telemetry, benchmarks, landing-page table and
 * the trace runner all read from this map.
 */
export const ALGORITHMS: Record<AlgorithmType, AlgorithmEntry> = {
  quicksort: {
    definition: QuickSortDefinition,
    generator: quickSortGenerator,
    short: 'Quick',
    stable: false,
    method: 'Divide & conquer',
    inPlace: true,
    swapsOnly: true,
    spaceNote:
      'Sorts inside the array itself; the only extra memory is the O(log n) of recursive partition frames on the call stack.',
    insight:
      'The partition isolates elements smaller than the pivot on the left and larger on the right, using O(1) extra memory. Feed it an already-sorted array and the last-element pivot never splits anything — that is the O(n²) worst case.',
  },
  mergesort: {
    definition: MergeSortDefinition,
    generator: mergeSortGenerator,
    short: 'Merge',
    stable: true,
    method: 'Divide & conquer',
    inPlace: false,
    swapsOnly: false,
    spaceNote:
      'Every merge needs somewhere to read from while it writes, so it allocates temporary sub-arrays proportional to the range being merged.',
    insight:
      'Merge Sort recursively splits the array down to single elements, then combines them while preserving the relative order of equal keys. Its cost barely moves between best and worst case — that predictability is what you buy with the O(n) scratch buffer.',
  },
  heapsort: {
    definition: HeapSortDefinition,
    generator: heapSortGenerator,
    short: 'Heap',
    stable: false,
    method: 'Selection',
    inPlace: true,
    swapsOnly: true,
    spaceNote:
      'The heap is the array — parent and child are index arithmetic, not pointers — so it reorders in place with no auxiliary buffer at all.',
    insight:
      'Heap Sort is Selection Sort with a better search: instead of scanning the whole unsorted region for the maximum, it keeps a max-heap so the next maximum is always at index 0. O(n log n) guaranteed, O(1) memory, but the sift-downs shuffle equal keys.',
  },
  insertionsort: {
    definition: InsertionSortDefinition,
    generator: insertionSortGenerator,
    short: 'Insert',
    stable: true,
    method: 'Insertion',
    inPlace: true,
    swapsOnly: false,
    spaceNote:
      'Shifts elements one slot to the right inside the existing array. A single held key is the entire memory overhead.',
    insight:
      'Insertion Sort places each element into its slot within the already-sorted prefix, exactly like sorting a hand of cards. On nearly-sorted input it approaches O(n), which is why real-world sorts fall back to it for small runs.',
  },
  selectionsort: {
    definition: SelectionSortDefinition,
    generator: selectionSortGenerator,
    short: 'Select',
    stable: false,
    method: 'Selection',
    inPlace: true,
    swapsOnly: true,
    spaceNote:
      'Tracks one index for the running minimum and swaps once per pass. Nothing else is allocated.',
    insight:
      'Selection Sort scans the unsorted region for the minimum and swaps it to the frontier. It makes exactly n - 1 swaps no matter what — cheap writes, but the comparison count never improves, even on sorted input.',
  },
  bubblesort: {
    definition: BubbleSortDefinition,
    generator: bubbleSortGenerator,
    short: 'Bubble',
    stable: true,
    method: 'Exchange',
    inPlace: true,
    swapsOnly: true,
    spaceNote:
      'Local adjacent swaps only, plus a flag that lets a clean pass end the sort early.',
    insight:
      'Bubble Sort repeatedly walks the array swapping adjacent inversions, so the largest value floats to the end each pass. With early termination it detects a sorted array in one clean O(n) pass.',
  },
  countingsort: {
    definition: CountingSortDefinition,
    generator: countingSortGenerator,
    short: 'Counting',
    stable: true,
    method: 'Distribution',
    inPlace: false,
    swapsOnly: false,
    spaceNote:
      'Allocates a count array sized to the key range k plus an output buffer of n — the price of never comparing two elements.',
    insight:
      'Counting Sort never compares two elements. It tallies how many times each key occurs and derives each element’s final index from the running totals — linear in n, but also linear in the key range k, so a single huge outlier wrecks it.',
  },
  radixsort: {
    definition: RadixSortDefinition,
    generator: radixSortGenerator,
    short: 'Radix',
    stable: true,
    method: 'Distribution',
    inPlace: false,
    swapsOnly: false,
    spaceNote:
      'Each digit pass needs its own count array and output buffer, both reused across passes.',
    insight:
      'Radix Sort runs a stable bucket pass per digit, least significant first. Stability is not a bonus here, it is the mechanism: each pass must preserve the ordering the previous passes established.',
  },
};

/** Display order used everywhere the full roster is listed. */
export const ALGORITHM_ORDER: AlgorithmType[] = [
  'quicksort',
  'mergesort',
  'heapsort',
  'insertionsort',
  'selectionsort',
  'bubblesort',
  'countingsort',
  'radixsort',
];

export function algorithmName(id: AlgorithmType): string {
  return ALGORITHMS[id].definition.name;
}

export {
  QuickSortDefinition,
  MergeSortDefinition,
  HeapSortDefinition,
  InsertionSortDefinition,
  SelectionSortDefinition,
  BubbleSortDefinition,
  CountingSortDefinition,
  RadixSortDefinition,
};
