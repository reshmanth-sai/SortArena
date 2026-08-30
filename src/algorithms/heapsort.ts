/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Snapshot, AlgorithmDefinition } from '../types';

export const HeapSortDefinition: AlgorithmDefinition = {
  id: 'heapsort',
  name: 'Heap Sort',
  description:
    'An in-place comparison sort that reshapes the array into a max-heap, then repeatedly swaps the root to the end of the unsorted region and sifts the new root back down. Guaranteed O(n log n) with O(1) extra memory, at the cost of stability.',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
  },
  pseudocode: [
    'heapSort(arr):',                                  // 0
    '  n = arr.length',                                // 1
    '  for i = n/2 - 1 down to 0: // build max-heap',  // 2
    '    heapify(arr, n, i)',                          // 3
    '  for end = n - 1 down to 1: // extract',         // 4
    '    swap(arr[0], arr[end])',                      // 5
    '    heapify(arr, end, 0)',                        // 6
    'heapify(arr, size, i):',                          // 7
    '  largest = i',                                   // 8
    '  l = 2i + 1;  r = 2i + 2',                       // 9
    '  if l < size and arr[l] > arr[largest]:',        // 10
    '    largest = l',                                 // 11
    '  if r < size and arr[r] > arr[largest]:',        // 12
    '    largest = r',                                 // 13
    '  if largest != i: swap and recurse'              // 14
  ]
};

/**
 * Generator for Heap Sort.
 *
 * `pivot` marks the node currently being sifted, `comparing` marks the
 * parent/child pair under test, and `auxiliaryState.heapSize` is the boundary
 * between the live heap and the sorted tail — which is what HeapTreePanel
 * draws.
 */
/**
 * `ids` is mutated in lockstep with `array`: every write to a slot also writes
 * the moving element's identity into that slot. The trace runner samples it at
 * each yield, which is what lets the UI animate a bar instead of remounting it,
 * and what makes stability observable for repeated values.
 */
export function* heapSortGenerator(
  arr: number[],
  ids: string[] = arr.map((_, i) => `el-${i}`),
): Generator<Snapshot> {
  const array = [...arr];
  const n = array.length;
  const stack: string[] = [];

  const frame = (
    partial: Partial<Snapshot> & { lineNumber: number; description: string },
    heapSize: number,
  ): Snapshot => ({
    array: [...array],
    comparing: [],
    swapping: [],
    pivot: null,
    callStack: [...stack],
    auxiliaryState: { heapSize },
    ...partial,
  });

  yield frame(
    {
      lineNumber: 1,
      description: `Reading array of size n = ${n}. Heap Sort works in two phases: build a max-heap, then extract the root n - 1 times.`,
    },
    n,
  );

  /** Sift `i` down until the subtree rooted at it satisfies the max-heap property. */
  function* heapify(size: number, i: number): Generator<Snapshot> {
    stack.push(`heapify(${size}, ${i})`);

    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    yield frame(
      {
        pivot: i,
        lineNumber: 9,
        description: `Sifting node at index ${i} (value ${array[i]}). Children live at indices ${left} and ${right}.`,
      },
      size,
    );

    if (left < size) {
      yield frame(
        {
          comparing: [left, largest],
          pivot: i,
          lineNumber: 10,
          description: `Comparing left child ${array[left]} (index ${left}) against current largest ${array[largest]} (index ${largest}).`,
        },
        size,
      );

      if (array[left] > array[largest]) {
        largest = left;
        yield frame(
          {
            pivot: largest,
            lineNumber: 11,
            description: `Left child is bigger. largest = ${largest} (value ${array[largest]}).`,
          },
          size,
        );
      }
    }

    if (right < size) {
      yield frame(
        {
          comparing: [right, largest],
          pivot: i,
          lineNumber: 12,
          description: `Comparing right child ${array[right]} (index ${right}) against current largest ${array[largest]} (index ${largest}).`,
        },
        size,
      );

      if (array[right] > array[largest]) {
        largest = right;
        yield frame(
          {
            pivot: largest,
            lineNumber: 13,
            description: `Right child is bigger. largest = ${largest} (value ${array[largest]}).`,
          },
          size,
        );
      }
    }

    if (largest !== i) {
      yield frame(
        {
          swapping: [i, largest],
          pivot: i,
          lineNumber: 14,
          description: `Heap property violated: child ${array[largest]} outranks parent ${array[i]}. Swapping them.`,
        },
        size,
      );

      const temp = array[i];
      array[i] = array[largest];
      array[largest] = temp;
      const tempId = ids[i];
      ids[i] = ids[largest];
      ids[largest] = tempId;

      yield frame(
        {
          swapping: [i, largest],
          pivot: largest,
          lineNumber: 14,
          description: `Swapped indices ${i} and ${largest}. Continue sifting down from index ${largest}.`,
        },
        size,
      );

      yield* heapify(size, largest);
    } else {
      yield frame(
        {
          pivot: i,
          lineNumber: 14,
          description: `Node ${array[i]} at index ${i} already outranks both children. Subtree satisfies the max-heap property.`,
        },
        size,
      );
    }

    stack.pop();
  }

  // ── Phase 1: build the max-heap, bottom-up from the last parent ──────────
  const lastParent = Math.floor(n / 2) - 1;

  yield frame(
    {
      lineNumber: 2,
      description: `Phase 1 — building the max-heap. Leaves are already valid heaps, so start at the last parent, index ${Math.max(lastParent, 0)}.`,
    },
    n,
  );

  for (let i = lastParent; i >= 0; i--) {
    yield frame(
      {
        pivot: i,
        lineNumber: 3,
        description: `Heapifying subtree rooted at index ${i} (value ${array[i]}).`,
      },
      n,
    );
    yield* heapify(n, i);
  }

  yield frame(
    {
      lineNumber: 4,
      description: `Max-heap complete — the largest value ${array[0]} now sits at the root. Phase 2 extracts it repeatedly.`,
    },
    n,
  );

  // ── Phase 2: swap the root to the end, shrink the heap, re-sift ──────────
  for (let end = n - 1; end > 0; end--) {
    yield frame(
      {
        swapping: [0, end],
        lineNumber: 5,
        description: `Extracting the maximum ${array[0]}: swap it with index ${end}, the last slot of the live heap.`,
      },
      end + 1,
    );

    const temp = array[0];
    array[0] = array[end];
    array[end] = temp;
    const tempId = ids[0];
    ids[0] = ids[end];
    ids[end] = tempId;

    yield frame(
      {
        swapping: [0, end],
        lineNumber: 5,
        description: `${array[end]} is now locked into its final position at index ${end}. Heap shrinks to size ${end}.`,
      },
      end,
    );

    if (end > 1) {
      yield frame(
        {
          pivot: 0,
          lineNumber: 6,
          description: `The new root ${array[0]} arrived from a leaf and probably breaks the heap. Sift it down through the remaining ${end} elements.`,
        },
        end,
      );
      yield* heapify(end, 0);
    }
  }

  yield frame(
    {
      lineNumber: 0,
      description: 'Heap Sort complete. Every extraction was O(log n), so the total is O(n log n) on every input — no worst case to fall into.',
    },
    0,
  );
}
