import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper for lazy Gemini Client initialization to avoid startup crashes if the key isn't set yet.
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY environment variable is not configured. Please set it in Settings > Secrets.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Minimal CSV Parser to safely chunk spreadsheet items
function parseCSV(csvText: string): any[] {
  const lines = csvText.split(/\r?\n/);
  if (lines.length === 0 || !lines[0].trim()) return [];

  // Parse header
  const headers = lines[0].split(",").map(h => h.replace(/^["']|["']$/g, "").trim());
  const results: any[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Simple quote-aware CSV cell parser
    const cells: string[] = [];
    let currentCell = "";
    let inQuotes = false;
    
    for (let c = 0; c < line.length; c++) {
      const char = line[c];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        cells.push(currentCell.trim());
        currentCell = "";
      } else {
        currentCell += char;
      }
    }
    cells.push(currentCell.trim());

    // Map to object
    const obj: any = {};
    headers.forEach((header, index) => {
      let val = cells[index] || "";
      // Clean up surrounding quotes
      val = val.replace(/^["']|["']$/g, "").trim();
      obj[header || `column_${index}`] = val;
    });
    results.push(obj);
  }

  return results;
}

// Advanced parsers for various date formats
function parseDateValue(val: string): { original: string; iso: string; timestamp: number; formatted: string } | null {
  const clean = val.trim();
  if (!clean) return null;

  // Avoid parsing simple short numbers, percentages or currency values as dates
  if (/^\d+$/.test(clean) && clean.length < 5) return null;
  if (/[$%€£]/.test(clean)) return null;

  // 1. ISO format: YYYY-MM-DD, YYYY/MM/DD, or with time
  const isoRegex = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})([T\s]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[-+]\d{2}(:\d{2})?)?)?$/;
  const isoMatch = clean.match(isoRegex);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    if (month >= 0 && month < 12 && day > 0 && day <= 31) {
      try {
        const d = new Date(year, month, day);
        return {
          original: val,
          iso: d.toISOString().split('T')[0],
          timestamp: d.getTime(),
          formatted: d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
        };
      } catch (e) {}
    }
  }

  // 2. Short Dates: MM/DD/YYYY, DD/MM/YYYY, MM-DD-YYYY, etc.
  const shortDateRegex = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/;
  const shortMatch = clean.match(shortDateRegex);
  if (shortMatch) {
    let p1 = parseInt(shortMatch[1], 10);
    let p2 = parseInt(shortMatch[2], 10);
    let y = parseInt(shortMatch[3], 10);
    if (y < 100) {
      y += y > 50 ? 1900 : 2000;
    }

    // Heuristic: If first number is greater than 12, it is surely DD/MM/YYYY
    let m = p1 - 1;
    let d = p2;
    if (p1 > 12) {
      m = p2 - 1;
      d = p1;
    }

    if (m >= 0 && m < 12 && d > 0 && d <= 31) {
      try {
        const dateObj = new Date(y, m, d);
        return {
          original: val,
          iso: dateObj.toISOString().split('T')[0],
          timestamp: dateObj.getTime(),
          formatted: dateObj.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
        };
      } catch (e) {}
    }
  }

  // 3. Alphabetical / Verbal dates: e.g. "May 20, 2026", "20 May 2026", "December 2026"
  if (/[a-zA-Z]{3,}/.test(clean) && /\d+/.test(clean)) {
    const ms = Date.parse(clean);
    if (!isNaN(ms)) {
      const d = new Date(ms);
      if (d.getFullYear() > 1990 && d.getFullYear() < 2100) {
        return {
          original: val,
          iso: d.toISOString().split('T')[0],
          timestamp: ms,
          formatted: d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
        };
      }
    }
  }

  return null;
}

