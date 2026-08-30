

import { Snapshot, AlgorithmDefinition } from '../types';

export const CountingSortDefinition: AlgorithmDefinition = {
  id: 'countingsort',
  name: 'Counting Sort',
  description: 'A non-comparison based sorting algorithm that counts the occurrences of each unique element, then computes their output positions. Efficient for small keys range.',
  complexity: {
    best: 'O(n + k)',
    average: 'O(n + k)',
    worst: 'O(n + k)',
    space: 'O(n + k)',
  },
  pseudocode: [
    'countingSort(arr):',
    '  find max value in arr',
    '  initialize count array with zeros',
    '  for value in arr:',
    '    count[value]++',
    '  for i = 1 to max:',
    '    count[i] += count[i - 1]',
    '  for value in reversed(arr):',
    '    output[count[value] - 1] = value',
    '    count[value]--',
    '  copy output to original arr'
  ]
};

/**
 * `ids` is mutated in lockstep with `array`: every write to a slot also writes
 * the moving element's identity into that slot. The trace runner samples it at
 * each yield, which is what lets the UI animate a bar instead of remounting it,
 * and what makes stability observable for repeated values.
 */
export function* countingSortGenerator(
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
    lineNumber: 0,
    description: `Initializing Counting Sort for array of size n = ${n}`,
    callStack: [],
    auxiliaryState: { counts: [] }
  };

  if (n === 0) return;

  const maxVal = Math.max(...array);

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 1,
    description: `Identified maximum value in array is ${maxVal}`,
    callStack: [],
    auxiliaryState: { counts: [] }
  };

  const counts = new Array(maxVal + 1).fill(0);

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 2,
    description: `Created counting array of size ${maxVal + 1} initialized to zero`,
    callStack: [],
    auxiliaryState: { counts: [...counts] }
  };

  // Count occurrences
  for (let i = 0; i < n; i++) {
    const val = array[i];
    counts[val]++;
    yield {
      array: [...array],
      comparing: [i],
      swapping: [],
      pivot: null,
      lineNumber: 4,
      description: `Counted value ${val}: frequency count is now ${counts[val]}`,
      callStack: [],
      auxiliaryState: { counts: [...counts] }
    };
  }

  // Accumulate prefix sums
  for (let i = 1; i <= maxVal; i++) {
    counts[i] += counts[i - 1];
  }

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 6,
    description: `Accumulated counts array to determine target position boundaries`,
    callStack: [],
    auxiliaryState: { counts: [...counts] }
  };

  const output = new Array(n).fill(0);
  const outputIds: string[] = new Array(n).fill('');

  // Placement phase
  for (let i = n - 1; i >= 0; i--) {
    const val = array[i];
    const targetIdx = counts[val] - 1;
    output[targetIdx] = val;
    outputIds[targetIdx] = ids[i];
    counts[val]--;

    yield {
      array: [...array],
      comparing: [i],
      swapping: [],
      pivot: null,
      lineNumber: 8,
      description: `Placing value ${val} into output array index ${targetIdx}`,
      callStack: [],
      auxiliaryState: { counts: [...counts] }
    };
  }

  // Write back sorted array
  for (let i = 0; i < n; i++) {
    array[i] = output[i];
    ids[i] = outputIds[i];
    yield {
      array: [...array],
      comparing: [],
      swapping: [i],
      pivot: null,
      lineNumber: 10,
      description: `Writing sorted element ${output[i]} back to original array index ${i}`,
      callStack: [],
      auxiliaryState: { counts: [...counts] }
    };
  }

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: `Counting Sort completed successfully! Array elements are fully stable`,
    callStack: [],
    auxiliaryState: { counts: [...counts] }
  };
}
