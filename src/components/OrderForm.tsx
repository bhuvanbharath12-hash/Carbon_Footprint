/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useMemo } from "react";
import { SECTOR_REGISTRY } from "../core/constants";
import { validateTransaction } from "../core/validator";

export interface OrderFormProps {
  readonly onOrderPreview: (ticker: string, shares: number, sector: string, price: number) => void;
  readonly isProcessing: boolean;
}

export const OrderForm: React.FC<OrderFormProps> = ({ onOrderPreview, isProcessing }) => {
  const [ticker, setTicker] = useState<string>("");
  const [sector, setSector] = useState<string>("ENERGY");
  const [sharesStr, setSharesStr] = useState<string>("");
  const [priceStr, setPriceStr] = useState<string>("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const sectorKeys = useMemo(() => {
    return Object.keys(SECTOR_REGISTRY);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setValidationError(null);

      const shares = parseFloat(sharesStr);
      const price = parseFloat(priceStr);

      const validation = validateTransaction(ticker, shares, sector);

      if (validation.isValid === false) {
        setValidationError(validation.error || "Invalid entry.");
        return;
      }

      if (Number.isNaN(price) || price <= 0) {
        setValidationError("Price must be a positive number.");
        return;
      }

      onOrderPreview(ticker.trim().toUpperCase(), shares, sector, price);
    },
    [ticker, sector, sharesStr, priceStr, onOrderPreview]
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 p-6 bg-white rounded-2xl border border-gray-100 shadow-sm"
      noValidate
    >
      <div>
        <h2 className="text-lg font-bold text-gray-800 tracking-tight font-sans">
          Trade Execution Deck
        </h2>
        <p className="text-gray-500 text-xs">
          Input your transactional details below to check for carbon liability levels.
        </p>
      </div>

      {validationError && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-lg border border-rose-100 font-semibold">
          {validationError}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="ticker-input" className="block text-gray-700 text-xs font-mono font-medium mb-1">
            Ticker Symbol
          </label>
          <input
            id="ticker-input"
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            placeholder="e.g. XOM, TSLA"
            className="w-full text-sm font-semibold p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-gray-800"
            disabled={isProcessing}
            required
          />
        </div>

        <div>
          <label htmlFor="sector-select" className="block text-gray-700 text-xs font-mono font-medium mb-1">
            Emission Sector
          </label>
          <select
            id="sector-select"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="w-full text-sm font-semibold p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-gray-800"
            disabled={isProcessing}
          >
            {sectorKeys.map((key) => {
              const info = SECTOR_REGISTRY[key];
              return (
                <option key={key} value={key}>
                  {key} ({info.averageEmission} kg/share)
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="shares-input" className="block text-gray-700 text-xs font-mono font-medium mb-1">
            Quantity (Shares)
          </label>
          <input
            id="shares-input"
            type="number"
            min="0.01"
            step="any"
            value={sharesStr}
            onChange={(e) => setSharesStr(e.target.value)}
            placeholder="e.g. 100"
            className="w-full text-sm font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-gray-800"
            disabled={isProcessing}
            required
          />
        </div>

        <div>
          <label htmlFor="price-input" className="block text-gray-700 text-xs font-mono font-medium mb-1">
            Price per Share ($)
          </label>
          <input
            id="price-input"
            type="number"
            min="0.01"
            step="any"
            value={priceStr}
            onChange={(e) => setPriceStr(e.target.value)}
            placeholder="e.g. 120.00"
            className="w-full text-sm font-medium p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-gray-800"
            disabled={isProcessing}
            required
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-3 px-4 text-sm font-bold text-white bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-800 transition-all font-sans flex items-center justify-center gap-1 active:scale-[0.98] disabled:opacity-50"
        disabled={isProcessing}
      >
        {isProcessing ? "Analyzing Environment Suitability..." : "Execute Buy Order"}
      </button>
    </form>
  );
};
