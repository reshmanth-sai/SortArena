/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Snapshot {
  array: number[];
  comparing: number[]; // Indices currently being compared
  swapping: number[];  // Indices currently being swapped
  pivot: number | null; // Index of the pivot
  lineNumber: number;  // The specific pseudocode line number
  description: string; // Explanatory subtitle for this step
  callStack: string[]; // Current recursive call stack frames
  elementIds?: string[]; // Stable unique keys for each element in the array
  auxiliaryState?: {
    counts?: number[]; // For Counting Sort
    buckets?: Record<number, number[]>; // For Radix Sort (digit buckets)
    activeDigitIndex?: number; // For Radix Sort
    heapSize?: number; // For Heap Sort (boundary between live heap and sorted tail)
    loopVariables?: {
      i?: number;
      j?: number;
      minIdx?: number;
      key?: number;
    }; // For Bubble/Insertion/Selection sorts
  };
}

export type AlgorithmType =
  | 'quicksort'
  | 'mergesort'
  | 'heapsort'
  | 'insertionsort'
  | 'selectionsort'
  | 'bubblesort'
  | 'countingsort'
  | 'radixsort';

export interface AlgorithmDefinition {
  id: AlgorithmType;
  name: string;
  description: string;
  complexity: {
    best: string;
    average: string;
    worst: string;
    space: string;
  };
  pseudocode: string[];
}