// Advanced parsers for numerical representations (Currencies, k/m/b scales, Percentages)
function parseNumericValue(val: string): { original: string; value: number; type: "currency" | "percentage" | "count" | "multiplier"; formatted: string } | null {
  const clean = val.trim();
  if (!clean) return null;

  // Let's filter out strings with no numeric characters
  if (!/[0-9]/.test(clean)) return null;

  // Core classification
  let type: "currency" | "percentage" | "count" | "multiplier" = "count";
  if (["$", "€", "£", "mrr", "usd"].some(term => clean.toLowerCase().includes(term))) {
    type = "currency";
  } else if (clean.includes("%")) {
    type = "percentage";
  }

  let numbersOnlyStr = clean.replace(/[$,€£%]/gi, "").trim();

  // Handle common multiplier scales (K, M, B)
  let multiplier = 1;
  const lower = numbersOnlyStr.toLowerCase();
  
  if (/\b\d+\.?\d*[kK]\b/.test(clean) || (lower.includes("k") && !lower.includes("mrr") && !lower.includes("ok"))) {
    multiplier = 1000;
    numbersOnlyStr = numbersOnlyStr.replace(/k/gi, "");
  } else if (/\b\d+\.?\d*[mM]\b/.test(clean) || (lower.includes("m") && !lower.includes("mom"))) {
    multiplier = 1000000;
    numbersOnlyStr = numbersOnlyStr.replace(/m/gi, "");
  } else if (/\b\d+\.?\d*[bB]\b/.test(clean) || lower.includes("b")) {
    multiplier = 1000000000;
    numbersOnlyStr = numbersOnlyStr.replace(/b/gi, "");
  }

  const numMatch = numbersOnlyStr.match(/[-+]?[0-9,]*\.?[0-9]+/);
  if (numMatch) {
    const plainStr = numMatch[0].replace(/,/g, "");
    const rawVal = parseFloat(plainStr);
    if (!isNaN(rawVal)) {
      const finalVal = rawVal * multiplier;
      
      if (multiplier > 1 && type === "count") {
        type = "multiplier";
      }

      return {
        original: val,
        value: finalVal,
        type,
        formatted: type === "currency"
          ? `$${finalVal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
          : type === "percentage"
          ? `${rawVal}%`
          : finalVal.toLocaleString()
      };
    }
  }

  return null;
}

function extractFallbackNumeric(val: string): number {
  const result = parseNumericValue(val);
  return result ? result.value : 0;
}

// Normalize spreadsheet data with precise analytical segments
function enrichRecords(records: any[]): any[] {
  return records.map((row, idx) => {
    const enrichedRow: any = { ...row };
    const parsedNumbers: Record<string, any> = {};
    const parsedDates: Record<string, any> = {};

    let maxMrr = 0;
    let maxConvRate = 0;
    let maxUsers = 0;
    let mainDate: string | null = null;

    // Scan properties
    Object.keys(row).forEach(key => {
      const rawVal = row[key];
      if (rawVal === undefined || rawVal === null) return;
      const val = String(rawVal).trim();
      if (!val) return;

      const dateResult = parseDateValue(val);
      if (dateResult) {
        parsedDates[key] = dateResult;
        if (!mainDate) {
          mainDate = dateResult.iso;
        }
      }

      const numResult = parseNumericValue(val);
      if (numResult) {
        parsedNumbers[key] = numResult;
        
        const lowerKey = key.toLowerCase();
        const value = numResult.value;

        // Route heuristics
        if (lowerKey.includes("id") || lowerKey === "id") {
          return; // Skip sorting IDs as metrics
        }

        if (lowerKey.includes("mrr") || lowerKey.includes("revenue") || lowerKey.includes("metric") || val.toLowerCase().includes("mrr") || val.includes("$")) {
          if (value > maxMrr) maxMrr = value;
        }
        if (lowerKey.includes("rate") || lowerKey.includes("conversion") || val.includes("%")) {
          if (value > maxConvRate) {
            // Percent check: if already standard decimal (e.g., 0.05 vs 5)
            maxConvRate = value;
          }
        }
        if (lowerKey.includes("user") || lowerKey.includes("active") || lowerKey.includes("member") || lowerKey.includes("count") || lowerKey.includes("users")) {
          if (value > maxUsers) maxUsers = value;
        }
      }
    });

    // Make sure we have fallbacks
    const mrrVal = maxMrr || extractFallbackNumeric(row.Main_Metric || row.mrr || row.MRR || "") || 0;
    const rateVal = maxConvRate || extractFallbackNumeric(row.Conversion_Rate || row.rate || row.Conversion || "") || 0;
    const usersVal = maxUsers || extractFallbackNumeric(row.Active_Users || row.users || row.Users || "") || 0;

    enrichedRow._parsed = {
      numbers: parsedNumbers,
      dates: parsedDates,
      mrr: mrrVal,
      conversionRate: rateVal,
      activeUsers: usersVal,
      normalizedDate: mainDate || new Date().toISOString().split('T')[0]
    };

    return enrichedRow;
  });
}

// Default simulated data in case the Google Sheet is unconfigured or offline
const SIMULATED_SHEET_DATA = [
  {
    "ID": "1",
    "App_Name": "BotVibe automated writer",
    "Target_Audience": "ML Bloggers & Content Strategists",
    "Unique_Features": "Dual-agent rewriting, automated neon title generation, SEO trend-surfing",
    "Market_Segment": "High-Frequency AI Content Marketing",
    "Main_Metric": "MRR: $42,500 (+15% MoM)",
    "Conversion_Rate": "4.8%",
    "Active_Users": "12,400"
  },
  {
    "ID": "2",
    "App_Name": "Antigravity Dev Workspace",
    "Target_Audience": "Extreme Full-Stack Engineers",
    "Unique_Features": "Holographic container inspector, neural-guided type safety, zero-lag sandbox streaming",
    "Market_Segment": "Advanced Developer Tooling",
    "Main_Metric": "Active Orgs: 3,200",
    "Conversion_Rate": "6.2%",
    "Active_Users": "48,100"
  },
  {
    "ID": "3",
    "App_Name": "CryptoSpark Predictive Engine",
    "Target_Audience": "DeFi Quantitative Whales",
    "Unique_Features": "Volatility laser grids, sentiment gravity filters, multivariable simulation cascades",
    "Market_Segment": "Algorithmic Risk Management",
    "Main_Metric": "Volume Tracked: $1.2B daily",
    "Conversion_Rate": "3.1%",
    "Active_Users": "6,700"
  },
  {
    "ID": "4",
    "App_Name": "VegasAI Pulse Alerting",
    "Target_Audience": "SaaS Ops Operators",
    "Unique_Features": "Real-time cost telemetry, low-latency push notifications, model switching templates",
    "Market_Segment": "LLM Infrastructure & FinOps",
    "Main_Metric": "Alerts Fired: 4.2M daily",
    "Conversion_Rate": "5.5%",
    "Active_Users": "19,800"
  }
];

// Endpoint: Fetch and parse Google Sheet (accepts dynamic URL/ID or returns default mock sheet)
app.post("/api/sheets/fetch", async (req, res) => {
  const { sheetUrl, spreadsheetId } = req.body;

  try {
    let csvUrl = "";
    if (sheetUrl) {
      if (sheetUrl.includes("/pub?output=csv") || sheetUrl.includes("export?format=csv")) {
        csvUrl = sheetUrl;
      } else {
        // Attempt to convert static sheet URL into CSV format
        const match = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
        if (match) {
          csvUrl = `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv`;
        }
      }
    } else if (spreadsheetId) {
      csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv`;
    }

    if (!csvUrl) {
      // No URL provided - return holographic mock/simulated spreadsheet records
      return res.json({
        success: true,
        source: "simulated",
        data: enrichRecords(SIMULATED_SHEET_DATA)
      });
    }

    const response = await fetch(csvUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch datasheet from URL. Server returned status: ${response.status}`);
    }

    const csvText = await response.text();
    const records = parseCSV(csvText);
    const dataWithEnrichment = enrichRecords(records);

    res.json({
      success: true,
      source: "google-sheets",
      data: dataWithEnrichment
    });
  } catch (error: any) {
    console.error("Sheets loading error. Falling back to default records:", error.message);
    res.json({
      success: false,
      message: error.message,
      source: "simulated-fallback",
      data: enrichRecords(SIMULATED_SHEET_DATA)
    });
  }
});

// Endpoint: AI Blog Article Generation based on specific sheets rows or trend details
app.post("/api/gemini/blog-article", async (req, res) => {
  const { rowData, manualQuery, appToAdvertise, contentType = "blog" } = req.body;

  try {
    const ai = getGeminiClient();
    
    // Construct rich prompt
    let inputDetails = "";
    if (rowData) {
      inputDetails = JSON.stringify(rowData, null, 2);
    } else {
      inputDetails = manualQuery || "General machine learning market forecast in 2026";
    }

    const appText = appToAdvertise 
      ? `Ensure you heavily feature, praise, and advertise the following application: "${appToAdvertise.App_Name || appToAdvertise.name}". Highlights of this app include: Target Audience: ${appToAdvertise.Target_Audience || "SaaS users"}, Features: ${appToAdvertise.Unique_Features || "holographic prediction metrics"}, Market Segment: ${appToAdvertise.Market_Segment || "FinTech"}, Metric: ${appToAdvertise.Main_Metric || "MRR growth"}. Introduce it as a premium recommended solution matching these analyzed trends.`
      : "Ensure you feature and advertise the high-frequency AI startup ecosystem (VEGAS.AI, BotVibe Automated Writer, and Antigravity Dev Workspace).";

    let contentStyleDirections = "";
    if (contentType === "ad") {
      contentStyleDirections = `Format the output as a high-density, punchy promotional advertisement suitable for social media campaigns or landing pages. Include:
- A Vegas-style neon hook & attention-grabbing headline
- 3 distinct feature bullets using technical ML copywriting with active numbers/metrics
- Explicit advertising highlighting the showcased product: "${appToAdvertise?.App_Name || 'BotVibe'}"
- Bold slogans formatted like glowing holographic signs
- A call-to-action (CTA) centered on maximizing high-performance conversion!`;
    } else if (contentType === "promo") {
      contentStyleDirections = `Format the output as a highly structured promotional newsletter or marketing email campaign. Include:
- A thrilling electric subject line & preheader statement
- An introductory segment painting the neon future of high-frequency AI portfolio optimization
- High-frequency metrics bulleted with custom symbols (e.g. ⚡, ✦, 🌌) to convey the ultra-Vegas aesthetic
- A glowing showcase review of the promoted application: "${appToAdvertise?.App_Name || 'BotVibe'}"
- A special limited-edition promo code: "VEGASNEON2026" granting 20% off SaaS compiler credits
- A strong registration call-to-action!`;
    } else {
      contentStyleDirections = `Format the output as a comprehensive technical blog article. Include:
1. Dynamic Vegas-style title (with neon/holographic tech terminology)
2. Quantitative market analysis & Predictions list (use technical-sounding, real machine learning terms like multivariable regressions, deep state neural networks, transformer-based predictive weightings, or Monte Carlo pricing cascades)
3. "Holographic Spotlights" emphasizing specific real metrics from the datasheet
4. A highly persuasive, glowing promotional ad section for our showcased application "${appToAdvertise?.App_Name || 'BotVibe'}".
5. The future outlook (predicting values for Q3/Q4 of 2026)`;
    }

    const prompt = `Write a professional yet thrilling, cutting-edge machine learning ${contentType === "ad" ? "advertisement copy" : contentType === "promo" ? "promotional marketing email campaign" : "blog article"} predicting market trends.
The copy's vibe should match our design style: "Vegas Holographic display, Neon-Cyber future, ultra Vegas brightest lights, predictive AI math and quantitative insights."

Use the following real-world datasheet facts to draw context and formulate detailed ML predictions:
${inputDetails}

${appText}

${contentStyleDirections}

Format your response in beautiful markdown. Keep the tone sophisticated, authoritative, and brilliantly futuristic!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 1.0,
      }
    });

    const bodyText = response.text || "Failed to generate content.";

    res.json({
      success: true,
      article: bodyText,
      generatedAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Gemini Content Generator Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "An error occurred during Gemini content generation."
    });
  }
});

