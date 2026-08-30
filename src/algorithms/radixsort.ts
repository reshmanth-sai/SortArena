/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Snapshot, AlgorithmDefinition } from '../types';

export const RadixSortDefinition: AlgorithmDefinition = {
  id: 'radixsort',
  name: 'Radix Sort',
  description: 'A non-comparison based sorting algorithm that sorts digits from least significant to most significant using counting sort as a subroutine.',
  complexity: {
    best: 'O(d * (n + k))',
    average: 'O(d * (n + k))',
    worst: 'O(d * (n + k))',
    space: 'O(n + k)',
  },
  pseudocode: [
    'radixSort(arr):',
    '  find max value to determine digit count d',
    '  for exp = 1, 10, 100... (digit places):',
    '    countingSortByDigit(arr, exp)'
  ]
};

/**
 * `ids` is mutated in lockstep with `array`: every write to a slot also writes
 * the moving element's identity into that slot. The trace runner samples it at
 * each yield, which is what lets the UI animate a bar instead of remounting it,
 * and what makes stability observable for repeated values.
 */
export function* radixSortGenerator(
  arr: number[],
  ids: string[] = arr.map((_, i) => `el-${i}`),
): Generator<Snapshot> {
  const array = [...arr];
  const n = array.length;
  
  const getEmptyBuckets = (): Record<number, number[]> => {
    const buckets: Record<number, number[]> = {};
    for (let d = 0; d < 10; d++) {
      buckets[d] = [];
    }
    return buckets;
  };

  const getBuckets = (arrToBucket: number[], exponent: number): Record<number, number[]> => {
    const buckets = getEmptyBuckets();
    for (const val of arrToBucket) {
      const digit = Math.floor(val / exponent) % 10;
      buckets[digit].push(val);
    }
    return buckets;
  };

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: `Initializing Radix Sort for array of size n = ${n}`,
    callStack: [],
    auxiliaryState: {
      buckets: getEmptyBuckets(),
      activeDigitIndex: 1
    }
  };

  if (n === 0) return;

  const maxVal = Math.max(...array);
  
  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 1,
    description: `Identified maximum value in array is ${maxVal} to determine digits`,
    callStack: [],
    auxiliaryState: {
      buckets: getEmptyBuckets(),
      activeDigitIndex: 1
    }
  };

  // Run Counting Sort on every digit place: exp = 1 (ones place), exp = 10 (tens place)...
  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: null,
      lineNumber: 2,
      description: `Sorting digit place: ${exp === 1 ? 'Ones (1s)' : exp === 10 ? 'Tens (10s)' : 'Hundreds (100s)'} digit`,
      callStack: [],
      auxiliaryState: {
        buckets: getEmptyBuckets(),
        activeDigitIndex: exp
      }
    };

    const output = new Array(n).fill(0);
    const outputIds: string[] = new Array(n).fill('');
    const count = new Array(10).fill(0);

    // Track buckets progressively during counting phase
    const countingBuckets = getEmptyBuckets();

    // Count digit occurrences
    for (let i = 0; i < n; i++) {
      const val = array[i];
      const digit = Math.floor(val / exp) % 10;
      count[digit]++;
      countingBuckets[digit].push(val);

      yield {
        array: [...array],
        comparing: [i],
        swapping: [],
        pivot: null,
        lineNumber: 3,
        description: `Inspecting ${val}: digit at ${exp === 1 ? 'ones' : exp === 10 ? 'tens' : 'hundreds'} place is ${digit} (frequency is ${count[digit]})`,
        callStack: [],
        auxiliaryState: {
          buckets: JSON.parse(JSON.stringify(countingBuckets)),
          activeDigitIndex: exp
        }
      };
    }

    // Accumulate count boundaries
    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }

    // Build the output array based on current digit place
    for (let i = n - 1; i >= 0; i--) {
      const val = array[i];
      const digit = Math.floor(val / exp) % 10;
      const targetIdx = count[digit] - 1;
      output[targetIdx] = val;
      outputIds[targetIdx] = ids[i];
      count[digit]--;
    }

    // Capture the filled buckets before writeback
    const writebackBuckets = getBuckets(array, exp);

    // Write output back to main array so the user can see elements reorder by digit prefix
    for (let i = 0; i < n; i++) {
      array[i] = output[i];
      ids[i] = outputIds[i];
      
      // Remove elements from buckets as they write back to the main array
      const digit = Math.floor(output[i] / exp) % 10;
      const idx = writebackBuckets[digit].indexOf(output[i]);
      if (idx !== -1) {
        writebackBuckets[digit].splice(idx, 1);
      }

      yield {
        array: [...array],
        comparing: [],
        swapping: [i],
        pivot: null,
        lineNumber: 3,
        description: `Writing sorted element ${output[i]} back based on ${exp === 1 ? 'ones' : exp === 10 ? 'tens' : 'hundreds'} digit place`,
        callStack: [],
        auxiliaryState: {
          buckets: JSON.parse(JSON.stringify(writebackBuckets)),
          activeDigitIndex: exp
        }
      };
    }
  }

  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: `Radix Sort completed successfully! Array elements are fully stable`,
    callStack: [],
    auxiliaryState: {
      buckets: getEmptyBuckets(),
      activeDigitIndex: 1
    }
  };
}
