
import { Snapshot, AlgorithmDefinition } from '../types';

export const BubbleSortDefinition: AlgorithmDefinition = {
  id: 'bubblesort',
  name: 'Bubble Sort',
  description: 'A simple comparison-based sorting algorithm. It repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  pseudocode: [
    'bubbleSort(arr):',                      // 0
    '  n = arr.length',                       // 1
    '  for i = 0 to n - 1:',                  // 2
    '    swapped = false',                    // 3
    '    for j = 0 to n - i - 2:',            // 4
    '      if arr[j] > arr[j+1]:',            // 5
    '        swap(arr[j], arr[j+1])',         // 6
    '        swapped = true',                 // 7
    '    if not swapped: break'               // 8
  ]
};

/**
 * `ids` is mutated in lockstep with `array`: every write to a slot also writes
 * the moving element's identity into that slot. The trace runner samples it at
 * each yield, which is what lets the UI animate a bar instead of remounting it,
 * and what makes stability observable for repeated values.
 */
export function* bubbleSortGenerator(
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
    description: `Reading array of size n = ${n} to initialize classic bubble pass sweeps`,
    callStack: [],
    auxiliaryState: { loopVariables: { i: 0, j: 0 } }
  };

  for (let i = 0; i < n; i++) {
    let swapped = false;

    yield {
      array: [...array],
      comparing: [],
      swapping: [],
      pivot: null,
      lineNumber: 3,
      description: `Outer check pass i = ${i + 1}. Marking swapped state flag to false`,
      callStack: [],
      auxiliaryState: { loopVariables: { i, j: 0 } }
    };

    for (let j = 0; j < n - i - 1; j++) {
      // Comparison step
      yield {
        array: [...array],
        comparing: [j, j + 1],
        swapping: [],
        pivot: null,
        lineNumber: 5,
        description: `Comparing adjacent elements at index j = ${j} (${array[j]}) and j+1 = ${j + 1} (${array[j + 1]})`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j } }
      };

      if (array[j] > array[j + 1]) {
        yield {
          array: [...array],
          comparing: [],
          swapping: [j, j + 1],
          pivot: null,
          lineNumber: 6,
          description: `Disorder found: ${array[j]} > ${array[j + 1]}. Initiating swap`,
          callStack: [],
          auxiliaryState: { loopVariables: { i, j } }
        };

        // Swap
        const temp = array[j];
        array[j] = array[j + 1];
        array[j + 1] = temp;
        const tempId = ids[j];
        ids[j] = ids[j + 1];
        ids[j + 1] = tempId;
        swapped = true;

        yield {
          array: [...array],
          comparing: [],
          swapping: [j, j + 1],
          pivot: null,
          lineNumber: 7,
          description: `Swapped. Set swapped state flag to true indicating activity in this traversal pass`,
          callStack: [],
          auxiliaryState: { loopVariables: { i, j } }
        };
      }
    }

    if (!swapped) {
      yield {
        array: [...array],
        comparing: [],
        swapping: [],
        pivot: null,
        lineNumber: 8,
        description: `Pass complete with zero swaps. Array is already optimal and sorted. Terminating early`,
        callStack: [],
        auxiliaryState: { loopVariables: { i, j: n - i - 1 } }
      };
      break;
    }
  }

  // Finished sorted yield
  yield {
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    lineNumber: 0,
    description: "Success! Bubble Sort complete. Array elements are fully stable",
    callStack: [],
    auxiliaryState: { loopVariables: { i: n, j: 0 } }
  };
}
