/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Snapshot, AlgorithmDefinition } from '../types';

export const MergeSortDefinition: AlgorithmDefinition = {
  id: 'mergesort',
  name: 'Merge Sort',
  description: 'A stable, divide-and-conquer sorting algorithm. It recursively divides the array into halves, sorts them, and merges the sorted halves back together with auxiliary space.',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
  },
  pseudocode: [
    'mergeSort(arr, left, right):',           // 0
    '  if left >= right: return',              // 1
    '  mid = (left + right) / 2',              // 2
    '  mergeSort(arr, left, mid)',             // 3
    '  mergeSort(arr, mid + 1, right)',        // 4
    '  merge(arr, left, mid, right)',          // 5
    'merge(arr, left, mid, right):',           // 6
    '  create temporary arrays L and R',       // 7
    '  i = 0, j = 0, k = left',                // 8
    '  while i < L.length and j < R.length:',  // 9
    '    if L[i] <= R[j]:',                    // 10
    '      arr[k] = L[i]; i++',                // 11
    '    else:',                               // 12
    '      arr[k] = R[j]; j++',                // 13
    '    k++',                                 // 14
    '  copy remaining elements of L or R'      // 15
  ]
};

/**
 * `ids` is mutated in lockstep with `array`: every write to a slot also writes
 * the moving element's identity into that slot. The trace runner samples it at
 * each yield, which is what lets the UI animate a bar instead of remounting it,
 * and what makes stability observable for repeated values.
 */
export function* mergeSortGenerator(
  arr: number[],
  ids: string[] = arr.map((_, i) => `el-${i}`),
): Generator<Snapshot> {
  const array = [...arr];
  const stack: string[] = [];

  function* merge(left: number, mid: number, right: number): Generator<Snapshot, void> {
    const L = array.slice(left, mid + 1);
    const R = array.slice(mid + 1, right + 1);
    const LIds = ids.slice(left, mid + 1);
    const RIds = ids.slice(mid + 1, right + 1);

    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: null,
      lineNumber: 7,
      description: `Splitting range [${left} ... ${right}] into two temp auxiliary sub-arrays L[${L.join(', ')}] and R[${R.join(', ')}]`,
      callStack: [...stack]
    };

    let i = 0;
    let j = 0;
    let k = left;

    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: null,
      lineNumber: 8,
      description: `Initializing pointers: left sub-array (i = 0), right sub-array (j = 0), and main array tracking position (k = ${left})`,
      callStack: [...stack]
    };

    while (i < L.length && j < R.length) {
      // Original indices for visualization
      const indexL = left + i;
      const indexR = mid + 1 + j;

      yield {
        array: [...array],
        comparing: [indexL, indexR],
        swapping: [],
        pivot: null,
        lineNumber: 9,
        description: `Comparing elements between L[${i}] (${L[i]}) and R[${j}] (${R[j]})`,
        callStack: [...stack]
      };

      yield {
        array: [...array],
        comparing: [indexL, indexR],
        swapping: [],
        pivot: null,
        lineNumber: 10,
        description: `Evaluating if L[${i}] (${L[i]}) <= R[${j}] (${R[j]})`,
        callStack: [...stack]
      };

      if (L[i] <= R[j]) {
        array[k] = L[i];
        ids[k] = LIds[i];
        
        yield {
          array: [...array],
          comparing: [],
          swapping: [k],
          pivot: null,
          lineNumber: 11,
          description: `L[${i}] (${L[i]}) is smaller/equal. Copying it to main array at index ${k}`,
          callStack: [...stack]
        };
        
        i++;
      } else {
        array[k] = R[j];
        ids[k] = RIds[j];

        yield {
          array: [...array],
          comparing: [],
          swapping: [k],
          pivot: null,
          lineNumber: 13,
          description: `R[${j}] (${R[j]}) is smaller. Copying it to main array at index ${k}`,
          callStack: [...stack]
        };

        j++;
      }
      k++;

      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 14,
        description: `Incrementing target pointer state k to ${k}`,
        callStack: [...stack]
      };
    }

    // Copy remaining elements of L, if any
    while (i < L.length) {
      array[k] = L[i];
      ids[k] = LIds[i];

      yield {
        array: [...array],
        comparing: [],
        swapping: [k],
        pivot: null,
        lineNumber: 15,
        description: `Leftover elements exist in L. Copying L[${i}] (${L[i]}) to main array index ${k}`,
        callStack: [...stack]
      };

      i++;
      k++;
    }

    // Copy remaining elements of R, if any
    while (j < R.length) {
      array[k] = R[j];
      ids[k] = RIds[j];

      yield {
        array: [...array],
        comparing: [],
        swapping: [k],
        pivot: null,
        lineNumber: 15,
        description: `Leftover elements exist in R. Copying R[${j}] (${R[j]}) to main array index ${k}`,
        callStack: [...stack]
      };

      j++;
      k++;
    }
  }

  function* runMergeSort(left: number, right: number): Generator<Snapshot, void> {
    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: null,
      lineNumber: 1,
      description: `Investigating divide-and-conquer frame for index range [${left} ... ${right}]`,
      callStack: [...stack]
    };

    if (left < right) {
      const mid = Math.floor((left + right) / 2);

      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 2,
        description: `Midpoint calculated at index ${mid} (divides range into left: [${left}..${mid}] and right: [${mid + 1}..${right}])`,
        callStack: [...stack]
      };

      // Recurse left
      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 3,
        description: `Recursing Merge Sort on left half: [${left} ... ${mid}]`,
        callStack: [...stack]
      };
      stack.push(`mergeSort(${left}, ${mid})`);
      yield* runMergeSort(left, mid);
      stack.pop();

      // Recurse right
      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 4,
        description: `Recursing Merge Sort on right half: [${mid + 1} ... ${right}]`,
        callStack: [...stack]
      };
      stack.push(`mergeSort(${mid + 1}, ${right})`);
      yield* runMergeSort(mid + 1, right);
      stack.pop();

      // Merge results
      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 5,
        description: `Merging sub-segments [${left} ... ${mid}] and [${mid + 1} ... ${right}] together in-order`,
        callStack: [...stack]
      };
      yield* merge(left, mid, right);
    }
  }

  stack.push(`mergeSort(0, ${array.length - 1})`);
  yield* runMergeSort(0, array.length - 1);
  stack.pop();

  // Final sorted yield
  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: "Success! Merge Sort is complete. The array is fully and stably sorted.",
    callStack: [...stack]
  };
}
