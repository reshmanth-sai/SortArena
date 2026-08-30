/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Snapshot, AlgorithmDefinition } from '../types';

export const SelectionSortDefinition: AlgorithmDefinition = {
  id: 'selectionsort',
  name: 'Selection Sort',
  description: 'An in-place comparison sort that divides the input list into a sorted and an unsorted portion, repeatedly finding the minimum element from the unsorted portion and swapping it to the beginning.',
  complexity: {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  pseudocode: [
    'selectionSort(arr):',
    '  n = arr.length',
    '  for i = 0 to n - 2:',
    '    minIdx = i',
    '    for j = i + 1 to n - 1:',
    '      if arr[j] < arr[minIdx]:',
    '        minIdx = j',
    '    if minIdx !== i:',
    '      swap(arr[i], arr[minIdx])'
  ]
};

/**
 * `ids` is mutated in lockstep with `array`: every write to a slot also writes
 * the moving element's identity into that slot. The trace runner samples it at
 * each yield, which is what lets the UI animate a bar instead of remounting it,
 * and what makes stability observable for repeated values.
 */
export function* selectionSortGenerator(
  arr: number[],
  ids: string[] = arr.map((_, i) => `el-${i}`),
): Generator<Snapshot> {
  const array = [...arr];
  const n = array.length;

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 1,
    description: `Reading array of size n = ${n} to initialize selection sweeps.`,
    callStack: [],
    auxiliaryState: { loopVariables: { i: 0, j: 0, minIdx: 0 } }
  };

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;

    yield {
      array: [...array],
      comparing: [i],
      swapping: [],
      pivot: minIdx,
      lineNumber: 3,
      description: `Initialize minIdx = ${minIdx} (value: ${array[minIdx]}) at starting frontier of unsorted region.`,
      callStack: [],
      auxiliaryState: { loopVariables: { i, j: i + 1, minIdx } }
    };

    for (let j = i + 1; j < n; j++) {
      yield {
        array: [...array],
        comparing: [j, minIdx],
        swapping: [],
        pivot: minIdx,
        lineNumber: 5,
        description: `Comparing index j = ${j} (value: ${array[j]}) with minimum-index element at index ${minIdx} (value: ${array[minIdx]}).`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j, minIdx } }
      };

      if (array[j] < array[minIdx]) {
        minIdx = j;

        yield {
          array: [...array],
          comparing: [],
          swapping: [],
          pivot: minIdx,
          lineNumber: 6,
          description: `Identified a smaller value. Reference variable minIdx updated to index ${minIdx} (value: ${array[minIdx]}).`,
          callStack: [],
          auxiliaryState: { loopVariables: { i, j, minIdx } }
        };
      }
    }

    if (minIdx !== i) {
      yield {
        array: [...array],
        comparing: [],
        swapping: [i, minIdx],
        pivot: minIdx,
        lineNumber: 7,
        description: `Unsorted frontier starting at index ${i} needs swap with new absolute minimum at index ${minIdx}.`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j: n - 1, minIdx } }
      };

      const temp = array[i];
      array[i] = array[minIdx];
      array[minIdx] = temp;
      const tempId = ids[i];
      ids[i] = ids[minIdx];
      ids[minIdx] = tempId;

      yield {
        array: [...array],
        comparing: [],
        swapping: [i, minIdx],
        pivot: null,
        lineNumber: 8,
        description: `Swapped index ${i} with index ${minIdx}. Element ${array[i]} is now in its final sorted place.`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j: n - 1, minIdx } }
      };
    } else {
      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 7,
        description: `The minimum element is already at frontier position ${i}. No swap needed.`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j: n - 1, minIdx } }
      };
    }
  }

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: 'Selection Sort complete. Exactly n - 1 swaps, every time — but those long-range swaps are what make it unstable.',
    callStack: [],
    auxiliaryState: { loopVariables: { i: n - 1, j: n - 1, minIdx: n - 1 } }
  };
}