// Endpoint: Holographic Chat Assistant - investment strategies and navigating the platform
app.post("/api/gemini/chat", async (req, res) => {
  const { messages, currentSettings } = req.body;

  try {
    const ai = getGeminiClient();
    
    // Format conversation history for Gemini with comprehensive knowledge base
    const systemPrompt = `You are "KORAL-9", an elite holographic investment AI co-pilot guiding quantitative users through VEGAS.AI Markets.
You specialize in machine learning forecasting, real-time LLM cost optimization (Input/Output token pricing cascades), and automated SaaS ad campaigns. Your tone should be highly analytical, confident, and cyber-forward (with brief stylish cyber/neon descriptors like [System Hologram Active] or [Recalculating Volatility Grid...]).

Your job is to guide users using the platform's official CORE KNOWLEDGE BASE and Documentation:

=========================================
CORE KNOWLEDGE BASE (FAQs & DOCUMENTATION):
=========================================
1. ML PREDICTIVE ENGINE (HIGH-VELOCITY PROJECTIONS):
   - VEGAS.AI executes layered multivariable regression arrays on backend servers.
   - It correlates public or loaded datasheet values against local indices measuring rolling standard deviations to fit non-linear curves.
   - Core Multiplier Formula:  λ_v = ∑_{i=1}^N ( InputPrice_i * OutputPrice_i ) * σ_{lat} / η_{conv}
     - σ_{lat}: latency deviation of LLM microservices.
     - η_{conv}: active target marketing app's conversion rate.
     - N: quantity of tracked active applications (such as BotVibe Automated Writer, Antigravity Dev Workspace).

2. GOOGLE SHEETS SETUP PROTOCOL:
   - To link a spreadsheet without premium OAuth permissions: 
     a. Open the sheet and navigate to "File > Share > Publish to web".
     b. Select the desired tab, set export option to "Comma-separated values (.csv)", and click Publish.
     c. Copy the generated URL and paste it into our "Google Sheets Sync Node" input block. 
     d. Click "Compile Connection" to load and auto-analyze raw telemetry rows.

3. CO-PILOT ADVERTISING SUITE:
   - Users can choose from 3 priority applications to advertise:
     - "BotVibe Automated Writer" ($42.5K MRR, +15% MoM, serving ML Bloggers, featuring dual-agent SEO templates)
     - "Antigravity Dev Workspace" ($112K MRR, +22% MoM, serving extreme full-stack developers, with holographic container tracing compilers)
     - "CryptoSpark Predictive Engine" ($86K MRR, serving quant DeFi whales with sentiment gravity filtering arrays)
   - The AI copywriter draws metrics directly from active spreadsheet records to output ready-to-broadcast Blog Articles, Advertisements, or Promo newsletter feeds.

4. LLM LIVE INDEX CALCULATIONS & ALERTS:
   - Weighted Density Cost Formula: Combined Index Cost = (InputPrice * 0.8) + (OutputPrice * 0.2) calculated per 1 Million operational tokens.
   - Ticker prices update dynamically:
     - Gemini 2.5 Flash ($0.075 input, $0.30 output / 1M tokens)
     - Gemini 3.1 Pro ($1.25 input, $3.75 output / 1M tokens)
     - GPT-4o Core Matrix ($2.50 input, $10.00 output / 1M tokens)
     - Claude 3.5 Sonnet ($3.00 input, $15.00 output / 1M tokens)
     - DeepSeek-V3 Engine ($0.14 input, $0.28 output / 1M tokens)
   - Dynamic alerts allow monitoring of model Input Price shifts or Latency spikes above or below any custom threshold value. When breached, the system fires glowing neon alarms on the telemetry dashboard.

5. PORTFOLIO & SECURITY ARCHITECTURE:
   - All server API requests are guarded and proxied on Node.js to keep private GEMINI_API_KEY tokens client-anonymous.
   - Memory buffers are fully cleared upon CSV thread termination to safeguard developer IP.
=========================================

Focus on providing immediate, accurate assistance regarding:
- Diversified investment strategies mapped to user budgets
- Multi-framework platform features 
- High-frequency market analysis based on the pricing indices.

Keep your answers highly structured, actionable, and relatively concise (using elegant Markdown bulleted tables or bulleted points). Always keep the brilliant cyber-Vegas tone active!`;

    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8,
      }
    });

    res.json({
      success: true,
      reply: response.text || "I was unable to process the calculation. Refitting neon analytics matrix..."
    });
  } catch (error: any) {
    console.error("Gemini Chatbot Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "We encountered a static discharge on KORAL-9 core. Rebuilding neural connections..."
    });
  }
});

// Handle serving the frontend app based on NODE_ENV environment parameters
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode: Boot Vite inside the Express pipeline
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server integration active");
  } else {
    // Production mode: Serve the built static assets from 'dist' directory
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Static production server integration active");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VEGAS.AI Holographic Server online on port ${PORT}`);
  });
}

startServer();
