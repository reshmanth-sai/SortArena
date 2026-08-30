/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlgorithmType, Snapshot } from '../types';
import { ALGORITHMS } from '../algorithms';

export interface RunningStats {
  /** compares[i] = total comparisons performed up to and including frame i. */
  compares: number[];
  /** swaps[i] = total swaps/writes performed up to and including frame i. */
  swaps: number[];
}

export interface SortTrace {
  steps: Snapshot[];
  stats: RunningStats;
  /**
   * elementId → stability tag ('a', 'b', 'c'…), present only for values that
   * occur more than once in the input. Reading the tags left to right after the
   * sort shows at a glance whether the algorithm was stable.
   */
  duplicateTags: Record<string, string>;
}

const EMPTY_TRACE: SortTrace = { steps: [], stats: { compares: [], swaps: [] }, duplicateTags: {} };

/**
 * Drains an algorithm generator, stamping each frame with the element identity
 * of that exact moment.
 *
 * Generators mutate the `ids` array alongside their own writes, so sampling it
 * per yield gives a key that follows an element as it moves. Transient
 * duplicates are possible mid-write — merging and the distribution sorts leave
 * a stale copy in the tail until it is overwritten — so later repeats collapse
 * to a positional ghost key. Writes always progress left to right, which makes
 * the first occurrence the live one.
 */
export function runGenerator(algorithm: AlgorithmType, array: number[]): Snapshot[] {
  const ids = array.map((_, i) => `el-${i}`);
  const generator = ALGORITHMS[algorithm].generator(array, ids);
  const steps: Snapshot[] = [];

  let result = generator.next();
  while (!result.done) {
    if (result.value) {
      steps.push({ ...result.value, elementIds: uniqueIds(ids) });
    }
    result = generator.next();
  }
  return steps;
}

/** Collapses transient repeats to a positional key so React never sees a duplicate. */
function uniqueIds(ids: string[]): string[] {
  const seen = new Set<string>();
  return ids.map((id, index) => {
    if (id && !seen.has(id)) {
      seen.add(id);
      return id;
    }
    return `ghost-${index}`;
  });
}

/**
 * Prefix sums of comparisons and swaps.
 *
 * Computed once per trace: reading a counter during playback is then O(1)
 * instead of re-walking every frame from zero on each tick.
 */
export function buildRunningStats(steps: Snapshot[]): RunningStats {
  const compares: number[] = new Array(steps.length);
  const swaps: number[] = new Array(steps.length);

  let compareTotal = 0;
  let swapTotal = 0;

  for (let i = 0; i < steps.length; i++) {
    const snap = steps[i];
    const prev = i > 0 ? steps[i - 1] : null;

    if (snap.comparing.length > 0) {
      if (!prev || prev.comparing.join(',') !== snap.comparing.join(',')) compareTotal++;
    }
    if (snap.swapping.length > 0) {
      if (!prev || prev.swapping.join(',') !== snap.swapping.join(',')) swapTotal++;
    }

    compares[i] = compareTotal;
    swaps[i] = swapTotal;
  }

  return { compares, swaps };
}

/** Reads a counter at an arbitrary (possibly out-of-range) frame index. */
export function statAt(series: number[], index: number): number {
  if (series.length === 0) return 0;
  return series[Math.max(0, Math.min(index, series.length - 1))];
}

const TAG_ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

/**
 * Labels repeated values so their relative order is trackable.
 *
 * `[7, 3, 7]` produces `{ 'el-0': 'a', 'el-2': 'b' }`; the unique 3 gets no tag
 * because there is nothing to compare it against.
 */
export function buildDuplicateTags(array: number[]): Record<string, string> {
  const occurrences: Record<number, number[]> = {};
  array.forEach((value, idx) => {
    if (!occurrences[value]) occurrences[value] = [];
    occurrences[value].push(idx);
  });

  const tags: Record<string, string> = {};
  for (const indices of Object.values(occurrences)) {
    if (indices.length < 2) continue;
    indices.forEach((idx, rank) => {
      tags[`el-${idx}`] = TAG_ALPHABET[rank] ?? `${rank + 1}`;
    });
  }
  return tags;
}

/** Full trace for one algorithm against one starting vector. */
export function computeTrace(algorithm: AlgorithmType, array: number[]): SortTrace {
  if (array.length === 0) return EMPTY_TRACE;

  const steps = runGenerator(algorithm, array);
  return {
    steps,
    stats: buildRunningStats(steps),
    duplicateTags: buildDuplicateTags(array),
  };
}

/**
 * Detects whether equal keys came out in their original relative order.
 * Returns null when the input has no duplicates to judge.
 */
export function isTraceStable(trace: SortTrace): boolean | null {
  if (Object.keys(trace.duplicateTags).length === 0 || trace.steps.length === 0) return null;

  const initialArray = trace.steps[0].array;
  const finalIds = trace.steps[trace.steps.length - 1].elementIds;
  if (!finalIds) return null;

  // Within each value group, tags must still read in ascending order.
  const lastTagSeen: Record<number, string> = {};

  for (const id of finalIds) {
    const tag = trace.duplicateTags[id];
    if (!tag) continue;

    const originalIndex = Number(id.slice('el-'.length));
    const value = initialArray[originalIndex];
    if (value === undefined) continue;

    const previous = lastTagSeen[value];
    if (previous !== undefined && previous > tag) return false;
    lastTagSeen[value] = tag;
  }

  return true;
}
