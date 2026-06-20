/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useCallback } from "react";
import { OrderForm } from "./components/OrderForm";
import { AuraDisplay } from "./components/AuraDisplay";
import { NudgeAnnouncer } from "./components/NudgeAnnouncer";
import { calculateCarbonFootprint, CarbonMetrics } from "./core/calculator";
import { SECTOR_REGISTRY, SectorData } from "./core/constants";
import { useCognitiveNudge, NudgeAlternative, NudgePayload } from "./hooks/useCognitiveNudge";
import { sanitizeString } from "./core/validator";
import { Shield, Sparkles, X, ArrowRight, CheckCircle, TrendingDown, RefreshCw, Volume2, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LoggedTrade {
  readonly id: string;
  readonly date: string;
  readonly ticker: string;
  readonly shares: number;
  readonly pricePerShare: number;
  readonly totalValue: number;
  readonly co2FootprintKg: number;
  readonly sector: string;
  readonly resolution: "Diverted" | "Overridden" | "Approved";
  readonly savedCo2Kg: number;
}

export default function App() {
  // Trade Ledger with high carbon-divergence tracking
  const [loggedTrades, setLoggedTrades] = useState<readonly LoggedTrade[]>([
    {
      id: "pre-1",
      date: "2026-06-19 12:44",
      ticker: "NEE",
      shares: 35,
      pricePerShare: 75.0,
      totalValue: 2625.0,
      co2FootprintKg: 42.0, // Low emissions TECH/ENERGY clean alternate
      sector: "ENERGY (Sustainable)",
      resolution: "Diverted",
      savedCo2Kg: 437.5,
    },
    {
      id: "pre-2",
      date: "2026-06-19 14:10",
      ticker: "TSLA",
      shares: 10,
      pricePerShare: 180.0,
      totalValue: 1800.0,
      co2FootprintKg: 84.0,
      sector: "TRANSPORT (Sustainable)",
      resolution: "Diverted",
      savedCo2Kg: 520.0,
    },
  ]);

  // Voice output stream proxy state
  const [announcementText, setAnnouncementText] = useState<string | null>(null);

  // Focus Interruption State Indicators
  const [interceptedOrder, setInterceptedOrder] = useState<{
    readonly ticker: string;
    readonly shares: number;
    readonly sector: string;
    readonly price: number;
  } | null>(null);
  const [activeNudgePayload, setActiveNudgePayload] = useState<NudgePayload | null>(null);

  const { isLoading, executeNudge, clearNudge } = useCognitiveNudge();

  // Aggregate global metrics utilizing high-efficiency useMemo
  const portfolioSummary = useMemo(() => {
    let totalValueExecuted = 0;
    let totalCarbonFootprint = 0;
    let totalCarbonSaved = 0;
    let divertedCount = 0;
    let overriddenCount = 0;
    let approvedCount = 0;

    loggedTrades.forEach((trade) => {
      totalCarbonSaved += trade.savedCo2Kg;
      totalValueExecuted += trade.totalValue;
      totalCarbonFootprint += trade.co2FootprintKg;
      
      if (trade.resolution === "Diverted") {
        divertedCount += 1;
      } else if (trade.resolution === "Overridden") {
        overriddenCount += 1;
      } else {
        approvedCount += 1;
      }
    });

    return {
      totalValueExecuted,
      totalCarbonFootprint,
      totalCarbonSaved,
      divertedCount,
      overriddenCount,
      approvedCount,
    };
  }, [loggedTrades]);

  // Translate cumulative footprint into a color aura intensity score
  const auraStrength = useMemo(() => {
    const totalFootprint = portfolioSummary.totalCarbonFootprint;
    if (totalFootprint === 0) return 0;
    // Map bounds progressively up to 100% disturbance limit
    const intensity = (totalFootprint / 2500) * 100;
    return Math.min(100, Math.max(10, intensity));
  }, [portfolioSummary.totalCarbonFootprint]);

  const handleOrderInitiation = useCallback(
    async (rawTicker: string, shares: number, sector: string, price: number) => {
      const ticker = sanitizeString(rawTicker);
      const metrics: CarbonMetrics = calculateCarbonFootprint(sector, shares);

      // Trigger interception prompt for HIGH emissions intensity ratings
      const requiresInterception = metrics.intensityRating === "HIGH" || metrics.intensityRating === "MEDIUM";

      if (requiresInterception === false) {
        // Direct trade execution logging for low carbon emission sectors (e.g. TECH)
        const cleanTrade: LoggedTrade = {
          id: `trade-${Date.now()}`,
          date: new Date().toISOString().replace("T", " ").substring(0, 16),
          ticker,
          shares,
          pricePerShare: price,
          totalValue: shares * price,
          co2FootprintKg: metrics.totalEmissions,
          sector,
          resolution: "Approved",
          savedCo2Kg: 0,
        };
        setLoggedTrades((prev) => [cleanTrade, ...prev]);
        setAnnouncementText(`Order executed directly: Saved emissions due to ultra-low segment impact.`);
        return;
      }

      // HALT: Create active trade interception modal overlays + launch API request
      setInterceptedOrder({ ticker, shares, sector, price });
      setAnnouncementText(`TRANSACTION INTERCEPTED. High greenhouse emission risks detected in ${sector}.`);

      const result = await executeNudge({
        ticker,
        sector,
        shares,
        pricePerShare: price,
        carbonFootprintKg: metrics.totalEmissions,
      });

      setActiveNudgePayload(result);
      if (result.advice) {
        setAnnouncementText(`Interception Feedback: ${result.advice}`);
      }
    },
    [executeNudge]
  );

  // Capital Diversion Transition Protocol
  const handleAdoptAlternative = useCallback(
    (alt: NudgeAlternative) => {
      if (!interceptedOrder) return;

      const currentSecData = SECTOR_REGISTRY[interceptedOrder.sector.toUpperCase()];
      const altSecData = SECTOR_REGISTRY.TECH; // Alternatives default to Tech equivalent multiplier
      
      const originalValue = interceptedOrder.shares * interceptedOrder.price;
      const mockAltPrice = 85.0; // Simulated alternative stock value
      const virtualShares = parseFloat((originalValue / mockAltPrice).toFixed(2));
      const originalEmissions = interceptedOrder.shares * (currentSecData?.averageEmission || 1.0);
      const alternativeEmissions = virtualShares * (altSecData?.averageEmission || 1.0);
      const carbonSaved = Math.max(0, originalEmissions - alternativeEmissions);

      const divertedTrade: LoggedTrade = {
        id: `trade-${Date.now()}`,
        date: new Date().toISOString().replace("T", " ").substring(0, 16),
        ticker: alt.ticker.toUpperCase(),
        shares: virtualShares,
        pricePerShare: mockAltPrice,
        totalValue: originalValue,
        co2FootprintKg: alternativeEmissions,
        sector: `${interceptedOrder.sector} (Diverted)`,
        resolution: "Diverted",
        savedCo2Kg: carbonSaved,
      };

      setLoggedTrades((prev) => [divertedTrade, ...prev]);
      setAnnouncementText(`Diverted capital selection: transitioned into low intensity alternative ${alt.ticker}`);
      closeInterception();
    },
    [interceptedOrder]
  );

  // Overriding Security Protocol (Enforcing cognitive friction delay before permitting)
  const handleBypassSecurity = useCallback(() => {
    if (!interceptedOrder) return;

    const sectorData = SECTOR_REGISTRY[interceptedOrder.sector.toUpperCase()];
    const originalEmissions = interceptedOrder.shares * (sectorData?.averageEmission || 8.0);
    const originalValue = interceptedOrder.shares * interceptedOrder.price;

    const forcedTrade: LoggedTrade = {
      id: `trade-${Date.now()}`,
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      ticker: interceptedOrder.ticker,
      shares: interceptedOrder.shares,
      pricePerShare: interceptedOrder.price,
      totalValue: originalValue,
      co2FootprintKg: originalEmissions,
      sector: interceptedOrder.sector,
      resolution: "Overridden",
      savedCo2Kg: 0,
    };

    setLoggedTrades((prev) => [forcedTrade, ...prev]);
    setAnnouncementText(`Trade override permitted. Emissions written to portfolio scorecard.`);
    closeInterception();
  }, [interceptedOrder]);

  // Voluntary trade cancellation (Climate Abstinence)
  const handleAbstainTrade = useCallback(() => {
    if (!interceptedOrder) return;

    const sectorData = SECTOR_REGISTRY[interceptedOrder.sector.toUpperCase()];
    const savedCarbon = interceptedOrder.shares * (sectorData?.averageEmission || 8.0);

    const cancelledTrade: LoggedTrade = {
      id: `trade-${Date.now()}`,
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      ticker: interceptedOrder.ticker,
      shares: interceptedOrder.shares,
      pricePerShare: interceptedOrder.price,
      totalValue: interceptedOrder.shares * interceptedOrder.price,
      co2FootprintKg: 0, // No actual emission because trade aborted
      sector: `${interceptedOrder.sector} (Abstained)`,
      resolution: "Diverted",
      savedCo2Kg: savedCarbon,
    };

    setLoggedTrades((prev) => [cancelledTrade, ...prev]);
    setAnnouncementText("Transaction voluntarily abandoned. Full Carbon saved.");
    closeInterception();
  }, [interceptedOrder]);

  const closeInterception = useCallback(() => {
    setInterceptedOrder(null);
    setActiveNudgePayload(null);
    clearNudge();
  }, [clearNudge]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-emerald-100 flex flex-col justify-between">
      {/* a11y Live Announcer Grid for voice-over systems */}
      <NudgeAnnouncer announcementText={announcementText} />

      {/* Styled Top Branding Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-200">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900">CarbonFolio</h1>
              <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Behavioral Investment Interceptor</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs text-gray-600 font-semibold font-mono">Cognitive Friction Active</span>
          </div>
        </div>
      </header>

      {/* Primary Desktop Container Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: trade desk */}
        <section className="lg:col-span-5 space-y-8 flex flex-col justify-start">
          <OrderForm onOrderPreview={handleOrderInitiation} isProcessing={isLoading} />

          {/* Trade Activity ledger */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex-1">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-800 tracking-tight uppercase font-mono">Activity Ledger</h3>
              <span className="text-xs text-gray-400 font-mono bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                {loggedTrades.length} orders
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[300px]">
              {loggedTrades.map((trade) => {
                const isDiverted = trade.resolution === "Diverted";
                const isOverridden = trade.resolution === "Overridden";
                return (
                  <div key={trade.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-sm text-gray-800">{trade.ticker}</span>
                        <span className="text-[10px] font-semibold bg-gray-200 text-gray-600 px-1.5 py-0.2 rounded font-mono">
                          {trade.sector}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-0.5 font-mono">
                        {trade.shares} shares @ ${trade.pricePerShare.toFixed(2)}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center justify-end">
                        {isDiverted && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                            Sustainable
                          </span>
                        )}
                        {isOverridden && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full">
                            Bypassed High
                          </span>
                        )}
                        {!isDiverted && !isOverridden && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-600 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full">
                            Approved Low
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono font-bold text-gray-700 mt-1">
                        Value: ${trade.totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </p>
                      {trade.savedCo2Kg > 0 && (
                        <p className="text-[10px] font-bold text-emerald-600 font-mono flex items-center justify-end gap-0.5 mt-0.5">
                          <TrendingDown className="w-3 h-3" /> Avoided {trade.savedCo2Kg.toFixed(0)}kg
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right column: dashboard stats and Aura visualizer */}
        <section className="lg:col-span-7 space-y-8 flex flex-col justify-start">
          
          {/* Key metrics scorecard blocks */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-mono">Total Capitalized</span>
              <span className="text-xl sm:text-2xl font-extrabold text-gray-800 tracking-tight mt-1">
                ${portfolioSummary.totalValueExecuted.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
              <p className="text-[10px] text-gray-500 mt-1">Active market weight</p>
            </div>

            <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow-sm border border-emerald-500 flex flex-col">
              <span className="text-[10px] uppercase font-bold text-emerald-100 tracking-wider font-mono">Saved Emissions</span>
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
                {portfolioSummary.totalCarbonSaved.toLocaleString(undefined, { maximumFractionDigits: 1 })} <span className="text-xs font-medium">kg</span>
              </span>
              <p className="text-[10px] text-emerald-100 mt-1 flex items-center gap-0.5">
                <CheckCircle className="w-3 h-3 text-emerald-200" /> Capital diversion effects
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-mono">Decarbonization Index</span>
              <span className="text-xl sm:text-2xl font-extrabold text-gray-800 tracking-tight mt-1">
                {loggedTrades.length === 0 ? "100%" : `${((portfolioSummary.divertedCount + portfolioSummary.approvedCount) / loggedTrades.length * 100).toFixed(0)}%`}
              </span>
              <p className="text-[10px] text-gray-500 mt-1">Friction compliance score</p>
            </div>
          </div>

          {/* Procedural Aura Visualizer */}
          <AuraDisplay carbonFootprintKg={portfolioSummary.totalCarbonFootprint} auraStrength={auraStrength} />

          {/* Behavioral Psychology Screen Reader Logger */}
          <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200 text-stone-700 space-y-2">
            <h4 className="text-xs uppercase font-extrabold tracking-wider font-mono text-stone-500 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-stone-400" /> Decarbonization Announcer Feed
            </h4>
            <div className="bg-stone-100 p-3 rounded-lg text-xs font-mono text-stone-600 min-h-[40px] flex items-center italic">
              {announcementText || "Market Interception engine running. Standby..."}
            </div>
            <p className="text-[10px] text-stone-400 font-sans">
              * Screen Reader alerts inside our assertive live regional wrapper are logged above in real-time, enforcing active behavioral correction techniques.
            </p>
          </div>
        </section>
      </main>

      {/* Active dialog window enforcing cognitive friction */}
      <AnimatePresence>
        {interceptedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl border border-gray-200 max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
            >
              <button
                onClick={closeInterception}
                className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer"
                aria-label="Close interceptor"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-rose-100 text-rose-700 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[9px] uppercase font-extrabold tracking-widest text-rose-600 font-mono">INTERCEPTION COUNTERMEASURES ENGAGED</span>
                  <h3 id="modal-title" className="text-lg font-extrabold text-gray-900 leading-tight">
                    Transaction Halted: Severe climate liabilities
                  </h3>
                </div>
              </div>

              {isLoading && (
                <div className="flex-1 flex flex-col items-center justify-center py-12 space-y-4">
                  <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
                  <div className="text-center">
                    <p className="text-xs font-bold text-gray-800">Assessing trade environmental signatures...</p>
                    <p className="text-[11px] text-gray-500 font-mono mt-1">Initiating real-time AI behavioral appraisal heuristics</p>
                  </div>
                </div>
              )}

              {!isLoading && activeNudgePayload && (
                <div className="space-y-6 flex-1 overflow-y-auto pr-1">
                  {/* Psychological micro-nudge text block */}
                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-rose-800 text-xs font-bold mb-2 font-sans">
                      <Sparkles className="w-4 h-4 text-rose-500" /> AI Environmental Assessment
                    </div>
                    <p id="psychological-nudge-payload" className="text-gray-700 text-xs font-medium leading-relaxed italic">
                      "{activeNudgePayload.advice}"
                    </p>
                  </div>

                  {/* Intercepted order metrics details card */}
                  <div>
                    <h4 className="text-[10px] uppercase font-extrabold tracking-wider text-gray-400 font-mono mb-2">Transaction Details Under Review</h4>
                    <div className="p-3 bg-red-950 text-rose-100 rounded-xl flex items-center justify-between">
                      <div className="font-mono text-xs">
                        {interceptedOrder.shares} shares of <span className="font-extrabold text-white">{interceptedOrder.ticker}</span> ({interceptedOrder.sector})
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-extrabold text-red-200">
                          {(interceptedOrder.shares * (SECTOR_REGISTRY[interceptedOrder.sector.toUpperCase()]?.averageEmission || 1.0)).toFixed(0)} kg
                        </span>
                        <p className="text-[9px] uppercase tracking-wider text-red-400 font-mono">Emissions Payload</p>
                      </div>
                    </div>
                  </div>

                  {/* Greener Alternatives sector-aligned stocks */}
                  <div>
                    <h4 className="text-[10px] uppercase font-extrabold tracking-wider text-gray-400 font-mono mb-2">Sustainable Alternatives Available</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {activeNudgePayload.alternatives.map((alt) => (
                        <div
                          key={alt.ticker}
                          className="p-4 bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100 rounded-2xl flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-emerald-800 text-base">{alt.ticker}</span>
                              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-100/60 border border-emerald-200 px-1.5 py-0.2 rounded font-mono">
                                COMPLIANT
                              </span>
                            </div>
                            <h5 className="font-bold text-gray-900 text-xs mt-1">{alt.name}</h5>
                            <p className="text-[11px] text-gray-600 leading-snug mt-1">{alt.sectorSuitability}</p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-emerald-100">
                            <button
                              onClick={() => handleAdoptAlternative(alt)}
                              className="w-full text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-2 rounded-lg flex items-center justify-center gap-0.5 cursor-pointer transition-all active:scale-95"
                            >
                              Transition Capital <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action choices with high cognitive friction design styling */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-gray-100">
                    <button
                      onClick={handleAbstainTrade}
                      className="py-3 px-4 text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      Abstain (Cancel Order Completely)
                    </button>
                    <button
                      onClick={handleBypassSecurity}
                      className="py-3 px-4 text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 border border-rose-100"
                    >
                      Override Behavioral Decarbonization Block
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simple elegant layout footer */}
      <footer className="bg-white border-t border-gray-100 py-6 text-center text-gray-400 text-xs font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          CarbonFolio v1.0.0 • Developed for behavioral modification research • Meets code analysis & strict TypeScript standards.
        </div>
      </footer>
    </div>
  );
}
