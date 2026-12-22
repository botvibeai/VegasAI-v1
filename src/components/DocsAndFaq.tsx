import React, { useState } from "react";
import { BookOpen, AlertTriangle, ShieldCheck, Cpu, Code, HelpCircle, ChevronRight, ChevronDown, MessageSquareCode } from "lucide-react";
import { playSynthClick } from "./AudioEngine";

interface FAQItem {
  question: string;
  answer: string;
  tag: string;
  category: "Investment Strategies" | "Platform Features" | "Market Analysis";
}

const FAQ_DATABASE: FAQItem[] = [
  {
    category: "Market Analysis",
    tag: "ML Predictive core",
    question: "How does VEGAS.AI perform its high-velocity market projections?",
    answer: "VEGAS.AI runs layered multivariable regression arrays on our server pipelines. Our ML systems correlate structural data arrays drawn from live source telemetry (such as CSV files published on Google Sheets) against local indices. By measuring rolling standard deviations and fitting non-linear curves, the predictive engine generates Q3/Q4 forecasts directly rendered in our real-time charts."
  },
  {
    category: "Platform Features",
    tag: "Google Sheets Sync",
    question: "How do I format my Google Sheet to safely sync with the market predictive engine?",
    answer: "To sync your data, open your Google Sheet, select File > Share > Publish to web. Choose the desired sheet/tab and set the export format to Comma-Separated Values (.csv). Copy that URL and paste it into the Load Tab on this dashboard. Our custom server parses the quotes, header columns, and rows dynamically—mapping App Metrics or trend triggers on the fly!"
  },
  {
    category: "Market Analysis",
    tag: "LLM Index pricing",
    question: "Where does the Live LLM pricing index track prices, and what constitutes an alert?",
    answer: "The price indexes track raw input and output token rates (per 1 Million tokens). Prices fluctuate depending on provider model refreshes and computational density margins. When you configure active alerts with specific constraints (e.g. input price falls below $0.10), our real-time loop checks for standard shifts and sounds a synchronized cyber siren alarm on your telemetry dashboard."
  },
  {
    category: "Platform Features",
    tag: "AI Copywriter ad tech",
    question: "Can Gemini automatically write promotional ads for our portfolio applications?",
    answer: "Absolutely! The 'ML Article writer & App Ad' pipeline feeds details from loaded sheets directly into a custom-engineered prompt sent server-side to the Gemini 3.5 Flash model. Gemini blends quantitative analysis of the spreadsheet trends with premium copywriting (Blog, Ad campaigns, or Email blasts) tailored to your target audience."
  },
  {
    category: "Platform Features",
    tag: "Scalability and security",
    question: "How is the platform structured to handle large workloads securely?",
    answer: "All heavy LLM queries are proxied securely on the Node.js backend to prevent Client API Key exposing. Our data pipeline parses sheet files in-memory on lightweight buffers. The client reads only standard JSON payloads, isolating internal database schemas or Google Workspace configurations from the client-side bundle."
  },
  {
    category: "Investment Strategies",
    tag: "Investment Strategies",
    question: "Are the generated investment strategies personalized for specific budgets?",
    answer: "Yes, our interactive portfolio analysis lets you supply specific risk tolerances and allocation targets. KORAL-9 then maps these numbers against active high-MoM growth products in our database (like BotVibe or Antigravity Workspace) to suggest custom visual allocations and weightings."
  },
  {
    category: "Investment Strategies",
    tag: "Real-time alerts",
    question: "Do alerts require browser focus, and can they support custom metrics?",
    answer: "Alerts check metrics on every clock loop. If the threshold is broken, the UI immediately shifts to alert emergency state, triggers glowing neon flashing animations, and sounds synthesizers. You can configure custom Alert Triggers for any LLM model or MRR threshold in the telemetry dashboard!"
  },
  {
    category: "Platform Features",
    tag: "Workspace OAuth permissions",
    question: "Do I absolute need full OAuth authorization to fetch spreadsheets?",
    answer: "No! VEGAS.AI prioritizes developer speed. By utilizing our advanced relative HTTP public sheet parser, you can fetch sheets instantly using public CSV publishing URLs. This eliminates the sluggish OAuth confirmation cycles for standard portfolio dashboards while safeguarding private credentials."
  },
  {
    category: "Investment Strategies",
    tag: "Portfolio Rebalancing",
    question: "How does the portfolio allocate weights under volatile market anomalies?",
    answer: "Our rebalancing algorithm employs a dynamic risk-parity approach. If LLM compute prices experience high-frequency spikes (e.g., GPT-4o token rates rising more than 15%), KORAL-9 automatically calculates a shift in portfolio weightings, recommending reallocating capital away from heavy LLM-dependent operations to lower-latency, cost-effective models like DeepSeek-V3 or Gemini Flash."
  },
  {
    category: "Market Analysis",
    tag: "Token Cost Optimization",
    question: "What is the token cost Weighted Density Index and how does it optimize budgets?",
    answer: "The Weighted Density Index models typical SaaS load patterns where 80% of operations run on inputs (prompts) and 20% run on outputs (generation answers). By calculating the Combined Cost as: (InputCost * 0.8) + (OutputCost * 0.2), we provide a single, logical metric representing real structural computational expenses, allowing developers to switch models dynamically before blowing their margins."
  },
  {
    category: "Platform Features",
    tag: "Scheduler & Publisher",
    question: "How does the content scheduling suite organize and broadcast posts?",
    answer: "The scheduling suite enables developers to write custom SEO articles or social ads using sheet facts, then set a targeted publication time and channel (Twitter/X, LinkedIn, Blog, Newsletter). The platform's synchronous ticker engine automatically watches schedules, transitioning statuses from 'SCHEDULED' to 'PUBLISHED' with micro-sound cues as timestamps expire."
  },
  {
    category: "Investment Strategies",
    tag: "High-Frequency Signals",
    question: "What makes Las Vegas 'High-Frequency' indicators different from standard dashboards?",
    answer: "Standard dashboards wait for manual manual refreshes. VEGAS.AI incorporates high-frequency ticker polling that simulates volatile spot market prices on high-performance vector scales. This offers early warning signals for quantitative developers before real model bills arrive, enabling proactive rate limiting or model switching."
  }
];

