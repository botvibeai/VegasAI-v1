import React, { useState } from "react";
import { TrendingUp, Flame, Users, Zap, Award, Target, HelpCircle } from "lucide-react";
import { AppShowcaseItem } from "../types";
import { playSynthClick } from "./AudioEngine";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

// Pre-configured quantitative metric models for showcased applications
const SHOWCASE_APPS: AppShowcaseItem[] = [
  {
    id: "ap-1",
    name: "BotVibe Automated Writer",
    tagline: "Autonomous SEO & predictive content copywriting node",
    targetAudience: "ML Bloggers & SaaS Content Strategists",
    uniqueFeatures: ["Dual-agent rewriting algorithm", "Automated neural title spinner", "Vegas cost-gravity engine"],
    marketSegment: "High-Frequency Automated Ad Tech",
    activeUsers: 14200,
    conversionRate: 4.8,
    mrr: 42500,
    historyMRR: [28000, 31000, 32500, 37000, 40200, 42500],
    feedbackScore: 4.9,
    deploymentStatus: "synced"
  },
  {
    id: "ap-2",
    name: "Antigravity Dev Workspace",
    tagline: "Holographic sandboxed TypeScript streaming terminal",
    targetAudience: "Extreme Full-Stack Quant Engineers",
    uniqueFeatures: ["Holographic process scheduler", "Auto-typing type safety loop", "Low-latency browser proxying"],
    marketSegment: "Holographic Workspace Environments",
    activeUsers: 48100,
    conversionRate: 6.2,
    mrr: 112000,
    historyMRR: [89000, 94000, 101000, 99000, 105000, 112000],
    feedbackScore: 4.8,
    deploymentStatus: "monitoring"
  },
  {
    id: "ap-3",
    name: "CryptoSpark Predictive Engine",
    tagline: "Multivariable simulation cascades for web3 quant risk",
    targetAudience: "DeFi Investment Quantitative Whales",
    uniqueFeatures: ["Sentiment amplitude filters", "Volatility grid laser mapping", "Atomic smart-contract dry-runs"],
    marketSegment: "Algorithmic Risk Telemetry",
    activeUsers: 6700,
    conversionRate: 3.1,
    mrr: 88400,
    historyMRR: [64000, 72000, 79000, 83000, 85000, 88400],
    feedbackScore: 4.7,
    deploymentStatus: "monitoring"
  },
  {
    id: "ap-4",
    name: "VegasAI Pulse Alerting",
    tagline: "Holographic LLM latency & FinOps alarm grid",
    targetAudience: "AI App Platform Infrastructure Operators",
    uniqueFeatures: ["API quota depletion alarms", "Smart model-switching templates", "Web Audio siren telemetry"],
    marketSegment: "LLM Orchestration & Utility Billing",
    activeUsers: 19800,
    conversionRate: 5.5,
    mrr: 24700,
    historyMRR: [14000, 16500, 19200, 21000, 23500, 24700],
    feedbackScore: 4.9,
    deploymentStatus: "synced"
  }
];

