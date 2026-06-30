# STREET WOLF: SYSTEM MANUAL

> **Status:** Deprecated reference-only document  
> **Preserved From:** Pre-canonical-doc recovery state  
> **Do Not Treat As Source Of Truth:** Use `state/MISSION.md`, `state/MAP.md`, and `docs/SPEC.md` instead

This document is preserved because it still contains useful notes about implementation intent and system behavior. It also contains stale or overclaimed statements, especially around Firebase, Google login, and Vault cache behavior.

---

## Original Legacy Content

> **Version:** 3.6.0  
> **Last Updated:** Current Session  
> **Role:** Source of Truth for System Logic & Behavior

This document details the internal workings of the Street Wolf application in plain English. It covers what the code does, how it decides things, and what its limits are.

---

## 📚 TABLE OF CONTENTS

1.  [Introduction](#1-introduction)
2.  [System Core (Infrastructure)](#2-system-core-infrastructure)
3.  [Authentication Layer](#3-authentication-layer)
4.  [The Market Brain (Data Logic)](#4-the-market-brain-data-logic)
    *   Providers
    *   Tagging Engine v2 (3-Layer Logic)
    *   Scoring System
5.  [Control Center (Settings)](#5-control-center-settings)
6.  [The Search Engine (Flow)](#6-the-search-engine-flow)
7.  [Configuration & Limits](#7-configuration--limits)
8.  [Errors, Bugs & Recovery](#8-errors-bugs--recovery)

---

## 1. INTRODUCTION

Street Wolf is a financial dashboard that filters "market noise" to show high-impact news. It prioritizes reliable sources (Tier 1) and uses AI to summarize *why* news matters, rather than just showing headlines.

---

## 2. SYSTEM CORE (INFRASTRUCTURE)

These services run immediately when the app starts.

### Logger Service (`services/logger.ts`)
**Purpose:** The central logging system ("The Backyard").
**Function:** Prints messages to the browser console with color-coded tags (`AUTH`, `MARKET`, `GEMINI`).
**Goal:** Allows developers to see what is happening in the background without cluttering the main screen.

### Config Service (`services/configService.ts`)
**Purpose:** Loads API keys.
**Function:**
1.  Checks system environment variables (`process.env`).
2.  If missing, tries to load a local `API.env` file.
3.  Warns if critical keys (like Gemini) are missing.

### Firebase Service (`services/firebase.ts`)
**Purpose:** Handles Database and User Login.
**Current State:** **MOCKED.** Real connection code is currently disabled to prevent build errors until the user sets up their Firebase project. It currently returns a "success" signal immediately so the app can run in "Guest Mode".

---

## 3. AUTHENTICATION LAYER

**File:** `hooks/useAuth.ts`

**Purpose:** Manages user login state.

*   **Login Google:** Attempts to open a Google Sign-In popup. (Currently disabled in Mock mode).
*   **Login Guest:** Sets a flag in the browser (`localStorage`) and logs the user in as "Ghost Operative". This allows testing the app without an account.
*   **Logout:** Clears the user session and the browser flag.

---

## 4. THE MARKET BRAIN (DATA LOGIC)

This is the most important part of the system. It fetches and filters data.

### Market Service (`services/marketService.ts`)

**Purpose:** Gets stock prices and news.

**Providers (Sources):**
1.  **Finnhub:** Priority #1. Good for general market news and prices.
2.  **FMP (Financial Modeling Prep):** Priority #2. Used if Finnhub fails, or for specific Macro data.

**The "Trash Compactor" (Noise Filter):**
The system uses a strict Regex filter to remove spam.
*   **REMOVED:** "Class Action", "Lawsuit", "Motley Fool", "Zacks Rank", "Opinion", "Stock Alert".
*   **KEPT:** "Earnings", "Merger", "Fed", "CPI", "Revenue".

**Tagging Engine v2 (3-Layer Logic):**
To ensure ticker badges are accurate, the system uses a 3-layer approach:
1.  **Symbology (Layer 1):** Scans for unambiguous "Safe Symbols" (e.g., `NVDA`, `BTC`) as standalone words.
2.  **Entity Mapping (Layer 2):** Maps full company names to tickers (e.g., "Super Micro" -> `SMCI`, "Home Depot" -> `HD`).
3.  **Concept Mapping (Layer 3):** Maps abstract concepts to Sector ETFs (e.g., "Oil" -> `USO`, "AI" -> `SMH`).

**Scoring Logic (Criteria):**
Every news item gets a score (0-100).
*   **+40 Points:** Mergers, FDA Approvals.
*   **+35 Points:** Earnings, Guidance.
*   **+25 Points:** Tier 1 Sources (Reuters, Bloomberg, CNBC).
*   **-50 Points:** Opinions or "Why I like..." articles.

**Deduplication Logic:**
The system prevents duplicate news.
*   It compares headlines using "Jaccard Similarity" (word overlap).
*   If two headlines are >40% similar and published within 6 hours, the lower-scoring one is deleted.

### Gemini Service (`services/geminiService.ts`)

**Purpose:** The AI Analyst (Google Gemini Flash 2.5).

**Function 1: Expansion**
*   If you search for "EV Stocks", Gemini translates this to: `TSLA, RIVN, LCID, NIO`.
*   If you search for "Ford", Gemini asks: "Do you mean Ford Motor Co. or Tom Ford?" (Ambiguity Check).

**Function 2: Analysis**
*   Takes the top 25 raw news items.
*   Selects the best 6-8 items.
*   Rewrites the headline to be punchy.
*   Generates "What" (Fact), "Why" (Implication), and "Watch" (Actionable level).

---

## 5. CONTROL CENTER (SETTINGS)

**Access:** Click the Gear Icon in the header.

**Function:** Allows real-time tuning of the algorithm without code changes.
1.  **Data Strategy:** Switch between `API` (Fast), `ORACLE` (AI Web Search), or `HYBRID`.
2.  **Scoring Weights:** Adjust how much "Mergers" or "Macro" events count towards the score.
3.  **Thresholds:** Set the minimum score (0-100) for a news item to appear on the Dashboard.
4.  **Fetch Limits:** Control batch size (10-100 items) to balance speed vs depth.

**Important:** Clicking "Reboot System" in settings will **Flush the Cache**, ensuring your new settings apply immediately.

---

## 6. THE SEARCH ENGINE (FLOW)

When a user clicks "EXECUTE":

1.  **Cache Check:** Checks Firebase (Vault) for a recent report (less than 24h old). If found, load it instantly.
2.  **Intent Check:** Is this a Stock, Crypto, or General search?
    *   **The "Fast Lane":** If the input is **3-5 characters** (e.g., "NVDA", "AAPL"), it is assumed to be a specific ticker.
    *   **The "Slow Lane":** If the input is **1-2 characters** (e.g., "N", "F", "AI") or natural language, it is flagged as "General" to prevent false positives.
3.  **Expansion / Ambiguity Check:** If intent is "General", the AI checks for ambiguity.
    *   Example: "N" -> AI asks "Did you mean NetSuite, Realty Income (O), or a typo?"
    *   Example: "Apple" -> AI asks "Apple Inc (Stock) or Apple (Concept)?"
4.  **Data Fetch:** Call `MarketService` to get prices and raw news.
5.  **AI Synthesis:** Send raw data to Gemini to summarize and score.
6.  **Display:** Show the final report to the user.

---

## 7. CONFIGURATION & LIMITS

**API Limits:**
*   **Finnhub:** 60 calls per minute (Free Tier).
*   **Gemini:** Risk of "429 Too Many Requests" if spammed. The app waits 2 seconds between retries.

**Hardcoded Limits:**
*   **News Items:** Max 30 raw items fetched per call (Configurable in Settings).
*   **AI Context:** Max 25 items sent to AI (to save tokens).
*   **Cache Duration:** 30 Days.
*   **Timeouts:** API calls abort after 8 seconds if no response.

---

## 8. ERRORS, BUGS & RECOVERY

This section explains how the system handles failure.

**1. API Failure (The "Offline Mode")**
*   **Scenario:** Finnhub and FMP both fail or time out.
*   **Recovery:** The app loads `FALLBACK_NEWS` (static JSON data).
*   **Indicator:** A red banner appears: "LIVE FEED DISRUPTED. DISPLAYING CACHED INTELLIGENCE."
*   **Logs:** `logger.warn('MARKET', 'Fetch Failed. Using Fallback.')`

**2. AI Hallucination / Failure**
*   **Scenario:** Gemini returns broken JSON or gibberish.
*   **Recovery:** The `JSON_CLEANER` function attempts to fix syntax errors. If that fails, the app catches the error and displays the raw news items without the AI summary ("Bro's Bottom Line" will say "AI Link Disrupted").

**3. Ambiguous Search**
*   **Scenario:** User types "Apple".
*   **Handling:** The AI flags this as `isAmbiguous: true`.
*   **UX:** The search stops. A modal appears asking the user to choose "Apple Inc (Stock)" or "Apple (Concept)".

**4. Empty Data**
*   **Scenario:** A search returns 0 news items.
*   **UX:** The dashboard displays a "NO SIGNIFICANT SIGNALS" empty state card instead of breaking.