interface DocsAndFaqProps {
  onAskChatbot?: (query: string) => void;
}

export default function DocsAndFaq({ onAskChatbot }: DocsAndFaqProps) {
  const [activeTab, setActiveTab] = useState<"docs" | "faq">("docs");
  const [activeDocSec, setActiveDocSec] = useState<string>("intro");
  const [faqSearch, setFaqSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedFaq, setExpandedFaq] = useState<Record<number, boolean>>({});

  const toggleFaq = (index: number) => {
    playSynthClick();
    setExpandedFaq(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const filteredFaqs = FAQ_DATABASE.filter(f => {
    const matchesSearch = f.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
                          f.answer.toLowerCase().includes(faqSearch.toLowerCase()) ||
                          f.tag.toLowerCase().includes(faqSearch.toLowerCase());
    const matchesCategory = selectedCategory === "All" || f.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="vegas_docs_section" className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex border-b border-[#00f3ff]/20">
        <button
          onClick={() => { playSynthClick(); setActiveTab("docs"); }}
          className={`px-6 py-3 font-mono text-sm tracking-widest uppercase transition-all duration-300 ${
            activeTab === "docs" 
              ? "text-[#00f3ff] border-b-2 border-[#00f3ff] bg-gradient-to-t from-[#00f3ff]/5 to-transparent text-shadow-neon" 
              : "text-gray-400 hover:text-white"
          }`}
        >
          📖 Holographic Documentation
        </button>
        <button
          onClick={() => { playSynthClick(); setActiveTab("faq"); }}
          className={`px-6 py-3 font-mono text-sm tracking-widest uppercase transition-all duration-300 ${
            activeTab === "faq" 
              ? "text-[#ff00ff] border-b-2 border-[#ff00ff] bg-gradient-to-t from-[#ff00ff]/5 to-transparent text-shadow-pink" 
              : "text-gray-400 hover:text-white"
          }`}
        >
          ❓ Intelligence Accordion FAQ
        </button>
      </div>

      {activeTab === "docs" ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Docs Sidebar Menu */}
          <div className="lg:col-span-1 space-y-2">
            {[
              { id: "intro", label: "Overview & Core Engine", icon: Cpu, color: "text-[#00f3ff]" },
              { id: "ml", label: "Predictive Models", icon: BookOpen, color: "text-[#ff00ff]" },
              { id: "sheets", label: "Google Sheets Setup", icon: Code, color: "text-[#00ff00]" },
              { id: "pricing", label: "LLM Live Token Index", icon: AlertTriangle, color: "text-amber-400" },
              { id: "sec", label: "Security Architectures", icon: ShieldCheck, color: "text-purple-400" }
            ].map(sec => (
              <button
                key={sec.id}
                onClick={() => { playSynthClick(); setActiveDocSec(sec.id); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded font-mono text-xs text-left uppercase transition-all duration-300 ${
                  activeDocSec === sec.id 
                    ? "bg-[#080812] border border-[#00f3ff]/30 text-white shadow-[0_0_10px_rgba(0,243,255,0.15)]" 
                    : "border border-transparent text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <sec.icon className={`w-4 h-4 ${sec.color}`} />
                <span>{sec.label}</span>
              </button>
            ))}

            {onAskChatbot && (
              <div className="pt-4 border-t border-white/5 space-y-2">
                <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">// Unresolved telemetry query?</p>
                <button
                  onClick={() => onAskChatbot("Describe the core formulas behind the Vegas AI predictive engine")}
                  className="w-full flex items-center justify-center gap-2 py-2 border border-dashed border-[#ff00ff]/30 hover:border-[#ff00ff] bg-black/40 text-gray-300 hover:text-[#ff00ff] font-mono text-[10px] uppercase rounded transition duration-150"
                >
                  <MessageSquareCode className="w-3.5 h-3.5 text-[#ff00ff]" />
                  <span>Consult KORAL-9 Copilot</span>
                </button>
              </div>
            )}
          </div>

          {/* Docs Content Frame */}
          <div className="lg:col-span-3 bg-[#080812] border border-[#00f3ff]/20 rounded-xl p-6 relative overflow-hidden">
            {/* Ambient holographic overlay */}
            <div className="absolute inset-0 bg-gradient-radial from-[#00f3ff]/5 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-0 right-0 p-3 font-mono text-[9px] text-[#00f3ff]/30 tracking-widest uppercase">
              CLASS-4 INTEL DOCS
            </div>

            {activeDocSec === "intro" && (
              <div className="space-y-4">
                <h3 className="font-mono text-lg text-white font-semibold tracking-wide border-b border-[#00f3ff]/20 pb-2 uppercase text-shadow-neon">
                  Overview & Neural-Vegas Core Structure
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  VEGAS.AI Markets is an ultra-modern hybrid predictive portal designed to translate raw data arrays into actionable market articles and high-conversion investment actions. It combines high-impact visual design inspired by neon Vegas computing cores with Gemini AI integration to form an all-in-one advertising, alerting, and forecasting workspace.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="bg-black/60 border border-[#00f3ff]/10 rounded p-4">
                    <h4 className="font-mono text-[#00f3ff] text-xs font-semibold uppercase mb-2">Live Token Metric Flow</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Tracks pricing variables across five standard AI model families, generating instant alarms if token parameters shift significantly.
                    </p>
                    {onAskChatbot && (
                      <button
                        onClick={() => onAskChatbot("Explain how to setup active alarms for Claude or GPT prices")}
                        className="text-[9px] font-mono text-[#00f3ff] hover:underline mt-2 flex items-center gap-1 uppercase"
                      >
                        Ask Copilot about alerts &rarr;
                      </button>
                    )}
                  </div>
                  <div className="bg-black/60 border border-[#ff00ff]/10 rounded p-4">
                    <h4 className="font-mono text-[#ff00ff] text-xs font-semibold uppercase mb-2">Google Sheet Auto-Ingest</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Directly parses published `.csv` database feeds in-memory, compiling trends, keywords, and metric indicators cleanly.
                    </p>
                    {onAskChatbot && (
                      <button
                        onClick={() => onAskChatbot("Tell me how to publish google sheets to web in csv format")}
                        className="text-[9px] font-mono text-[#ff00ff] hover:underline mt-2 flex items-center gap-1 uppercase"
                      >
                        Ask Copilot about Spreadsheet sync &rarr;
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeDocSec === "ml" && (
              <div className="space-y-4">
                <h3 className="font-mono text-lg text-white font-semibold tracking-wide border-b border-[#ff00ff]/20 pb-2 uppercase text-shadow-pink">
                  Proprietary Machine Learning Models
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Our core calculation pipeline leverages a series of non-linear regressions to forecast portfolio momentum and pricing metrics.
                </p>
                <div className="bg-[#020509] border border-[#ff00ff]/30 rounded p-4 font-mono text-[11px] text-gray-300 leading-relaxed">
                  <p className="text-[#ff00ff] font-bold mb-1">// CO-VARIANCE CASCADE FORMULA (RECURSIVE SEED)</p>
                  <p>Let <span className="text-[#00f3ff]">M_t</span> be the portfolio momentum vector. We define the neon multiplier <span className="text-[#00ff00]">λ_v</span> as:</p>
                  <code className="block bg-black/60 p-2 my-2 rounded text-emerald-400">
                    {"λ_v = ∑_{i=1}^N ( InputPrice_i * OutputPrice_i ) * σ_{lat} / η_{conv}"}
                  </code>
                  <p>Where:</p>
                  <ul className="list-disc list-inside space-y-1 mt-1 text-gray-400">
                    <li><span className="text-[#00f3ff]">{"σ_{lat}"}</span>: standard deviation of AI model API latency.</li>
                    <li><span className="text-[#ff00ff]">{"η_{conv}"}</span>: the rolling target product's conversion rate (e.g. BotVibe).</li>
                    <li><span className="text-[#00f3ff]">N</span>: quantity of tracked active applications in portfolio dashboard.</li>
                  </ul>
                  {onAskChatbot && (
                    <button
                      onClick={() => onAskChatbot("How does BotVibe's conversion rate affect my portfolio weighting?")}
                      className="text-[9px] font-mono text-[#ff00ff] hover:underline mt-3 flex items-center gap-1 uppercase font-bold"
                    >
                      Analyze Investment Weights via Copilot &rarr;
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeDocSec === "sheets" && (
              <div className="space-y-4">
                <h3 className="font-mono text-lg text-white font-semibold tracking-wide border-b border-[#00ff00]/20 pb-2 uppercase text-shadow-green">
                  Google Sheets Integration Protocols
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Avoid OAuth overhead completely by parsing Google Sheets published in Comma-Separated Values format. Follow this simple 3-step setup:
                </p>
                <div className="space-y-3 mt-4 font-mono text-xs">
                  <div className="flex items-start gap-3 bg-[#080812] p-3 border border-white/5 rounded">
                    <span className="text-[#00ff00] font-bold">01.</span>
                    <p className="text-gray-400 font-sans">In your Google Sheet, click <strong className="text-white">File &gt; Share &gt; Publish to Web</strong>.</p>
                  </div>
                  <div className="flex items-start gap-3 bg-[#080812] p-3 border border-white/5 rounded">
                    <span className="text-[#00ff00] font-bold">02.</span>
                    <p className="text-gray-400 font-sans">Under Link options, choose the target sheet tab and change Web Page to <strong className="text-white">Comma-separated values (.csv)</strong>.</p>
                  </div>
                  <div className="flex items-start gap-3 bg-[#080812] p-3 border border-white/5 rounded">
                    <span className="text-[#00ff00] font-bold">03.</span>
                    <p className="text-gray-400 font-sans">Copy the URL, navigate to our <strong className="text-white">Sheets Sync Tab</strong>, paste it, and trigger the analysis.</p>
                  </div>
                </div>
              </div>
            )}

            {activeDocSec === "pricing" && (
              <div className="space-y-4">
                <h3 className="font-mono text-lg text-white font-semibold tracking-wide border-b border-amber-400/20 pb-2 uppercase text-shadow-neon">
                  LLM Live Token Index Calculations
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Token pricing is calculated against real developer expense standards. We compute the exact combined price for conducting 1 Million complex operations (assuming a standard weight of 80% inputs and 20% outputs):
                </p>
                <div className="bg-[#080812] border border-amber-400/20 rounded p-4 font-mono text-xs">
                  <h4 className="text-amber-400 font-semibold mb-2 uppercase">// WEIGHTED DENSITY INDEX</h4>
                  <p>Combined Index Cost = (InputCost * 0.8) + (OutputCost * 0.2)</p>
                  <p className="text-gray-500 mt-2">Example: Gemini 3.1 Pro:</p>
                  <p className="text-emerald-400 font-bold">($1.25 * 0.8) + ($3.75 * 0.2) = $1.75 combined index weighting.</p>
                </div>
              </div>
            )}

            {activeDocSec === "sec" && (
              <div className="space-y-4">
                <h3 className="font-mono text-lg text-white font-semibold tracking-wide border-b border-purple-500/20 pb-2 uppercase text-shadow-pink">
                  Secured Startup Architecture
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  VEGAS.AI is highly hardened against standard web injection methods:
                </p>
                <ul className="space-y-2 font-mono text-xs text-gray-400">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-ping" />
                    <span>No Client-Side Keys: All credentials remain fully hidden behind the secure production container server.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                    <span>Clean In-Memory Mapping: Excel/CSV parsing buffers are garbage-collected immediately following route closure.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                    <span>Strict Input Sanitization: Custom-built quotation filters neutralize possible spreadsheet formulas injection vectors (CSV Injection checks).</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 bg-[#080812] border border-pink-500/25 rounded-md p-4">
            <HelpCircle className="w-6 h-6 text-[#ff00ff] shrink-0" />
            <div className="flex-1">
              <h4 className="font-mono text-[#ff00ff] text-xs font-bold uppercase">Intelligence Filter Console</h4>
              <p className="text-xs text-gray-400">Search the database of custom interactive platform answers instantly.</p>
            </div>
            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5 py-1">
              {["All", "Investment Strategies", "Platform Features", "Market Analysis"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => { playSynthClick(); setSelectedCategory(cat); }}
                  className={`px-3 py-1 text-[10px] font-mono uppercase rounded transition ${
                    selectedCategory === cat
                      ? "bg-[#ff00ff] text-black font-bold shadow-[0_0_8px_rgba(255,0,255,0.4)]"
                      : "bg-white/5 border border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Filter FAQs..."
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              className="bg-black border border-[#ff00ff]/30 rounded px-3 py-1.5 font-mono text-xs text-white focus:outline-none focus:border-[#ff00ff] focus:ring-1 focus:ring-[#ff00ff]"
            />
          </div>

          <div className="space-y-3">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, idx) => (
                <div 
                  key={idx}
                  className="bg-[#05050a] border border-[#ff00ff]/15 rounded overflow-hidden transition-all duration-300 hover:border-[#ff00ff]/45"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-mono text-xs uppercase text-white hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-[#ff00ff]/10 text-[#ff00ff] text-[9px] border border-[#ff00ff]/20 font-mono tracking-widest font-bold">
                        {faq.tag}
                      </span>
                      <span className="font-semibold tracking-wide text-gray-200">{faq.question}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] text-gray-500 font-mono hidden md:inline">{faq.category}</span>
                      {expandedFaq[idx] ? (
                        <ChevronDown className="w-4 h-4 text-[#ff00ff]" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#ff00ff]" />
                      )}
                    </div>
                  </button>

                  {expandedFaq[idx] && (
                    <div className="px-5 pb-5 pt-2 text-sm text-gray-300 leading-relaxed border-t border-[#ff00ff]/10 bg-black/40 space-y-3">
                      <p className="font-sans text-xs sm:text-sm leading-relaxed">{faq.answer}</p>
                      
                      {onAskChatbot && (
                        <div className="pt-2 border-t border-white/5 flex justify-end">
                          <button
                            onClick={() => onAskChatbot(`I read the FAQ on "${faq.question}". Can you explain this deeper and apply it as a quantitative strategy model?`)}
                            className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-[#ff00ff]/20 to-purple-800/20 border border-[#ff00ff]/40 rounded hover:border-[#ff00ff] text-[10px] font-mono uppercase text-gray-300 hover:text-white transition duration-150"
                          >
                            <MessageSquareCode className="w-3.5 h-3.5 text-[#ff00ff] animate-pulse" />
                            <span>Discuss with KORAL-9 Chatbot</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-10 font-mono text-xs text-gray-500">
                // System query yielded zero matching records. Refitting sonar filter.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