export default function MetricShowcase() {
  const [apps, setApps] = useState<AppShowcaseItem[]>(SHOWCASE_APPS);
  const [selectedApp, setSelectedApp] = useState<AppShowcaseItem>(SHOWCASE_APPS[0]);
  const [metricCategory, setMetricCategory] = useState<"mrr" | "traffic" | "conversion">("mrr");
  const [customMultiplier, setCustomMultiplier] = useState<number>(1.0); // Interactive scale slider

  const handleSelectApp = (app: AppShowcaseItem) => {
    playSynthClick();
    setSelectedApp(app);
  };

  const handleToggleCategory = (cat: "mrr" | "traffic" | "conversion") => {
    playSynthClick();
    setMetricCategory(cat);
  };

  // Format Recharts readable time coordinates
  const rawMRRHistory = selectedApp.historyMRR;
  const timeLabels = ["Nov 25", "Dec 25", "Jan 26", "Feb 26", "Mar 26", "Apr 26"];

  const chartData = rawMRRHistory.map((v, idx) => {
    // Apply interactive slider scaling to simulate quantitative forecast weights
    const factoredMRR = Math.round(v * customMultiplier);
    const factoredTraffic = Math.round(selectedApp.activeUsers * (0.7 + idx * 0.08) * customMultiplier);
    const factoredConversion = Math.round((selectedApp.conversionRate * (0.9 + idx * 0.03)) * 100) / 100;

    return {
      period: timeLabels[idx],
      value: metricCategory === "mrr" 
        ? factoredMRR 
        : metricCategory === "traffic" 
        ? factoredTraffic 
        : factoredConversion,
      nominal: v
    };
  });

  return (
    <div id="vegas_metric_showcase" className="space-y-6">
      
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {apps.map((app) => (
          <div
            key={app.id}
            onClick={() => handleSelectApp(app)}
            className={`cursor-pointer rounded-xl p-5 border transition-all duration-300 relative group overflow-hidden ${
              selectedApp.id === app.id
                ? "bg-[#080812] border-[#00f3ff] shadow-[0_0_20px_rgba(0,243,255,0.2)]"
                : "bg-[#08080f] border-[#00f3ff]/10 hover:border-[#00f3ff]/40"
            }`}
          >
            {/* Glow accent bubble */}
            <div className={`absolute -right-10 -bottom-10 w-24 h-24 rounded-full blur-3xl transition-opacity duration-300 pointer-events-none ${
              selectedApp.id === app.id ? "bg-[#00f3ff]/20 opacity-100" : "bg-[#00f3ff]/5 opacity-30 group-hover:opacity-100"
            }`} />
            
            {/* Status node */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono tracking-widest font-bold uppercase border ${
                app.deploymentStatus === "synced"
                  ? "bg-emerald-950/40 text-[#00ff00] border-[#00ff00]/20"
                  : "bg-amber-950/40 text-amber-400 border-amber-500/20"
              }`}>
                {app.deploymentStatus === "synced" ? "● SYSTEM ACTIVE" : "▲ DRIFT MONITORING"}
              </span>
              <span className="font-mono text-[9px] text-[#00f3ff]">Score: {app.feedbackScore} ★</span>
            </div>

            <h4 className="font-mono text-xs font-bold text-white uppercase tracking-wider group-hover:text-[#00f3ff] transition duration-200">{app.name}</h4>
            <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">{app.tagline}</p>
            
            {/* Quick figures */}
            <div className="mt-4 pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-left">
              <div>
                <span className="font-mono text-[8px] text-gray-500 block uppercase">Monthly MRR</span>
                <span className="font-mono text-xs font-bold text-emerald-400">${Math.round(app.mrr * customMultiplier).toLocaleString()}</span>
              </div>
              <div>
                <span className="font-mono text-[8px] text-gray-500 block uppercase">Active Users</span>
                <span className="font-mono text-xs font-bold text-[#00f3ff]">{Math.round(app.activeUsers * customMultiplier).toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Graph Box */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Holographic Recharts Plot */}
        <div className="xl:col-span-2 bento-card-cyan rounded-xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[440px]">
          {/* Neon scanline accent and grid overlay */}
          <div className="absolute inset-0 bg-scanlines opacity-10 pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#00f3ff]/10 pb-4 mb-4 relative z-10">
            <div>
              <span className="font-mono text-[10px] text-[#00f3ff] tracking-widest uppercase mb-1 block">Live Telemetry Analysis</span>
              <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wide">
                {selectedApp.name} Performance Curve
              </h3>
            </div>

            {/* Category Switches */}
            <div className="flex bg-black border border-white/10 rounded p-0.5">
              {[
                { id: "mrr", label: "MRR ($)", color: "text-[#00ff00]" },
                { id: "traffic", label: "Users", color: "text-[#00f3ff]" },
                { id: "conversion", label: "Conv %", color: "text-[#ff00ff]" }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleToggleCategory(cat.id as any)}
                  className={`px-3 py-1 rounded font-mono text-[10px] uppercase transition-all duration-300 ${
                    metricCategory === cat.id
                      ? "bg-[#00f3ff]/15 text-white shadow-[0_0_8px_rgba(0,243,255,0.2)]"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts responsive plot frame */}
          <div className="flex-1 w-full h-[260px] min-h-[220px] relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="neonGlowGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metricCategory === "mrr" ? "#00ff00" : metricCategory === "traffic" ? "#00f3ff" : "#ff00ff"} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={metricCategory === "mrr" ? "#00ff00" : metricCategory === "traffic" ? "#00f3ff" : "#ff00ff"} stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,243,255,0.05)" />
                <XAxis 
                  dataKey="period" 
                  stroke="rgba(255,255,255,0.4)" 
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9, fontFamily: 'monospace' }} 
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.4)" 
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9, fontFamily: 'monospace' }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#05050a", 
                    borderColor: "rgba(0,243,255,0.3)", 
                    borderRadius: "4px",
                    fontFamily: "monospace",
                    fontSize: "11px"
                  }}
                  itemStyle={{
                    color: "#fff"
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke={metricCategory === "mrr" ? "#00ff00" : metricCategory === "traffic" ? "#00f3ff" : "#ff00ff"} 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#neonGlowGrad)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Multiplier Control */}
          <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-[#00f3ff]">💥 Sim Scale Multiplier:</span>
              <span className="px-2 py-0.5 rounded bg-white/5 text-shadow-neon font-bold text-white">
                {customMultiplier.toFixed(1)}x
              </span>
            </div>
            
            <input 
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={customMultiplier}
              onChange={(e) => setCustomMultiplier(parseFloat(e.target.value))}
              className="w-full sm:w-60 accent-[#00f3ff] cursor-ew-resize" 
            />
          </div>
        </div>

        {/* Selected App Detailed Blueprint Card */}
        <div className="xl:col-span-1 bento-card-magenta rounded-xl p-6 relative flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#ff00ff0a] to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <span className="font-mono text-[9px] text-[#ff00ff] uppercase tracking-widest block mb-1">Interactive Node Specs</span>
            <h3 className="font-mono text-base font-bold text-neutral-100 uppercase tracking-wide border-b border-white/5 pb-2 mb-4">
              {selectedApp.name}
            </h3>

            <div className="space-y-4 font-sans text-xs">
              <div>
                <span className="font-mono text-[9px] text-[#ff00ff] uppercase block tracking-wider mb-1">Target Market Audience</span>
                <p className="text-gray-300 leading-relaxed bg-black/60 p-3 rounded border border-[#ff00ff]/10">{selectedApp.targetAudience}</p>
              </div>

              <div>
                <span className="font-mono text-[9px] text-[#00f3ff] uppercase block tracking-wider mb-1">Holographic Features</span>
                <div className="space-y-1.5 mt-1.5">
                  {selectedApp.uniqueFeatures.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 font-mono text-[10px] text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00f3ff] animate-pulse" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-mono text-[9px] text-gray-500 uppercase block tracking-wider mb-0.5">Market Core Alignment</span>
                <p className="font-mono text-[#00f3ff] tracking-wide font-semibold text-[11px]">{selectedApp.marketSegment}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 bg-gradient-to-r from-[#ff00ff05] to-transparent p-4 rounded relative z-10">
            <h4 className="font-mono text-[10px] text-gray-400 uppercase tracking-widest mb-2 font-bold flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-yellow-500" />
              CONVERSION GAIN ACCELERATOR
            </h4>
            <div className="grid grid-cols-2 gap-2 text-left font-mono">
              <div>
                <span className="text-[8px] text-gray-500 block uppercase">Conversion rate</span>
                <span className="text-sm font-bold text-[#ff00ff]">{selectedApp.conversionRate.toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-[8px] text-gray-500 block uppercase">Sim MRR</span>
                <span className="text-sm font-bold text-emerald-400">${Math.round(selectedApp.mrr * customMultiplier).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
