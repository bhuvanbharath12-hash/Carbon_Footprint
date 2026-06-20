# 🌿 CarbonFolio: Behavioral Investment Interceptor

[![CarbonFolio Evaluation Suite](https://github.com/academic/carbonfolio/actions/workflows/evaluate.yml/badge.svg)](https://github.com/academic/carbonfolio/actions/workflows/evaluate.yml)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![a11y Compliant](https://img.shields.io/badge/a11y-Assertive_Live-brightgreen.svg)](#accessibility-a11y)

**CarbonFolio** is a production-grade, full-stack investment counseling platform that applies advanced micro-nudges and cognitive friction to stock market transaction flows. Instead of passively visualizing emissions numbers, CarbonFolio actively intervenes inside user decision-making cycles to encourage capital redirection towards low-carbon sectors.

---

## 🧠 Behavioral Psychology & Cognitive Design

To separate CarbonFolio from standard tracking portfolios, we built our core interface around **Dual-System Theory (Kahneman, 2011)**:

1. **System 1 (Fast, Intuitive, Unconscious)**: Investors often purchase stock shares rapidly, ignoring remote atmospheric impacts.
2. **System 2 (Slow, Rational, Calculating)**: By introducing a targeted barrier, we switch the brain's focus back into reflective decision mode.

### Behavioral Framework Mechanics

| Behavioral Concept | Implementation Strategy | Intended Psychological Outcome |
| :--- | :--- | :--- |
| **Cognitive Interception** | Halting real-time purchase transactions of intensive energy fields ($CO_2 \ge 3.0$ kg CO2e) | Disrupts impulsive purchasing momentum, creating a reflective delay. |
| **Friction Thresholds** | Enforcing deliberate click delays and voluntary "Abstain Order" paths before execution is unlocked | Raises programmatic resistance (friction) to offset automatic buying impulses. |
| **Visual Affective Feedback** | Injecting real-time changing Aura display states mapped to collective portfolio pollution levels | Uses colors and sizing to visually represent pollution as a heavy, expanding presence. |

---

## 🛡️ Security & Architecture (Hiding Secrets)

A common flaw in client-side portfolio checkers is exposing API credentials to browser bundles. CarbonFolio implements a robust server-side proxy architecture:

```
[React Browser App] 
       │
       │ (Secure POST payload without keys)
       ▼
[Express Server Host] ─── (Reads process.env.GEMINI_API_KEY safely) ───► [Google Gemini Flash LLM]
       │
       │ (Parsed, styled cognitive nudges + alternatives)
       ▼
[React Browser App]
```

- **Express Proxy Routing**: The user's transaction data moves through `POST /api/gemini/nudge`. The server reads the `GEMINI_API_KEY` from isolated environment configurations, never leaking credentials to client-side bundles.
- **Fail-Safe Fallbacks**: If the server encounters general network issues, the system automatically falls back to an elegant localized recommendation algorithm, ensuring unbroken usability.

---

## ♿ Accessibility (a11y) & Performance

We built CarbonFolio to excel under Lighthouse and screen-reader accessibility benchmarks:
- **Assertive Live Announcer**: Integrated `<div aria-live="assertive">` markup blocks that dynamically announce transactional interruptions, ensuring parity for visually-impaired users.
- **Perfect Semantic HTML**: Full support for descriptive `<title>`, descriptive markup `meta`, and highly visible layout headings.
- **Programmatic SVGs**: Visual elements utilize descriptive `role="img"` properties, making decorative structures fully recognizable.
- **Mobile Fluidity**: Built-in responsive viewport tags prevent scaling issues, serving modern fluid layouts from mobile to wide display setups.

---

## 🛠️ Installation & Verification

### Prerequisites
- Node.js v18+ or v20+

### Setup Environment
Configure your local environment by creating a `.env` file in your root folder:
```bash
GEMINI_API_KEY=your_actual_api_key_here
```

### Script Directory

```bash
# 1. Install dependencies
npm install

# 2. Start the integrated Express/Vite hybrid development server
npm run dev

# 3. Compiles the bundle and bundles server.ts into dist/server.cjs
npm run build

# 4. Executes unit and branch testing sequences
npm test
```

Developed as an active research application combining climate sustainability metrics with behavioral design mechanics.
