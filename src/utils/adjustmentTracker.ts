/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Adjustment } from '../types';

/**
 * Recalculates and validates adjustment character ranges when text content changes.
 * Preserves adjustments if text before them changes, and removes/invalidates them if selected text is deleted.
 */
export function recalculateAdjustments(
  oldText: string,
  newText: string,
  adjustments: Adjustment[]
): Adjustment[] {
  if (adjustments.length === 0) return [];
  if (oldText === newText) return adjustments;

  // Calculate common prefix length
  let prefixLen = 0;
  while (
    prefixLen < oldText.length &&
    prefixLen < newText.length &&
    oldText[prefixLen] === newText[prefixLen]
  ) {
    prefixLen++;
  }

  // Calculate common suffix length
  let oldSuffix = oldText.length;
  let newSuffix = newText.length;
  while (
    oldSuffix > prefixLen &&
    newSuffix > prefixLen &&
    oldText[oldSuffix - 1] === newText[newSuffix - 1]
  ) {
    oldSuffix--;
    newSuffix--;
  }

  const delta = newText.length - oldText.length;

  const updated: Adjustment[] = [];

  for (const adj of adjustments) {
    let { startChar, endChar, selectedText } = adj;

    // Case 1: Edit occurred completely after the adjustment -> range stays identical
    if (oldSuffix >= endChar) {
      if (newText.substring(startChar, endChar) === selectedText) {
        updated.push({ ...adj, startChar, endChar });
        continue;
      }
    }

    // Case 2: Edit occurred completely before the adjustment -> shift offsets by delta
    if (prefixLen <= startChar) {
      const newStart = startChar + delta;
      const newEnd = endChar + delta;

      if (
        newStart >= 0 &&
        newEnd <= newText.length &&
        newText.substring(newStart, newEnd) === selectedText
      ) {
        updated.push({ ...adj, startChar: newStart, endChar: newEnd });
        continue;
      }
    }

    // Case 3: Edit overlapped or broke adjustment -> search for exact selectedText nearby
    const searchWindowStart = Math.max(0, startChar - 50);
    const searchWindowEnd = Math.min(newText.length, endChar + 50 + Math.abs(delta));
    const searchSub = newText.substring(searchWindowStart, searchWindowEnd);

    const foundIdx = searchSub.indexOf(selectedText);
    if (foundIdx !== -1) {
      const realStart = searchWindowStart + foundIdx;
      const realEnd = realStart + selectedText.length;
      updated.push({ ...adj, startChar: realStart, endChar: realEnd });
    } else {
      // Selected text was deleted or significantly altered -> drop adjustment
      console.warn(`[AdjustmentTracker] Dropped adjustment for deleted string "${selectedText}"`);
    }
  }

  return updated;
}
