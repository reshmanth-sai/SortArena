/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Correctness harness for the algorithm generators.
 *
 *   npm run test
 *
 * The generators are pure, so this is cheap: drain each one, assert the final
 * frame is sorted, assert the multiset never changes mid-trace, and assert that
 * the algorithms which claim stability actually deliver it.
 */

import { ALGORITHMS, ALGORITHM_ORDER } from '../src/algorithms';
import { computeTrace, isTraceStable } from '../src/utils/sortTrace';
import { PRESETS, WORST_CASES, buildWorstCase } from '../src/utils/dataEngine';
import { AlgorithmType } from '../src/types';

let failures = 0;
let checks = 0;

function check(label: string, condition: boolean, detail = '') {
  checks++;
  if (!condition) {
    failures++;
    console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

const multiset = (arr: number[]) => [...arr].sort((a, b) => a - b).join(',');

/** Algorithms for which at least one input actually reordered equal keys. */
const witnessedUnstable = new Set<AlgorithmType>();

const CASES: { name: string; input: number[] }[] = [
  { name: 'random distinct', input: [42, 17, 93, 8, 61, 35, 77, 24] },
  { name: 'already sorted', input: [3, 9, 14, 21, 30, 44, 58] },
  { name: 'strictly reversed', input: [58, 44, 30, 21, 14, 9, 3] },
  { name: 'heavy duplicates', input: [25, 10, 25, 10, 40, 25, 10, 40] },
  { name: 'all identical', input: [7, 7, 7, 7, 7] },
  { name: 'two elements', input: [9, 4, 4] },
  { name: 'three digit keys', input: [301, 45, 199, 87, 460, 12, 199] },
];

console.log(`\nVerifying ${ALGORITHM_ORDER.length} algorithms across ${CASES.length} inputs\n`);

for (const algorithm of ALGORITHM_ORDER) {
  const entry = ALGORITHMS[algorithm];
  console.log(`${entry.definition.name}`);

  for (const { name, input } of CASES) {
    const expected = [...input].sort((a, b) => a - b);
    const trace = computeTrace(algorithm, input);

    check(`${name}: produces frames`, trace.steps.length > 0);
    if (trace.steps.length === 0) continue;

    const finalArray = trace.steps[trace.steps.length - 1].array;
    check(
      `${name}: final frame is sorted`,
      finalArray.join(',') === expected.join(','),
      `got [${finalArray.join(', ')}]`,
    );

    const expectedMultiset = multiset(input);
    check(`${name}: first frame matches the input`, multiset(trace.steps[0].array) === expectedMultiset);
    check(`${name}: last frame matches the input`, multiset(finalArray) === expectedMultiset);

    // Sorts that only ever swap can never show a value that is not in the input.
    // Merging and the distribution sorts legitimately expose a half-written
    // buffer mid-trace, so the invariant only applies to the swap-only family.
    if (entry.swapsOnly) {
      const badFrame = trace.steps.findIndex((step) => multiset(step.array) !== expectedMultiset);
      check(`${name}: multiset preserved on every frame`, badFrame === -1, `frame ${badFrame}`);
    }

    // React keys must be unique inside every single frame.
    const dupFrame = trace.steps.findIndex(
      (step) => new Set(step.elementIds ?? []).size !== (step.elementIds ?? []).length,
    );
    check(`${name}: element ids unique per frame`, dupFrame === -1, `frame ${dupFrame}`);

    // Every frame points at a real pseudocode line.
    const lineCount = entry.definition.pseudocode.length;
    const badLine = trace.steps.findIndex(
      (step) => step.lineNumber < 0 || step.lineNumber >= lineCount,
    );
    check(`${name}: pseudocode line numbers in range`, badLine === -1, `frame ${badLine}`);

    // Identity must survive end to end: the final frame is a permutation of the
    // first, with no element lost and none invented.
    const firstIds = trace.steps[0].elementIds ?? [];
    const lastIds = trace.steps[trace.steps.length - 1].elementIds ?? [];
    check(
      `${name}: element identity survives the trace`,
      firstIds.length === lastIds.length && lastIds.every((id) => firstIds.includes(id)),
      `${lastIds.filter((id) => !firstIds.includes(id)).join(', ')}`,
    );

    // Identity must also agree with the values it is attached to.
    const idToValue = new Map<string, number>();
    firstIds.forEach((id, idx) => idToValue.set(id, trace.steps[0].array[idx]));
    check(
      `${name}: identity tracks the right value`,
      lastIds.every((id, idx) => idToValue.get(id) === finalArray[idx]),
    );

    // Stability claims must hold on inputs that can actually test them.
    // A stable sort must never reorder equal keys. An unstable one is merely
    // not guaranteed to preserve them, so a single input proves nothing —
    // that direction is checked once, across all inputs, below.
    const observed = isTraceStable(trace);
    if (observed !== null) {
      if (entry.stable) {
        check(`${name}: stability claim holds`, observed === true);
      } else if (observed === false) {
        witnessedUnstable.add(algorithm);
      }
    }
  }
}

console.log('\nStability claims');
for (const algorithm of ALGORITHM_ORDER) {
  if (ALGORITHMS[algorithm].stable) continue;
  check(
    `${ALGORITHMS[algorithm].definition.name}: unstable claim is demonstrable`,
    witnessedUnstable.has(algorithm),
    'no test input reordered equal keys',
  );
}

console.log('\nPresets');
for (const preset of PRESETS) {
  const vector = preset.build(12);
  if (vector === null) {
    check(`${preset.label}: random sentinel`, preset.id === 'random');
    continue;
  }
  check(`${preset.label}: right length`, vector.length === 12, `got ${vector.length}`);
  check(`${preset.label}: values in range`, vector.every((v) => v >= 1 && v <= 499));
}

const duplicateBearing = ['fewunique', 'allequal', 'doublepeak'];
for (const id of duplicateBearing) {
  const vector = PRESETS.find((p) => p.id === id)!.build(12)!;
  check(`${id}: actually contains duplicates`, new Set(vector).size < vector.length);
}

console.log('\nWorst cases');
for (const algorithm of Object.keys(WORST_CASES) as AlgorithmType[]) {
  const vector = buildWorstCase(algorithm, 14);
  check(`${algorithm}: right length`, vector.length === 14);
  check(`${algorithm}: values in range`, vector.every((v) => v >= 1 && v <= 499));

  const trace = computeTrace(algorithm, vector);
  const expected = [...vector].sort((a, b) => a - b);
  check(
    `${algorithm}: worst case still sorts`,
    trace.steps[trace.steps.length - 1].array.join(',') === expected.join(','),
  );
}

// QuickSort's advertised degradation should be measurable, not just claimed.
const size = 16;
const sortedInput = buildWorstCase('quicksort', size);
const quickOnSorted = computeTrace('quicksort', sortedInput);
const mergeOnSorted = computeTrace('mergesort', sortedInput);
const quickCompares = quickOnSorted.stats.compares[quickOnSorted.stats.compares.length - 1];
const mergeCompares = mergeOnSorted.stats.compares[mergeOnSorted.stats.compares.length - 1];
console.log(`\nQuickSort vs Merge Sort on sorted input (n=${size}): ${quickCompares} vs ${mergeCompares} compares`);
check('quicksort degrades on sorted input', quickCompares > mergeCompares);

console.log(
  failures === 0
    ? `\n✓ ${checks} checks passed\n`
    : `\n✗ ${failures} of ${checks} checks failed\n`,
);
process.exit(failures === 0 ? 0 : 1);
