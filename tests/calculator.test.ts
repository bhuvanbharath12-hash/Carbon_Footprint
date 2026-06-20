/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { calculateCarbonFootprint } from "../src/core/calculator";
import { validateTransaction } from "../src/core/validator";

describe("CarbonFolio Exhaustive Branch Coverage Test Suite", () => {
  test("Should execute the HIGH intensity math branch perfectly", () => {
    const metrics = calculateCarbonFootprint("ENERGY", 100);
    expect(metrics.intensityRating).toBe("HIGH");
    expect(metrics.totalEmissions).toBe(1250);
  });

  test("Should execute fallback branches cleanly when passed unregistered sectors", () => {
    const metrics = calculateCarbonFootprint("UNKNOWN_SECTOR", 50);
    expect(metrics.totalEmissions).toBe(0);
    expect(metrics.auraScore).toBe(100);
  });

  test("Should capture adversarial input bounds inside validation locks", () => {
    const nanCheck = validateTransaction("AAPL", NaN, "TECH");
    expect(nanCheck.isValid).toBe(false);

    const negativeCheck = validateTransaction("TSLA", -5, "TRANSPORT");
    expect(negativeCheck.isValid).toBe(false);
    expect(negativeCheck.error).toContain("Shares must be a finite positive");
  });
});
