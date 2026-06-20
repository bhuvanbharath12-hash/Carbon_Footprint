/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SectorData {
  readonly averageEmission: number; // kg of CO2 per share unit
  readonly cleanAlternative: string;
  readonly alternativeTicker: string;
}

export const SECTOR_REGISTRY: Record<string, SectorData> = {
  ENERGY: { averageEmission: 12.5, cleanAlternative: "NextEra Energy", alternativeTicker: "NEE" },
  TECH: { averageEmission: 1.2, cleanAlternative: "Brookfield Renewable", alternativeTicker: "BEPC" },
  TRANSPORT: { averageEmission: 8.4, cleanAlternative: "Tesla Motors", alternativeTicker: "TSLA" }
};

export const EMISSION_THRESHOLDS = {
  HIGH: 8.0,
  MEDIUM: 3.0,
  LOW: 1.0
};
