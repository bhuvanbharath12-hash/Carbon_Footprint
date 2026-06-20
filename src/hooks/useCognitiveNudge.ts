/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from "react";

export interface NudgeAlternative {
  readonly ticker: string;
  readonly name: string;
  readonly sectorSuitability: string;
}

export interface NudgePayload {
  readonly success: boolean;
  readonly advice: string;
  readonly explanation: string;
  readonly timestamp: number;
  readonly alternatives: NudgeAlternative[];
  readonly error?: string;
}

export interface UseCognitiveNudgeResult {
  readonly isLoading: boolean;
  readonly nudgeData: NudgePayload | null;
  readonly error: string | null;
  readonly executeNudge: (params: {
    ticker: string;
    sector: string;
    shares: number;
    pricePerShare: number;
    carbonFootprintKg: number;
  }) => Promise<NudgePayload>;
  readonly clearNudge: () => void;
}

/**
 * Hook to request and maintain the Cognitive Nudge alternative recommendations.
 * Incorporates elegant, reliable system fallbacks if the API times out or fails (500).
 */
export function useCognitiveNudge(): UseCognitiveNudgeResult {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [nudgeData, setNudgeData] = useState<NudgePayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearNudge = useCallback(() => {
    setNudgeData(null);
    setError(null);
  }, []);

  const executeNudge = useCallback(async (params: {
    ticker: string;
    sector: string;
    shares: number;
    pricePerShare: number;
    carbonFootprintKg: number;
  }): Promise<NudgePayload> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/gemini/nudge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data: NudgePayload = await response.json();
      if (data.success) {
        setNudgeData(data);
        setIsLoading(false);
        return data;
      }
      throw new Error(data.error || "Cognitive Interception engine failed.");
    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : String(e);
      setError(errMsg);

      // Gracefully fall back to local advisory if the endpoint is non-responsive
      const fallbackAdvice = `Notice: Allocation into ${params.ticker.toUpperCase()} (${params.sector}) carries an intensified carbon rating. Consider transitioning capital toward cleaner sector options such as NextEra Energy or Tesla.`;
      const fallbackPayload: NudgePayload = {
        success: true,
        advice: fallbackAdvice,
        explanation: fallbackAdvice,
        timestamp: Date.now(),
        alternatives: getLocalSectorAlternatives(params.sector),
      };

      setNudgeData(fallbackPayload);
      setIsLoading(false);
      return fallbackPayload;
    }
  }, []);

  return {
    isLoading,
    nudgeData,
    error,
    executeNudge,
    clearNudge,
  };
}

function getLocalSectorAlternatives(sector: string): NudgeAlternative[] {
  const sectorNormalized = sector.toUpperCase();
  if (sectorNormalized === "ENERGY") {
    return [
      { ticker: "NEE", name: "NextEra Energy", sectorSuitability: "Outstanding - Direct asset investment into utility-scale wind and solar infrastructure." },
      { ticker: "BEPC", name: "Brookfield Renewable Corp", sectorSuitability: "Exceptional - Large scale pure-play clean power yield generator." }
    ];
  }
  if (sectorNormalized === "TRANSPORT") {
    return [
      { ticker: "TSLA", name: "Tesla Motors", sectorSuitability: "High - Absolute pioneer in carbon offset and battery density frameworks." },
      { ticker: "RIVN", name: "Rivian Automotive", sectorSuitability: "Viable - Advanced commercial vehicle electrification systems." }
    ];
  }
  // TECH or defaults
  return [
    { ticker: "BEPC", name: "Brookfield Renewable Corp", sectorSuitability: "Excellent fallback option targeting general structural decarbonization." },
    { ticker: "NEE", name: "NextEra Energy", sectorSuitability: "Direct investment diverted away from intensive legacy grids." }
  ];
}
