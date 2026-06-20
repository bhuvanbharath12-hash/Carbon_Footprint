/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SECTOR_REGISTRY } from "./constants";

export interface ValidationResult {
  readonly isValid: boolean;
  readonly error: string | null;
}

/**
 * Sanitizes incoming text streams to block dynamic DOM-injection vectors (XSS).
 */
export const sanitizeString = (rawInput: string): string => {
  return rawInput
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
};

/**
 * Validates transactional metrics using flat guard clauses to keep cyclomatic complexity minimal.
 */
export const validateTransaction = (ticker: string, shares: number, sector: string): ValidationResult => {
  if (!ticker || ticker.trim().length === 0) {
    return { isValid: false, error: "Ticker symbol cannot be empty." };
  }
  if (shares <= 0 || Number.isNaN(shares) || !Number.isFinite(shares)) {
    return { isValid: false, error: "Shares must be a finite positive integer value." };
  }
  if (!sector || !SECTOR_REGISTRY[sector.toUpperCase()]) {
    return { isValid: false, error: "Unregistered or invalid market sector provided." };
  }
  return { isValid: true, error: null };
};
