/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Snapshot, AlgorithmDefinition } from '../types';

export const QuickSortDefinition: AlgorithmDefinition = {
  id: 'quicksort',
  name: 'QuickSort',
  description: 'A highly efficient, divide-and-conquer sorting algorithm that selects a pivot element and partitions the array such that elements smaller than the pivot are on the left and larger on the right.',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
  },
  pseudocode: [
    'quickSort(arr, low, high):',                    // 0
    '  if low < high:',                                // 1
    '    p = partition(arr, low, high)',               // 2
    '    quickSort(arr, low, p - 1)',                  // 3
    '    quickSort(arr, p + 1, high)',                 // 4
    'partition(arr, low, high):',                      // 5
    '  pivot = arr[high] // Choose high as pivot',      // 6
    '  i = low - 1 // Boundary index',                 // 7
    '  for j = low to high - 1:',                      // 8
    '    if arr[j] <= pivot:',                         // 9
    '      i++',                                       // 10
    '      swap(arr[i], arr[j])',                      // 11
    '  swap(arr[i + 1], arr[high]) // Align pivot',    // 12
    '  return i + 1'                                   // 13
  ]
};

/**
 * Generator for QuickSort.
 * Yields state Snapshots at each key operation.
 */
/**
 * `ids` is mutated in lockstep with `array`: every write to a slot also writes
 * the moving element's identity into that slot. The trace runner samples it at
 * each yield, which is what lets the UI animate a bar instead of remounting it,
 * and what makes stability observable for repeated values.
 */
export function* quickSortGenerator(
  arr: number[],
  ids: string[] = arr.map((_, i) => `el-${i}`),
): Generator<Snapshot> {
  // Work on a shallow copy to prevent side-effects during pre-computation
  const array = [...arr];
  const stack: string[] = [];

  // Helper generator-aware partition
  function* partition(low: number, high: number): Generator<Snapshot, number> {
    const pivotVal = array[high];
    const pivotIdx = high;

    // Yield: Choosing high element as pivot
    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: pivotIdx,
      lineNumber: 6,
      description: `Selecting element ${pivotVal} at index ${high} as pivot for partition [${low} ... ${high}]`,
      callStack: [...stack]
    };

    let i = low - 1;
    // Yield: Setting boundary pointer
    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: pivotIdx,
      lineNumber: 7,
      description: `Initialized boundary index i = ${i} (before start of partition elements)`,
      callStack: [...stack]
    };

    for (let j = low; j < high; j++) {
      // Yield: Comparison of array[j] and pivot
      yield {
        array: [...array],
        comparing: [j, pivotIdx],
        swapping: [],
        pivot: pivotIdx,
        lineNumber: 9,
        description: `Comparing elements arr[${j}] (${array[j]}) with pivot (${pivotVal})`,
        callStack: [...stack]
      };

      if (array[j] <= pivotVal) {
        i++;
        // Yield: Incremented boundary pointer
        yield {
          array: [...array],
          comparing: [j],
          swapping: [],
          pivot: pivotIdx,
          lineNumber: 10,
          description: `Array element ${array[j]} is <= pivot. Incremented partition boundary i to ${i}`,
          callStack: [...stack]
        };

        if (i !== j) {
          // Guard: Avoid visual swap if index is same
          yield {
            array: [...array],
            comparing: [],
            swapping: [i, j],
            pivot: pivotIdx,
            lineNumber: 11,
            description: `Swapping element ${array[j]} at index ${j} into partition slot i = ${i}`,
            callStack: [...stack]
          };

          // Perform swap
          const temp = array[i];
          array[i] = array[j];
          array[j] = temp;
          const tempId = ids[i];
          ids[i] = ids[j];
          ids[j] = tempId;

          // Yield post-swap state to show completion
          yield {
            array: [...array],
            comparing: [],
            swapping: [i, j],
            pivot: pivotIdx,
            lineNumber: 11,
            description: `Successfully swapped ${array[i]} (now at index ${i}) and ${array[j]} (now at index ${j})`,
            callStack: [...stack]
          };
        } else {
          yield {
            array: [...array],
            comparing: [],
            swapping: [i],
            pivot: pivotIdx,
            lineNumber: 11,
            description: `Element ${array[j]} already belongs in correct index ${i}. No swap needed.`,
            callStack: [...stack]
          };
        }
      }
    }

    // Yield: Final swap to put pivot element in its correct sorted division
    const pivotPlacementIdx = i + 1;
    yield {
      array: [...array],
      comparing: [],
      swapping: [pivotPlacementIdx, high],
      pivot: pivotIdx,
      lineNumber: 12,
      description: `Placing pivot element ${pivotVal} into its final sorted position at index ${pivotPlacementIdx}`,
      callStack: [...stack]
    };

    // Swap pivot and element at i + 1
    const temp = array[pivotPlacementIdx];
    array[pivotPlacementIdx] = array[high];
    array[high] = temp;
    const tempId = ids[pivotPlacementIdx];
    ids[pivotPlacementIdx] = ids[high];
    ids[high] = tempId;

    // Yield completed partition placement
    yield {
      array: [...array],
      comparing: [],
      swapping: [pivotPlacementIdx, high],
      pivot: pivotPlacementIdx,
      lineNumber: 13,
      description: `Partition complete! Pivot ${pivotVal} is now resting at index ${pivotPlacementIdx}`,
      callStack: [...stack]
    };

    return pivotPlacementIdx;
  }

  // Recursive engine structure for QuickSort generator
  function* runQuickSort(low: number, high: number): Generator<Snapshot, void> {
    // Yield entry check
    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: null,
      lineNumber: 1,
      description: `Recursive call: Sorting range [${low} ... ${high}] (size: ${high - low + 1})`,
      callStack: [...stack]
    };

    if (low < high) {
      // Run generator partition
      const p: number = yield* partition(low, high);

      // Recursive left partition
      stack.push(`quickSort(${low}, ${p - 1})`);
      yield* runQuickSort(low, p - 1);
      stack.pop();

      // Recursive right partition
      stack.push(`quickSort(${p + 1}, ${high})`);
      yield* runQuickSort(p + 1, high);
      stack.pop();
    } else {
      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 1,
        description: `Partition range [${low} ... ${high}] contains ${high - low + 1} elements. Base case reached, backing up.`,
        callStack: [...stack]
      };
    }
  }

  // Run full algorithm
  stack.push(`quickSort(0, ${array.length - 1})`);
  yield* runQuickSort(0, array.length - 1);
  stack.pop();

  // Final yield state: Fully sorted
  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: "Success! The array is fully sorted in non-decreasing order. Note that QuickSort is not stable: equal keys may have swapped places.",
    callStack: [...stack]
  };
}
