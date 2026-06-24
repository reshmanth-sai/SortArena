/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Generates an array of unique random integers in the specified range using Fisher-Yates shuffle.
 * Guarantees absolutely no duplicate numbers.
 */
export function generateUniqueArray(size: number, min: number, max: number): number[] {
  const range = max - min + 1;
  const targetSize = Math.max(3, Math.min(size, range));

  // Build the complete value pool
  const pool: number[] = [];
  for (let i = min; i <= max; i++) {
    pool.push(i);
  }

  // Shuffle the pool
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = pool[i];
    pool[i] = pool[j];
    pool[j] = temp;
  }

  return pool.slice(0, targetSize);
}

/**
 * Parse and clean a comma-separated custom inputs string.
 * Filters non-numerical/NaN entries, removes duplicates, and screens for bounds.
 * Returns null if there are fewer than 3 valid numbers.
 */
export function parseCustomInput(input: string): number[] | null {
  if (!input || !input.trim()) {
    return null;
  }

  const parsed = input
    .split(',')
    .map((part) => parseInt(part.trim(), 10))
    .filter((val) => !isNaN(val) && val > 0 && val < 500);

  const unique = Array.from(new Set(parsed));
  if (unique.length < 3) {
    return null;
  }

  return unique;
}
