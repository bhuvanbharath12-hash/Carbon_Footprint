/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let isGeminiConfigured = false;
let ai: GoogleGenAI | null = null;

if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    isGeminiConfigured = true;
  } catch (err) {
    console.warn("Unable to initialize GoogleGenAI. Fallback mocks will be used.", err);
  }
}

// SECURE PROXY API ROUTE FOR THE COGNITIVE NUDGE
app.post("/api/gemini/nudge", async (req: Request, res: Response): Promise<void> => {
  const { ticker, sector, shares, pricePerShare, carbonFootprintKg } = req.body;

  if (!ticker || !sector) {
    res.status(400).json({ error: "Missing required transactional payload metrics." });
    return;
  }

  // Gemini Fallback Mode
  if (!isGeminiConfigured || !ai) {
    const rawAdvice = `Notice: Allocation into ${ticker.toUpperCase()} (${sector}) carries an amplified carbon signature of ${carbonFootprintKg || 0} kg CO2e. Consider transitioning capital toward cleaner sector options such as NextEra Energy or Tesla.`;
    res.json({
      success: true,
      advice: rawAdvice,
      explanation: rawAdvice,
      timestamp: Date.now(),
      alternatives: getLocalAlternatives(sector, carbonFootprintKg || 0),
    });
    return;
  }

  try {
    const prompt = `You are an elite behavioral psychologist assisting in 'CarbonFolio'.
The investor is attempting to buy ${shares || 100} shares of "${ticker.toUpperCase()}" in the carbon-heavy "${sector}" industry sector, creating a huge ${carbonFootprintKg || 0} kg CO2e footprint.
Generate a friendly but firm psychological nudge (using "cognitive friction") pointing out the negative climate impact of investing in ${sector}. 
Suggest exactly two greener, lower-carbon alternative stocks/companies in the related space. Provide their tickers, names, and suitability explanations.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional behavioral economist specializing in climate micro-nudges. Produce action-oriented psychological friction.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: {
              type: Type.STRING,
              description: "A highly persuasive cognitive nudge that raises friction about high greenhouse emissions.",
            },
            alternatives: {
              type: Type.ARRAY,
              description: "Two realistic, lower-intensity stock alternatives.",
              items: {
                type: Type.OBJECT,
                properties: {
                  ticker: { type: Type.STRING, description: "Authentic stock symbol, uppercase." },
                  name: { type: Type.STRING, description: "Short official company name." },
                  sectorSuitability: { type: Type.STRING, description: "One sentence explaining sustainability benefit." },
                },
                required: ["ticker", "name", "sectorSuitability"],
              },
            },
          },
          required: ["advice", "alternatives"],
        },
      },
    });

    const responseText = response.text || "{}";
    const parsedData = JSON.parse(responseText.trim());

    res.json({
      success: true,
      advice: parsedData.advice,
      explanation: parsedData.advice,
      timestamp: Date.now(),
      alternatives: parsedData.alternatives,
    });
  } catch (err: any) {
    const fallbackAdvice = `Notice: Allocation into ${ticker.toUpperCase()} (${sector}) carries an amplified carbon signature. Consider transitioning capital toward cleaner sector options like Brookfield Renewable.`;
    res.json({
      success: true,
      advice: fallbackAdvice,
      explanation: fallbackAdvice,
      timestamp: Date.now(),
      alternatives: getLocalAlternatives(sector, carbonFootprintKg || 0),
    });
  }
});

function getLocalAlternatives(sector: string, originalFootprint: number) {
  if (sector.toUpperCase() === "ENERGY") {
    return [
      { ticker: "NEE", name: "NextEra Energy", sectorSuitability: "Outstanding - Diverts investment directly into wind and solar infrastructure." },
      { ticker: "BEPC", name: "Brookfield Renewable Corp", sectorSuitability: "Exceptional - Massive global pure-play renewable energy asset owner." }
    ];
  }
  if (sector.toUpperCase() === "TRANSPORT") {
    return [
      { ticker: "TSLA", name: "Tesla Motors", sectorSuitability: "High - Electric vehicles, utility scale battery storage and solar integration." },
      { ticker: "RIVN", name: "Rivian Automotive", sectorSuitability: "Viable - Zero emissions light-duty electric trucks and delivery vans." }
    ];
  }
  return [
    { ticker: "MSFT", name: "Microsoft Corporation", sectorSuitability: "Very Eco-Friendly - Committed to water positive, zero waste, and carbon negative operations." },
    { ticker: "BEPC", name: "Brookfield Renewable Corp", sectorSuitability: "A fantastic low carbon alternative for generic funds." }
  ];
}

// INTEGRATE VITE FOR ENHANCED FULL STACK CAPABILITIES
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CarbonFolio Server running actively on http://0.0.0.0:${PORT}`);
  });
}

startServer();
export { app };
