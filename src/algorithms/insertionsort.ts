/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Snapshot, AlgorithmDefinition } from '../types';

export const InsertionSortDefinition: AlgorithmDefinition = {
  id: 'insertionsort',
  name: 'Insertion Sort',
  description: 'An intuitive sorting algorithm that builds the final sorted array one item at a time by finding the correct position for each element and inserting it there.',
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  pseudocode: [
    'insertionSort(arr):',
    '  for i = 1 to arr.length - 1:',
    '    key = arr[i]',
    '    j = i - 1',
    '    while j >= 0 and arr[j] > key:',
    '      arr[j + 1] = arr[j]',
    '      j = j - 1',
    '    arr[j + 1] = key'
  ]
};

export function* insertionSortGenerator(arr: number[]): Generator<Snapshot> {
  const array = [...arr];
  const n = array.length;

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 1,
    description: `Reading array of size n = ${n} to initialize insertion sweeps.`,
    callStack: [],
    auxiliaryState: { loopVariables: { i: 0, j: 0, key: 0 } }
  };

  for (let i = 1; i < n; i++) {
    const key = array[i];

    yield {
      array: [...array],
      comparing: [i],
      swapping: [],
      pivot: i,
      lineNumber: 2,
      description: `Set key = ${key} from index i = ${i} to examine sorted slice left of index ${i}.`,
      callStack: [],
      auxiliaryState: { loopVariables: { i, j: i - 1, key } }
    };

    let j = i - 1;

    yield {
      array: [...array],
      comparing: [i],
      swapping: [],
      pivot: i,
      lineNumber: 3,
      description: `Initialize inner comparison slider variable j = ${j} tracking previous items.`,
      callStack: [],
      auxiliaryState: { loopVariables: { i, j, key } }
    };

    while (j >= 0 && array[j] > key) {
      yield {
        array: [...array],
        comparing: [j, j + 1],
        swapping: [],
        pivot: i,
        lineNumber: 4,
        description: `Comparing cell ${j} (value: ${array[j]}) with key (${key}). Since ${array[j]} > ${key}, shift right.`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j, key } }
      };

      array[j + 1] = array[j];

      yield {
        array: [...array],
        comparing: [],
        swapping: [j, j + 1],
        pivot: i,
        lineNumber: 5,
        description: `Shift element ${array[j]} rightwards from index ${j} to ${j + 1}.`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j, key } }
      };

      j--;
      
      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: i,
        lineNumber: 6,
        description: `Decrement inner pointer value. j is now ${j}.`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j, key } }
      };
    }

    array[j + 1] = key;

    yield {
      array: [...array],
      comparing: [],
      swapping: [j + 1],
      pivot: null,
      lineNumber: 7,
      description: `Inserted key element ${key} back into place at index ${j + 1}.`,
      callStack: [],
      auxiliaryState: { loopVariables: { i, j: j + 1, key } }
    };
  }

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: 'Insertion Sort completed successfully! Every element is stably positioned.',
    callStack: [],
    auxiliaryState: { loopVariables: { i: n, j: n - 1, key: 0 } }
  };
}
