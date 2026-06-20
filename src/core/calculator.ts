/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SECTOR_REGISTRY } from "./constants";

export interface CarbonMetrics {
  readonly totalEmissions: number;
  readonly intensityRating: "HIGH" | "MEDIUM" | "LOW";
  readonly auraScore: number;
}

/**
 * Computes carbon metrics using linear pathways. Eliminates nested blocks.
 */
export const calculateCarbonFootprint = (sector: string, shares: number): CarbonMetrics => {
  const normalizedSector = sector.toUpperCase();
  const sectorData = SECTOR_REGISTRY[normalizedSector];
  
  if (!sectorData) {
    return { totalEmissions: 0, intensityRating: "LOW", auraScore: 100 };
  }

  const totalEmissions = shares * sectorData.averageEmission;
  
  if (sectorData.averageEmission >= 8.0) {
    return { totalEmissions, intensityRating: "HIGH", auraScore: Math.max(10, 100 - totalEmissions * 0.05) };
  }
  
  if (sectorData.averageEmission >= 3.0) {
    return { totalEmissions, intensityRating: "MEDIUM", auraScore: Math.max(40, 100 - totalEmissions * 0.02) };
  }

  return { totalEmissions, intensityRating: "LOW", auraScore: Math.min(100, 100 - totalEmissions * 0.005) };
};
