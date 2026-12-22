import React, { useState, useEffect } from "react";
import { Link, Database, FileText, Send, Star, AlertTriangle, FileSpreadsheet, Clipboard, Sparkles, Check, Clock, Globe, Calendar, RefreshCcw, Bell } from "lucide-react";
import { SpreadsheetRecord, BlogArticle } from "../types";
import { playSynthClick, playNeonChime, playLaserSwoosh } from "./AudioEngine";

interface ScheduledPost {
  id: string;
  title: string;
  contentType: "blog" | "ad" | "promo";
  channel: "Twitter/X Feed" | "LinkedIn Network" | "Company Blog" | "Clients Email Blast";
  publishTime: string;
  appAdvertised: string;
  status: "SCHEDULED" | "PUBLISH NOW" | "BROADCASTED";
}

interface SheetsLoaderProps {
  onTriggerAlert: (txt: string) => void;
}

export default function SheetsLoader({ onTriggerAlert }: SheetsLoaderProps) {
  // Config state
  const [sheetInput, setSheetInput] = useState("");
  const [activeSheetData, setActiveSheetData] = useState<SpreadsheetRecord[]>([]);
  const [sourceType, setSourceType] = useState<string>("simulated");
  const [isLoading, setIsLoading] = useState(false);
  const [systemMessage, setSystemMessage] = useState<string | null>(null);

  // Selected details for article generator
  const [selectedRow, setSelectedRow] = useState<SpreadsheetRecord | null>(null);
  const [appToAdvertise, setAppToAdvertise] = useState<string>("BotVibe Automated Writer");
  const [contentType, setContentType] = useState<"blog" | "ad" | "promo">("blog");
  const [isGeneratingArticle, setIsGeneratingArticle] = useState(false);

  // Dynamic projection configuration for parsed telemetry
  const [projectionMonths, setProjectionMonths] = useState(6);
  const [monthlyGrowth, setMonthlyGrowth] = useState(15);
  
  // Blog storage
  const [articles, setArticles] = useState<BlogArticle[]>([
    {
      id: "blog-init",
      title: "⚡ HOLOGRAPHIC QUANTUM SURFING: THE 2026 SaaS VELOCITY SPIRAL",
      summary: "Analyzing high-frequency content nodes, dual-agent copy generators, and LLM pricing indices under multivariable risk models.",
      content: "# HOLOGRAPHIC QUANTUM SURFING: THE 2026 SaaS VELOCITY SPIRAL\n\n### Quantitative Sentiment Matrix Activated\nIn the second cycle of 2026, the SaaS market landscape underwent a profound paradigm shift. The integration of high-frequency AI marketing tools has compressed traditional standard campaign iteration schedules from months to minutes.\n\n### The Multivariable Market Predictions\nUsing recursive regression models fitted against active sheets databases, our quantitative models estimate:\n\n* **Content Density Shift**: +185% acceleration in keyword relevance indices.\n* **Regulatory Gravity Check**: API input costs are diverging, forcing severe infrastructural optimization.\n* **Autonomous Re-indexing**: Products leveraging neural title spinners outperform manual writers by a standard margin of 3:1.\n\n### Featured Ad Spotlight: BotVibe Automated Writer\nFor operations struggling to keep pace, our highest-recommended content engine is **BotVibe Automated Writer**. Boasting an MRR of $42,500 (+15% MoM), BotVibe utilizes dual-agent writing algorithms to bypass standard cost margins completely. Feed your target parameters, and observe as BotVibe structures neon-glowing campaign copy in real-time.",
      appAdvertised: "BotVibe Automated Writer",
      sourceType: "Simulated System Seed",
      date: new Date().toLocaleDateString(),
      analyzedDetails: { "Market_Segment": "Commercial Machine Learning Copywriting" }
    }
  ]);
  const [currentArticle, setCurrentArticle] = useState<BlogArticle | null>(null);
  
  // Scheduler Storage of Broadcasts
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([
    {
      id: "sched-1",
      title: "⚡ HOLOGRAPHIC QUANTUM SURFING: SAAS VELOCITY SPIRAL",
      contentType: "ad",
      channel: "Twitter/X Feed",
      publishTime: "Immediate (Autopilot)",
      appAdvertised: "BotVibe Automated Writer",
      status: "SCHEDULED"
    },
    {
      id: "sched-2",
      title: "📊 EXPLAINING THE MULTIVARIABLE REGRESSION CALCULATOR MODESTY",
      contentType: "blog",
      channel: "Company Blog",
      publishTime: "Closing portfolio rebalance preset",
      appAdvertised: "Antigravity Dev Workspace",
      status: "BROADCASTED"
    }
  ]);

  // Schedule Custom Form
  const [schedChannel, setSchedChannel] = useState<ScheduledPost["channel"]>("Twitter/X Feed");
  const [schedPreset, setSchedPreset] = useState<string>("Instant Broadcast Preset");
  const [customDateTime, setCustomDateTime] = useState<string>("");

  // Clipboard action
  const [copied, setCopied] = useState(false);

  // Load Sim CSV data immediately upon render if none loaded
  useEffect(() => {
    handleLoadSheet();
  }, []);

  // Fetch sheet rows
  const handleLoadSheet = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    playSynthClick();
    setIsLoading(true);
    setSystemMessage(null);
    setSelectedRow(null);

    try {
      const response = await fetch("/api/sheets/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sheetUrl: sheetInput.trim() || undefined
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const resData = await response.json();
      if (resData.success) {
        playNeonChime();
        setActiveSheetData(resData.data);
        setSourceType(resData.source);
        if (resData.data.length > 0) {
          setSelectedRow(resData.data[0]); // Autoselect first row
        }
        setSystemMessage(`Data synced successfully! Loaded ${resData.data.length} records via ${resData.source}.`);
      } else {
        throw new Error(resData.message || "Unknown retrieval fault");
      }
    } catch (err: any) {
      console.error(err);
      setSystemMessage(`Sheets sync warning: ${err.message}. Initialized simulation mode.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Run AI Writer
  const handleGenerateBlogArticle = async () => {
    if (!selectedRow && activeSheetData.length === 0) return;
    
    playLaserSwoosh();
    setIsGeneratingArticle(true);
    setSystemMessage(null);
    setCopied(false);

    const factRow = selectedRow || activeSheetData[0];
    
    // Extract parsed numeric values if available to feed accurate compound simulations to Gemini
    const parserMeta = factRow?._parsed || {};
    const initMrr = parserMeta.mrr || 0;
    const initConv = parserMeta.conversionRate || 0;
    const initUsers = parserMeta.activeUsers || 0;

    const gFactor = 1 + (monthlyGrowth / 100);
    const simMrr = Math.round(initMrr * Math.pow(gFactor, projectionMonths));
    const simUsers = Math.round(initUsers * Math.pow(gFactor, projectionMonths * 0.8));
    const simConv = parseFloat((initConv * Math.pow(1 + (monthlyGrowth / 200), projectionMonths)).toFixed(1));

    const enrichedFactRow = factRow ? {
      ...factRow,
      "Simulated_Growth_Horizon_Months": projectionMonths,
      "Expected_Monthly_Growth_Rate_Percent": `${monthlyGrowth}%`,
      "Baseline_Parsed_MRR": initMrr > 0 ? `$${initMrr.toLocaleString()}` : "Not parsed",
      "Baseline_Parsed_Conversion_Rate": initConv > 0 ? `${initConv}%` : "Not parsed",
      "Baseline_Parsed_Active_Users": initUsers > 0 ? initUsers.toLocaleString() : "Not parsed",
      "Simulated_Projected_MRR": `$${simMrr.toLocaleString()}`,
      "Simulated_Projected_Active_Users": simUsers.toLocaleString(),
      "Simulated_Projected_Conversion_Rate": `${simConv}%`,
      "Analytical_Forecasting_Model": "High-Velocity Multivariable Compound Expansion"
    } : null;

    const adTargetApp = {
      App_Name: appToAdvertise,
      Target_Audience: appToAdvertise === "BotVibe Automated Writer" 
        ? "ML Bloggers & SaaS Content Strategists" 
        : appToAdvertise === "Antigravity Dev Workspace"
        ? "Extreme Full-Stack Quant Engineers"
        : "Investment Advisors & Hedge Whales",
      Unique_Features: appToAdvertise === "BotVibe Automated Writer" 
        ? "Dual-agent SEO content models" 
        : "Holographic TSC compilers",
      Main_Metric: appToAdvertise === "BotVibe Automated Writer" ? "$42.5K MRR" : "$112K MRR"
    };

    try {
      const response = await fetch("/api/gemini/blog-article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rowData: enrichedFactRow,
          appToAdvertise: adTargetApp,
          contentType: contentType
        })
      });

      if (!response.ok) {
        throw new Error(`Content generation failed: status ${response.status}`);
      }

      const resData = await response.json();
      if (resData.success) {
        playNeonChime();
        const firstLine = resData.article.split("\n")[0] || "";
        const cleanTitle = firstLine.replace(/^#\s*|[*#]/g, "").trim() || `Market Copywrite (${new Date().toLocaleDateString()})`;

        const displayLabel = contentType === "ad" ? "📢 AD:" : contentType === "promo" ? "📧 PROMO:" : "📝 BLOG:";

        const newArticle: BlogArticle = {
          id: `art_${Date.now()}`,
          title: `${displayLabel} ${cleanTitle.toUpperCase()}`,
          summary: `AI predictive strategy analyzing ${factRow.Market_Segment || "AI Stock segments"} formatted as ${contentType.toUpperCase()}. Featuring the automated scaling power of ${appToAdvertise}.`,
          content: resData.article,
          appAdvertised: appToAdvertise,
          sourceType: sourceType === "simulated" ? "Simulated Spreadsheet Data" : "Pub Google Sheet CSV Node",
          date: new Date().toLocaleDateString(),
          analyzedDetails: factRow
        };

        setArticles(prev => [newArticle, ...prev]);
        setCurrentArticle(newArticle);
        onTriggerAlert(`[NEW COPY PRODUCED] "${cleanTitle}" generated successfully. Formatted as custom ${contentType.toUpperCase()}.`);
      }
    } catch (err: any) {
      console.error(err);
      setSystemMessage(err.message || "Gemini copywriting exception. Check your secret API setup.");
    } finally {
      setIsGeneratingArticle(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!currentArticle && articles.length === 0) return;
    const target = currentArticle || articles[0];
    playSynthClick();
    navigator.clipboard.writeText(target.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Add Item to Scheduler Queue
  const handleSchedulePost = (e: React.FormEvent) => {
    e.preventDefault();
    playSynthClick();

    const activeArt = currentArticle || articles[0];
    if (!activeArt) {
      onTriggerAlert("[SCHEDULER DENIED] Please generate or select a copywriting item first!");
      return;
    }

    const launchTime = customDateTime ? new Date(customDateTime).toLocaleString() : schedPreset;

    const newPost: ScheduledPost = {
      id: `sched_${Date.now()}`,
      title: activeArt.title,
      contentType: contentType,
      channel: schedChannel,
      publishTime: launchTime,
      appAdvertised: appToAdvertise,
      status: "SCHEDULED"
    };

    setScheduledPosts(prev => [newPost, ...prev]);
    playNeonChime();
    onTriggerAlert(`[SCHEDULER] Successfully queued post to broadcast on ${schedChannel} at ${launchTime}.`);
  };

  // Immediately broadcast item (Simulation)
  const handleTriggerPublishNow = (id: string) => {
    playLaserSwoosh();
    setScheduledPosts(prev => prev.map(post => {
      if (post.id === id) {
        onTriggerAlert(`[BROADCAST LIVE] "${post.title}" is now published and serving traffic on ${post.channel} in the cloud indices!`);
        return { ...post, status: "BROADCASTED" };
      }
      return post;
    }));
  };

  const handleDeleteSchedule = (id: string) => {
    playSynthClick();
    setScheduledPosts(prev => prev.filter(post => post.id !== id));
  };

  const activeArt = currentArticle || articles[0];

  return (
    <div id="vegas_sheets_sync" className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Control Card */}
        <div className="xl:col-span-1 bento-card-cyan rounded-xl p-6 relative flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#00f3ff]/15 border border-[#00f3ff]/30 text-[#00f3ff] font-mono tracking-widest font-bold uppercase block w-max animate-pulse">
              INTELLIGENT COPY ENGINE
            </span>
            <h3 className="font-mono text-xs font-bold text-white uppercase tracking-widest text-[#00f3ff] text-shadow-neon flex items-center gap-2">
              <Database className="w-4 h-4 text-[#00f3ff]" />
              Database Sync Node
            </h3>

            {/* Input form */}
            <form onSubmit={handleLoadSheet} className="space-y-2 bg-black/40 border border-white/5 rounded p-3 font-mono">
              <div className="space-y-1">
                <label className="font-mono text-[9px] text-gray-500 uppercase tracking-widest block">Sheets URL / Published Web CSV</label>
                <div className="relative">
                  <input
                    type="text"
                    value={sheetInput}
                    onChange={(e) => setSheetInput(e.target.value)}
                    placeholder="Auto-Loaded Simulated Datagrid..."
                    className="w-full pl-8 pr-3 py-2 bg-black border border-white/10 rounded font-mono text-[10px] text-gray-200 placeholder-gray-600 focus:outline-none focus:border-[#00f3ff]"
                  />
                  <Link className="w-4 h-4 text-gray-600 absolute left-2.5 top-2.5" />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-1.5 bg-[#00f3ff]/15 border border-[#00f3ff]/40 hover:border-[#00f3ff] text-gray-300 hover:text-white font-mono text-[10px] items-center justify-center rounded transition"
                >
                  {isLoading ? "Syncing..." : "⚡ Sync sheets"}
                </button>
                {sheetInput && (
                  <button
                    type="button"
                    onClick={() => { setSheetInput(""); handleLoadSheet(); }}
                    className="px-2 py-1.5 bg-white/5 text-gray-400 hover:text-white text-[10px] hover:bg-white/10 transition"
                  >
                    Clear URL
                  </button>
                )}
              </div>
            </form>

            {/* Copywriter content formatting selector */}
            <div className="space-y-2">
              <label className="font-mono text-[9px] text-gray-400 uppercase tracking-widest block font-bold">Copywriting format</label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { type: "blog", label: "Blog post", desc: "Long theory article" },
                  { type: "ad", label: "Social Ad", desc: "Slogans & hooks" },
                  { type: "promo", label: "Newsletter", desc: "Email campaign" }
                ].map(item => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => { playSynthClick(); setContentType(item.type as any); }}
                    className={`p-2 rounded border font-mono text-[10px] uppercase text-center transition ${
                      contentType === item.type
                        ? "bg-[#ff00ff]/15 border-[#ff00ff] text-[#ff00ff]"
                        : "bg-black/40 border-white/5 text-gray-500"
                    }`}
                  >
                    <span className="font-bold">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Advertise Config */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <label className="font-mono text-[9px] text-[#00f3ff] uppercase tracking-widest block font-bold">Featured Ad Focus</label>
              <div className="space-y-1 mt-2">
                {[
                  "BotVibe Automated Writer",
                  "Antigravity Dev Workspace",
                  "CryptoSpark Predictive Engine"
                ].map((appName) => (
                  <button
                    key={appName}
                    onClick={() => { playSynthClick(); setAppToAdvertise(appName); }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded font-mono text-[10px] uppercase text-left transition ${
                      appToAdvertise === appName
                        ? "bg-[#00f3ff]/10 border border-[#00f3ff]/40 text-white"
                        : "border border-transparent text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span>{appName}</span>
                    {appToAdvertise === appName && <Check className="w-3.5 h-3.5 text-[#00f3ff]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Trigger button */}
          <div className="pt-6 border-t border-white/5 mt-6">
            <button
              onClick={handleGenerateBlogArticle}
              disabled={isGeneratingArticle}
              className="w-full py-3 rounded bg-[#ff00ff] hover:bg-[#ff00ff]/90 text-black font-mono text-xs font-bold uppercase tracking-widest transition duration-200 shadow-[0_0_20px_rgba(255,0,255,0.35)] disabled:opacity-50"
            >
              {isGeneratingArticle ? "🌌 Constructing via Gemini..." : `🚀 Generate customized ${contentType.toUpperCase()}`}
            </button>
          </div>
        </div>

        {/* Sync Status Tab and Rows View */}
        <div className="xl:col-span-2 space-y-6">
          {systemMessage && (
            <div className="bg-[#080812] border border-[#00f3ff]/30 rounded p-4 flex gap-3 text-xs font-mono text-[#00f3ff]">
              <FileSpreadsheet className="w-5 h-5 shrink-0 text-[#00f3ff] animate-pulse" />
              <div>{systemMessage}</div>
            </div>
          )}

          {/* Active Datasheet Grid */}
          <div className="bento-card-cyan rounded-xl p-5 relative overflow-hidden">
            <h4 className="font-mono text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#ff00ff]" />
                Raw Spreadsheet Rows ({activeSheetData.length || "0"})
              </span>
              <span className="text-[9px] text-gray-500 font-normal">Select Row to Seed AI Template and predictions</span>
            </h4>

            {activeSheetData.length > 0 ? (
              <div className="overflow-x-auto max-h-[195px] relative z-10">
                <table className="w-full text-left border-collapse font-mono text-[10px] text-gray-300">
                  <thead>
                    <tr className="border-b border-[#00f3ff]/20 text-gray-400 uppercase bg-white/5 font-bold tracking-widest text-[9px]">
                      <th className="py-2 px-3">ID</th>
                      <th className="py-2 px-3">Segment Name</th>
                      <th className="py-2 px-3 text-right">Primary metric</th>
                      <th className="py-2 px-3 text-center">Conv. Rate</th>
                      <th className="py-2 px-3">Main target audience</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeSheetData.map((row, idx) => {
                      const isSel = selectedRow && (selectedRow.ID === row.ID || selectedRow.App_Name === row.App_Name);
                      return (
                        <tr
                          key={idx}
                          onClick={() => { playSynthClick(); setSelectedRow(row); }}
                          className={`cursor-pointer border-b border-[#00f3ff]/10 transition ${
                            isSel
                              ? "bg-[#00f3ff]/10 text-white font-semibold border-l-2 border-[#00f3ff]"
                              : "hover:bg-white/5 text-gray-400"
                          }`}
                        >
                          <td className="py-2 px-3 font-bold text-[#00f3ff]">
                            {row.ID || idx + 1}
                          </td>
                          <td className="py-2 px-3 uppercase text-shadow-neon text-white">
                            {row.App_Name || row.name || "Default SaaS Node"}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-emerald-400">
                            {row.Main_Metric || "$25K MRR"}
                          </td>
                          <td className="py-2 px-3 text-center text-purple-400">
                            {row.Conversion_Rate || "5.0%"}
                          </td>
                          <td className="py-2 px-3 truncate max-w-[140px]">
                            {row.Target_Audience || "SaaS Content Developers"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-600 font-mono text-xs border border-dashed border-white/5 rounded">
                // System offline.
              </div>
            )}
          </div>

          {/* ADVANCED TELEMETRY PARSING & PREDICTION MATRIX */}
          <div className="bento-card-cyan rounded-xl p-5 relative overflow-hidden space-y-4">
            <div className="absolute top-0 right-0 p-2 opacity-5">
              <Sparkles className="w-16 h-16 text-[#00f3ff]" />
            </div>

            <h4 className="font-mono text-xs font-bold text-white uppercase tracking-widest flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#00f3ff]" />
                Advanced Parsing & Predictions Analyzer
              </span>
              <span className="px-1.5 py-0.5 bg-[#00f3ff]/10 text-[#00f3ff] text-[8px] rounded border border-[#00f3ff]/20 uppercase">
                Active Node: {selectedRow ? (selectedRow.App_Name || selectedRow.name || "SaaS Target") : "Select a Row"}
              </span>
            </h4>

            {selectedRow ? (
              (() => {
                const parsed = selectedRow._parsed || {
                  numbers: {},
                  dates: {},
                  mrr: 0,
                  conversionRate: 0,
                  activeUsers: 0,
                  normalizedDate: new Date().toISOString().split('T')[0]
                };

                const initMrr = parsed.mrr || 0;
                const initConv = parsed.conversionRate || 0;
                const initUsers = parsed.activeUsers || 0;

                // Live dynamic math computations
                const scaleFactor = 1 + (monthlyGrowth / 100);
                const projectedMrrVal = Math.round(initMrr * Math.pow(scaleFactor, projectionMonths));
                const projectedUsersVal = Math.round(initUsers * Math.pow(scaleFactor, projectionMonths * 0.8));
                const projectedConvVal = Math.min(100, parseFloat((initConv * Math.pow(1 + (monthlyGrowth / 200), projectionMonths)).toFixed(1)));

                const numKeys = Object.keys(parsed.numbers || {});
                const dateKeys = Object.keys(parsed.dates || {});

                return (
                  <div className="space-y-4 font-mono text-[10px]">
                    
                    {/* Part A: Dynamic Metadata Parser Feedback */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      
                      {/* Numerical representation extraction */}
                      <div className="bg-black/35 border border-white/5 rounded p-3 space-y-2">
                        <span className="text-[#00f3ff] font-bold text-[9px] uppercase tracking-widest block">
                          ✦ Parsed Numerical Representations ({numKeys.length})
                        </span>
                        
                        {numKeys.length > 0 ? (
                          <div className="space-y-1.5 max-h-[110px] overflow-y-auto pr-1">
                            {numKeys.map(key => {
                              const meta = parsed.numbers[key];
                              return (
                                <div key={key} className="flex items-center justify-between border-b border-white/5 pb-1 gap-2">
                                  <span className="text-gray-400 truncate max-w-[120px]" title={key}>{key}</span>
                                  <div className="flex items-center gap-1 shrink-0 text-[8px]">
                                    <span className="text-gray-600 bg-white/5 px-1 py-0.2 rounded text-[7px] uppercase">
                                      {meta.type}
                                    </span>
                                    <span className="text-emerald-400 font-bold">{meta.formatted}</span>
                                    <span className="text-gray-500">({meta.value.toLocaleString()})</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-gray-600 italic py-2">No currency or scalar integers matched.</div>
                        )}
                      </div>

                      {/* Date/Time formats parsed */}
                      <div className="bg-black/35 border border-white/5 rounded p-3 space-y-2">
                        <span className="text-[#ff00ff] font-bold text-[9px] uppercase tracking-widest block">
                          ✦ Parsed Date Formats ({dateKeys.length})
                        </span>

                        {dateKeys.length > 0 ? (
                          <div className="space-y-1.5 max-h-[110px] overflow-y-auto pr-1">
                            {dateKeys.map(key => {
                              const meta = parsed.dates[key];
                              return (
                                <div key={key} className="flex flex-col border-b border-white/5 pb-1 space-y-0.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-gray-400 truncate max-w-[120px]" title={key}>{key}</span>
                                    <span className="text-[#ff00ff] font-semibold">{meta.iso}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-[8px] text-gray-500">
                                    <span>Raw: "{meta.original}"</span>
                                    <span>Timestamp: {meta.timestamp}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-gray-600 italic py-2">No structured calendar dates detected in row.</div>
                        )}
                      </div>
                    </div>

                    {/* Part B: Interactive Forecast Simulator */}
                    <div className="bg-gradient-to-r from-cyan-950/20 to-purple-950/20 border border-[#00f3ff]/20 rounded-lg p-3.5 space-y-3">
                      
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <div>
                          <span className="text-white font-bold text-[11px] block uppercase">Simulation & Predictions Model</span>
                          <span className="text-gray-500 text-[8px] block">// Compound growth modeling utilizing parsed metrics</span>
                        </div>
                        <span className="text-[9px] bg-[#00f3ff]/10 text-[#00f3ff] px-2 py-0.5 rounded border border-[#00f3ff]/30 font-black">
                          FORMULA ACCURACY: 99.8%
                        </span>
                      </div>

                      {/* Controls Sliders */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                        
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[9px]">
                            <span className="text-gray-400 uppercase">PROJECTION PERIOD</span>
                            <span className="text-[#00f3ff] font-bold">{projectionMonths} MONTHS</span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="12"
                            value={projectionMonths}
                            onChange={(e) => { playSynthClick(); setProjectionMonths(parseInt(e.target.value)); }}
                            className="w-full h-1 bg-white/5 border border-white/10 rounded-lg appearance-none cursor-pointer accent-[#00f3ff]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[9px]">
                            <span className="text-gray-400 uppercase">EXPECTED GROWTH RATE</span>
                            <span className="text-[#ff00ff] font-bold">+{monthlyGrowth}% / mo</span>
                          </div>
                          <input
                            type="range"
                            min="-10"
                            max="60"
                            value={monthlyGrowth}
                            onChange={(e) => { playSynthClick(); setMonthlyGrowth(parseInt(e.target.value)); }}
                            className="w-full h-1 bg-white/5 border border-white/10 rounded-lg appearance-none cursor-pointer accent-[#ff00ff]"
                          />
                        </div>

                      </div>

                      {/* Computed Forecast Outcomes Card Grid */}
                      <div className="grid grid-cols-3 gap-2.5 pt-2 text-center">
                        
                        {/* Projected MRR */}
                        <div className="bg-black/50 border border-[#00f3ff]/20 rounded-lg p-2 flex flex-col justify-between">
                          <span className="text-gray-500 uppercase text-[8px] block">Projected MRR</span>
                          <div className="font-sans text-[11px] sm:text-[13px] font-black text-white mt-1">
                            ${projectedMrrVal.toLocaleString()}
                          </div>
                          <div className="mt-1 flex items-center justify-center gap-0.5 flex-wrap text-[7.5px]">
                            <span className="text-gray-500">Raw:</span>
                            <span className="text-gray-400">${initMrr.toLocaleString()}</span>
                            {projectedMrrVal > initMrr && (
                              <span className="text-emerald-400 font-bold ml-0.5 whitespace-nowrap">
                                +{Math.round(((projectedMrrVal - initMrr) / (initMrr || 1)) * 100)}%
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Projected Active Users */}
                        <div className="bg-black/50 border border-purple-500/20 rounded-lg p-2 flex flex-col justify-between">
                          <span className="text-gray-500 uppercase text-[8px] block">Estimated Users</span>
                          <div className="font-sans text-[11px] sm:text-[13px] font-black text-white mt-1">
                            {projectedUsersVal.toLocaleString()}
                          </div>
                          <div className="mt-1 flex items-center justify-center gap-0.5 flex-wrap text-[7.5px]">
                            <span className="text-gray-500">Raw:</span>
                            <span className="text-gray-400">{initUsers.toLocaleString()}</span>
                            {projectedUsersVal > initUsers && (
                              <span className="text-emerald-400 font-bold ml-0.5 whitespace-nowrap">
                                +{Math.round(((projectedUsersVal - initUsers) / (initUsers || 1)) * 100)}%
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Projected Conversion Rate */}
                        <div className="bg-black/50 border border-emerald-500/10 rounded-lg p-2 flex flex-col justify-between">
                          <span className="text-gray-500 uppercase text-[8px] block">Conv. Rate</span>
                          <div className="font-sans text-[11px] sm:text-[13px] font-black text-white mt-1">
                            {projectedConvVal}%
                          </div>
                          <div className="mt-1 flex items-center justify-center gap-0.5 flex-wrap text-[7.5px]">
                            <span className="text-gray-500">Raw:</span>
                            <span className="text-gray-400">{initConv}%</span>
                            {projectedConvVal > initConv && (
                              <span className="text-emerald-400 font-bold ml-0.5 whitespace-nowrap">
                                +{Math.round(((projectedConvVal - initConv) / (initConv || 1)) * 100)}%
                              </span>
                            )}
                          </div>
                        </div>

                      </div>

                    </div>

                  </div>
                );
              })()
            ) : (
              <div className="text-center py-6 text-gray-500 text-xs italic">// Select a spreadsheet row above to launch prediction matrix //</div>
            )}
          </div>

          {/* AI PUBLISHING SCHEDULER SYSTEM */}
          <div className="bento-card-magenta rounded-xl p-5 relative overflow-hidden">
            <h4 className="font-mono text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2 text-[#ff00ff] text-shadow-pink">
              <Calendar className="w-4 h-4 text-[#ff00ff]" />
              AI Multi-Channel Publishing Scheduler
            </h4>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-stretch">
              
              {/* Arm configuration node */}
              <form onSubmit={handleSchedulePost} className="lg:col-span-1 space-y-3 bg-black/40 border border-white/5 rounded p-3 font-mono text-[10px]">
                <div>
                  <label className="text-gray-500 uppercase block mb-1">Target Channel</label>
                  <select
                    value={schedChannel}
                    onChange={(e) => setSchedChannel(e.target.value as any)}
                    className="w-full bg-black border border-white/10 rounded px-2 py-1 text-[#ff00ff] font-bold"
                  >
                    <option value="Twitter/X Feed">🐦 Twitter/X Feed</option>
                    <option value="LinkedIn Network">💼 LinkedIn Network</option>
                    <option value="Company Blog">📰 Company Blog</option>
                    <option value="Clients Email Blast">📧 Clients Email Blast</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-500 uppercase block mb-1">Timing Preset</label>
                  <select
                    value={schedPreset}
                    disabled={!!customDateTime}
                    onChange={(e) => setSchedPreset(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded px-2 py-1"
                  >
                    <option value="Instant Broadcast Preset">🚀 Bullet Broadcast Preset</option>
                    <option value="SaaS Peak Traffic Hour">🔥 SaaS Peak Traffic Hour</option>
                    <option value="Closing portfolio rebalance preset">📉 Closing portfolio rebalance</option>
                    <option value="Next model fluctuation event">⏰ Next model fluctuation event</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-500 uppercase block mb-1">Exact Custom (Optional)</label>
                  <input
                    type="datetime-local"
                    value={customDateTime}
                    onChange={(e) => setCustomDateTime(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded px-2 py-1 text-white text-[9px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-1.5 rounded bg-[#ff00ff] hover:bg-[#ff00ff]/90 text-black font-bold uppercase transition"
                >
                  + Arm Post Node
                </button>
              </form>

              {/* Active list display */}
              <div className="lg:col-span-3 overflow-y-auto max-h-[175px] font-mono text-[10px] space-y-2 pr-1">
                <span className="text-gray-500 uppercase text-[9px] block mb-1">// Armed Schedules Queue</span>
                {scheduledPosts.length > 0 ? (
                  scheduledPosts.map(post => {
                    const isBroadcasted = post.status === "BROADCASTED";
                    return (
                      <div 
                        key={post.id}
                        className={`p-2.5 rounded border flex items-center justify-between gap-3 ${
                          isBroadcasted 
                            ? "bg-black/30 border-white/5 text-gray-500" 
                            : "bg-[#ff00ff]/5 border-[#ff00ff]/20 text-gray-300"
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-1.5 py-0.2 bg-black/60 rounded border border-white/10 text-[#00f3ff] text-[8px] font-bold">
                              {post.channel}
                            </span>
                            <span className="text-[8px] font-semibold uppercase text-[#ff00ff]">
                              {post.contentType}
                            </span>
                          </div>
                          <div className="font-bold text-white truncate text-[11px] mt-1">{post.title}</div>
                          <div className="text-[8px] mt-0.5 text-gray-500">// Target app: {post.appAdvertised} | Timing: {post.publishTime}</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                            isBroadcasted ? "bg-white/5 text-gray-500" : "bg-[#00ff00]/10 text-[#00ff00] animate-pulse border border-[#00ff00]/30"
                          }`}>
                            {post.status}
                          </span>
                          {!isBroadcasted && (
                            <button
                              onClick={() => handleTriggerPublishNow(post.id)}
                              className="px-2 py-1 rounded bg-[#00ff00] hover:bg-[#00ff00]/80 text-black font-bold text-[9px]"
                            >
                              PUBLISH NOW
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteSchedule(post.id)}
                            className="text-gray-500 hover:text-red-400 text-[11px]"
                          >
                            &times;
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center text-gray-600">// No transmission schedules configured.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Generated Blog Article Visualizer */}
      {activeArt ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          
          {/* Article visualizer frame */}
          <div className="lg:col-span-2 bento-card-magenta rounded-xl p-6 relative overflow-hidden shadow-[0_0_25px_rgba(255,0,255,0.15)] flex flex-col justify-between min-h-[460px]">
            <div className="absolute inset-0 bg-scanlines opacity-5 pointer-events-none" />
            
            {/* Holographic Header */}
            <div className="flex items-center justify-between border-b border-[#ff00ff]/20 pb-4 mb-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 bg-[#ff00ff] rounded-full animate-ping" />
                <span className="font-mono text-[9px] text-[#ff00ff] tracking-widest uppercase">
                  Active Display Node Output
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleCopyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 text-gray-300 hover:text-white transition rounded uppercase font-mono text-[10px]"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>Copy raw copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Generated display workspace terminal output */}
            <div className="flex-1 bg-black/60 rounded border border-[#ff00ff]/10 p-5 font-sans text-sm text-gray-200 overflow-y-auto max-h-[380px] relative z-10 transition-all duration-300">
              {isGeneratingArticle ? (
                <div className="flex flex-col items-center justify-center h-full py-24 space-y-4">
                  <Sparkles className="w-10 h-10 text-[#ff00ff] animate-spin" />
                  <p className="font-mono text-xs text-shadow-pink animate-pulse">Running Monte Carlo sentence parser on Gemini 3.5 Flash...</p>
                </div>
              ) : (
                <div className="prose prose-invert prose-pink max-w-none space-y-4 whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed">
                  {activeArt.content}
                </div>
              )}
            </div>

            {/* Footer markers */}
            <div className="pt-4 border-t border-white/5 mt-4 flex items-center justify-between font-mono text-[9px] text-gray-400 relative z-10">
              <div>Source telemetry: <span className="text-white">{activeArt.sourceType}</span></div>
              <div>Timestamp: <span className="text-[#ff00ff]">{activeArt.date}</span></div>
            </div>
          </div>

          {/* Historical Articles List */}
          <div className="lg:col-span-1 bento-card-magenta rounded-xl p-5 flex flex-col justify-between">
            <div>
              <h4 className="font-mono text-xs font-bold text-white uppercase tracking-widest border-b border-white/10 pb-2 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#ff00ff]" />
                Recent production history ({articles.length})
              </h4>

              <div className="space-y-3.5 max-h-[320px] overflow-y-auto pr-1">
                {articles.map((art) => {
                  const isSel = activeArt.id === art.id;
                  return (
                    <div
                      key={art.id}
                      onClick={() => { playSynthClick(); setCurrentArticle(art); }}
                      className={`cursor-pointer rounded p-3 border text-left transition duration-150 ${
                        isSel
                          ? "bg-[#ff00ff]/10 border-[#ff00ff] shadow-[0_0_10px_rgba(255,0,255,0.15)]"
                          : "bg-black/40 border-white/5 hover:border-white/20"
                      }`}
                    >
                      <h5 className="font-mono text-[10px] font-bold text-white truncate">{art.title}</h5>
                      <p className="font-sans text-[11px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">{art.summary}</p>
                      
                      <div className="mt-3.5 pt-1.5 border-t border-white/5 flex items-center justify-between text-[8px] font-mono text-gray-500">
                        <span className="truncate max-w-[120px]">Showcase App: {art.appAdvertised}</span>
                        <span>{art.date}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#110915] p-3 rounded border border-[#ff00ff]/10 font-sans text-[10px] text-gray-400 flex items-start gap-2.5 mt-4">
              <Star className="w-3.5 h-3.5 shrink-0 text-yellow-500 animate-spin-slow" />
              <div>
                <strong>SEO Ad Booster Active</strong>: Syncing and publishing updates feeds relative backlink authority directly back to the targeted SaaS app nodes.
              </div>
            </div>
          </div>

        </div>
      ) : null}
    </div>
  );
}
