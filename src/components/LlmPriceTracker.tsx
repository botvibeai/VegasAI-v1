import React, { useState, useEffect, useRef } from "react";
import { Gauge, Bell, Sliders, Play, Pause, AlertOctagon, HelpCircle, Check, Trash2, ArrowUpRight, ArrowDownRight, RefreshCw } from "lucide-react";
import { LlmPriceItem, DynamicAlert } from "../types";
import { playSynthClick, playSirenAlert, playLaserSwoosh, playNeonChime } from "./AudioEngine";

interface LlmPriceExtended extends LlmPriceItem {
  history: number[];
}

const INITIAL_EXTENDED_PRICES: LlmPriceExtended[] = [
  {
    id: "gemini-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google Developer Core",
    inputPricePerM: 0.075,
    outputPricePerM: 0.30,
    latencyMs: 120,
    contextWindow: "1.0M",
    trending: "stable",
    lastUpdated: "Just now",
    history: [0.085, 0.082, 0.078, 0.072, 0.074, 0.079, 0.076, 0.075]
  },
  {
    id: "gemini-pro",
    name: "Gemini 3.1 Pro",
    provider: "Google Developer Core",
    inputPricePerM: 1.25,
    outputPricePerM: 3.75,
    latencyMs: 290,
    contextWindow: "2.0M",
    trending: "down",
    lastUpdated: "Just now",
    history: [1.38, 1.35, 1.32, 1.24, 1.28, 1.30, 1.24, 1.25]
  },
  {
    id: "gpt-4o",
    name: "GPT-4o Core Matrix",
    provider: "OpenAI Corp Tier",
    inputPricePerM: 2.50,
    outputPricePerM: 10.00,
    latencyMs: 410,
    contextWindow: "128K",
    trending: "up",
    lastUpdated: "Just now",
    history: [2.35, 2.42, 2.45, 2.40, 2.48, 2.52, 2.47, 2.50]
  },
  {
    id: "claude-sonnet",
    name: "Claude 3.5 Sonnet",
    provider: "Anthropic Research",
    inputPricePerM: 3.00,
    outputPricePerM: 15.00,
    latencyMs: 510,
    contextWindow: "200K",
    trending: "stable",
    lastUpdated: "Just now",
    history: [3.10, 3.05, 3.08, 2.95, 2.98, 3.02, 2.99, 3.00]
  },
  {
    id: "deepseek-v3",
    name: "DeepSeek-V3 Engine",
    provider: "DeepSeek Capital",
    inputPricePerM: 0.14,
    outputPricePerM: 0.28,
    latencyMs: 780,
    contextWindow: "64K",
    trending: "down",
    lastUpdated: "Just now",
    history: [0.18, 0.16, 0.15, 0.14, 0.13, 0.15, 0.13, 0.14]
  }
];

interface LlmPriceTrackerProps {
  onTriggerAlert: (alertText: string) => void;
  onClearAllAlerts: () => void;
  activeSystemAlerts: string[];
}

export default function LlmPriceTracker({ onTriggerAlert, onClearAllAlerts, activeSystemAlerts }: LlmPriceTrackerProps) {
  const [prices, setPrices] = useState<LlmPriceExtended[]>(INITIAL_EXTENDED_PRICES);
  const [selectedModelId, setSelectedModelId] = useState<string>("gemini-flash");
  const [isAutoTickerActive, setIsAutoTickerActive] = useState<boolean>(true);
  const [frequencyMs, setFrequencyMs] = useState<number>(2500);

  const [alerts, setAlerts] = useState<DynamicAlert[]>([
    {
      id: "al-1",
      metricType: "llm_price",
      targetObject: "Gemini 2.5 Flash",
      condition: "above",
      value: 0.08,
      status: "active"
    },
    {
      id: "al-2",
      metricType: "llm_price",
      targetObject: "GPT-4o Core Matrix",
      condition: "below",
      value: 2.45,
      status: "active"
    },
    {
      id: "al-3",
      metricType: "latency",
      targetObject: "Claude 3.5 Sonnet",
      condition: "above",
      value: 550,
      status: "active"
    }
  ]);

  // Form states for creating custom triggers
  const [formTarget, setFormTarget] = useState("Gemini 2.5 Flash");
  const [formMetric, setFormMetric] = useState<"llm_price" | "latency">("llm_price");
  const [formCondition, setFormCondition] = useState<"above" | "below">("above");
  const [formValue, setFormValue] = useState<number>(0.08);

  // Sync default form value based on target model selection to be realistic
  useEffect(() => {
    const selectedModel = prices.find(p => p.name === formTarget);
    if (selectedModel) {
      if (formMetric === "llm_price") {
        setFormValue(Number((selectedModel.inputPricePerM * (formCondition === "above" ? 1.05 : 0.95)).toFixed(3)));
      } else {
        setFormValue(Math.round(selectedModel.latencyMs * (formCondition === "above" ? 1.1 : 0.9)));
      }
    }
  }, [formTarget, formMetric, formCondition]);

  // Stable reference to the alert callback to prevent effect re-runs
  const onTriggerAlertRef = useRef(onTriggerAlert);
  useEffect(() => {
    onTriggerAlertRef.current = onTriggerAlert;
  }, [onTriggerAlert]);

  // Trigger high frequency simulation update
  const runTickerTick = () => {
    setPrices(prevPrices => {
      const updated = prevPrices.map(price => {
        // Volatility adjustment (-8% to +10%)
        const multiplier = 0.92 + Math.random() * 0.18;
        const originalInput = price.inputPricePerM;
        let newInput = Number((originalInput * multiplier).toFixed(3));
        if (newInput <= 0) newInput = 0.005;

        const originalOutput = price.outputPricePerM;
        let newOutput = Number((originalOutput * multiplier).toFixed(2));
        if (newOutput <= 0) newOutput = 0.01;

        // Latency shift (-12% to +15%)
        const latencyMultiplier = 0.88 + Math.random() * 0.27;
        const newLatency = Math.max(20, Math.round(price.latencyMs * latencyMultiplier));

        const trend = newInput > originalInput ? "up" : newInput < originalInput ? "down" : "stable";

        // Rolling history buffer (capped at 14 points)
        const newHistory = [...price.history, newInput];
        if (newHistory.length > 14) {
          newHistory.shift();
        }

        return {
          ...price,
          inputPricePerM: newInput,
          outputPricePerM: newOutput,
          latencyMs: newLatency,
          trending: trend as "up" | "down" | "stable",
          lastUpdated: new Date().toLocaleTimeString(),
          history: newHistory
        };
      });

      return updated;
    });
  };

  // Evaluate active alerts against prices in a safe, standard React effect phase
  useEffect(() => {
    let changed = false;
    const alertMessages: string[] = [];

    const updatedAlerts = alerts.map(al => {
      if (al.status === "triggered") return al;

      const matchedModel = prices.find(p => p.name === al.targetObject);
      if (!matchedModel) return al;

      const currentValue = al.metricType === "llm_price" ? matchedModel.inputPricePerM : matchedModel.latencyMs;
      const isBreached = al.condition === "above"
        ? currentValue > al.value
        : currentValue < al.value;

      if (isBreached) {
        changed = true;
        alertMessages.push(`[ALERT DISCHARGE] ${al.targetObject} ${al.metricType === "llm_price" ? "Price" : "Latency"} currently at ${al.metricType === "llm_price" ? "$" : ""}${currentValue}${al.metricType === "llm_price" ? "" : "ms"} breached configured threshold ${al.condition} ${al.value}!`);
        return {
          ...al,
          status: "triggered" as "triggered",
          triggeredAt: new Date().toLocaleTimeString()
        };
      }
      return al;
    });

    if (changed) {
      setAlerts(updatedAlerts);
      playSirenAlert();
      alertMessages.forEach(msg => {
        onTriggerAlertRef.current(msg);
      });
    }
  }, [prices, alerts]);

  // High-frequency automated ticker loop
  useEffect(() => {
    if (!isAutoTickerActive) return;
    const interval = setInterval(() => {
      runTickerTick();
    }, frequencyMs);
    return () => clearInterval(interval);
  }, [isAutoTickerActive, frequencyMs]);

  // Handle adding a custom alert trigger
  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    playSynthClick();

    const newAlert: DynamicAlert = {
      id: `alert_${Date.now()}`,
      metricType: formMetric,
      targetObject: formTarget,
      condition: formCondition,
      value: formValue,
      status: "active"
    };

    setAlerts(prev => [newAlert, ...prev]);
    playNeonChime();
  };

  const handleDeleteAlert = (id: string) => {
    playLaserSwoosh();
    setAlerts(prev => prev.filter(al => al.id !== id));
  };

  const selectedModel = prices.find(p => p.id === selectedModelId) || prices[0];

  // Helper values to draw SVG Trendline Oscilloscope
  const historyPoints = selectedModel.history;
  const maxVal = Math.max(...historyPoints, 0.1) * 1.15;
  const minVal = Math.min(...historyPoints, 0) * 0.85;
  const drawWidth = 460;
  const drawHeight = 150;
  
  // Map indices to coordinated points
  const pointsString = historyPoints.map((val, idx) => {
    const x = (idx / (historyPoints.length - 1 || 1)) * drawWidth + 20;
    // Map value linearly between min and max
    const y = drawHeight - ((val - minVal) / (maxVal - minVal || 1)) * (drawHeight - 30) - 15;
    return `${x},${y}`;
  }).join(" ");

  // Grab active alerts for the selected model to draw on the visual coordinate system
  const modelAlerts = alerts.filter(al => al.targetObject === selectedModel.name && al.metricType === "llm_price");

  return (
    <div id="vegas_llm_tracker" className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Main Price Index & Holographic Chart Panel */}
        <div className="xl:col-span-3 bento-card-cyan rounded-xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#00f3ff07] to-transparent pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
            <div>
              <span className="text-[9px] text-[#00f3ff] font-mono tracking-widest font-bold uppercase flex items-center gap-1.5 mb-1 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-[#00ff00]"></span>
                Live Telemetry Connection Loop
              </span>
              <h3 className="font-mono text-base font-black text-white uppercase tracking-widest text-shadow-neon flex items-center gap-2">
                <Gauge className="w-5 h-5 text-[#00f3ff]" />
                LLM Pricing Telemetry Index
              </h3>
            </div>
            
            {/* High frequency control deck */}
            <div className="flex flex-wrap items-center gap-3 bg-black/40 p-2 rounded border border-white/5 font-mono text-[10px]">
              <span className="text-gray-500 uppercase">Ticker Autopilot:</span>
              <button
                onClick={() => { playSynthClick(); setIsAutoTickerActive(!isAutoTickerActive); }}
                className={`px-2.5 py-1 rounded transition font-bold uppercase flex items-center gap-1 ${
                  isAutoTickerActive 
                    ? "bg-[#00ff00] text-black shadow-[0_0_8px_rgba(0,255,0,0.35)]" 
                    : "bg-white/5 border border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                {isAutoTickerActive ? (
                  <>
                    <Pause className="w-3 h-3 fill-black" />
                    <span>Active</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-gray-400" />
                    <span>Suspended</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5 border-l border-white/10 pl-3">
                <span className="text-gray-500 uppercase">PULSE SPEED:</span>
                <select
                  value={frequencyMs}
                  onChange={(e) => { playSynthClick(); setFrequencyMs(Number(e.target.value)); }}
                  className="bg-black text-[#00f3ff] text-[10px] focus:outline-none"
                >
                  <option value={1000}>1.0s (HFQ Ticker)</option>
                  <option value={2500}>2.5s (Standard)</option>
                  <option value={5000}>5.0s (Relaxed)</option>
                </select>
              </div>

              <button
                onClick={() => { playSynthClick(); runTickerTick(); }}
                className="ml-2 p-1 text-gray-400 hover:text-white hover:bg-white/5 rounded transition"
                title="Force micro-step volatility tick"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch relative z-10">
            {/* Real-time Pricing Table List */}
            <div className="lg:col-span-3 overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-[11px] text-gray-300">
                <thead>
                  <tr className="border-b border-[#00f3ff]/20 text-gray-400 uppercase text-[9px] tracking-widest bg-white/5">
                    <th className="py-2 px-2.5">Model (Spot Index)</th>
                    <th className="py-2 px-2 text-right">Input/1M</th>
                    <th className="py-2 px-2 text-right">Output/1M</th>
                    <th className="py-2 px-2 text-center">Latency</th>
                    <th className="py-2 px-3 text-right">Trend indicator</th>
                  </tr>
                </thead>
                <tbody>
                  {prices.map((price) => {
                    const isSelected = selectedModelId === price.id;
                    return (
                      <tr 
                        key={price.id} 
                        onClick={() => { playSynthClick(); setSelectedModelId(price.id); }}
                        className={`cursor-pointer border-b border-[#00f3ff]/10 transition duration-150 ${
                          isSelected 
                            ? "bg-[#00f3ff]/10 text-white font-semibold border-l-2 border-[#00f3ff]" 
                            : "hover:bg-white/5 text-gray-400"
                        }`}
                      >
                        <td className="py-2.5 px-2.5">
                          <div className="font-bold text-gray-200">{price.name}</div>
                          <div className="text-[9px] text-gray-500 font-light">{price.provider}</div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-[#00ff00]">
                          ${price.inputPricePerM.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-gray-400">
                          ${price.outputPricePerM.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            price.latencyMs < 300 ? "bg-emerald-950/40 text-[#00ff00]" : "bg-purple-950/40 text-purple-400"
                          }`}>
                            {price.latencyMs}ms
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right text-[10px]">
                          {price.trending === "up" ? (
                            <span className="text-[#ff00ff] inline-flex items-center gap-0.5 font-bold animate-pulse">
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                              SPIKING
                            </span>
                          ) : price.trending === "down" ? (
                            <span className="text-emerald-400 inline-flex items-center gap-0.5 font-bold animate-pulse">
                              <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
                              FALLING
                            </span>
                          ) : (
                            <span className="text-gray-500 font-bold">&#9632; STABLE</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="p-3 bg-[#080812]/50 border border-[#00f3ff]/10 rounded mt-3 font-mono text-[9px] text-gray-400 leading-relaxed">
                <span className="text-[#00f3ff] font-bold block uppercase mb-1">Vegas Weighted Density Rule</span>
                Combined Index Weight = (InputRate * 0.8) + (OutputRate * 0.2). This estimates complex commercial SaaS automation costs inside your operational margins.
              </div>
            </div>

            {/* Interactive Vector Oscilloscope Chart */}
            <div className="lg:col-span-2 bg-[#020205] border border-[#00f3ff]/20 rounded p-4 flex flex-col justify-between relative overflow-hidden h-full min-h-[220px]">
              <div className="absolute inset-0 bg-scanlines opacity-[0.06] pointer-events-none" />
              
              <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2 relative z-10 text-[9px] font-mono">
                <div className="uppercase tracking-wider text-[#00f3ff] font-bold">
                  {selectedModel.name} history scale
                </div>
                <div className="text-gray-500 text-[8px]">
                  Updated {selectedModel.lastUpdated}
                </div>
              </div>

              {/* Vector Grid Container */}
              <div className="relative flex-1 flex items-center justify-center min-h-[140px] z-10">
                <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="neonGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#00f3ff" stopOpacity="0.0" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Horizontal Grid lines */}
                  <line x1="10" y1="20" x2="490" y2="20" stroke="rgba(0, 243, 255, 0.08)" strokeDasharray="3" />
                  <line x1="10" y1="70" x2="490" y2="70" stroke="rgba(0, 243, 255, 0.08)" strokeDasharray="3" />
                  <line x1="10" y1="120" x2="490" y2="120" stroke="rgba(0, 243, 255, 0.08)" strokeDasharray="3" />
                  <line x1="10" y1="170" x2="490" y2="170" stroke="rgba(0, 243, 255, 0.08)" strokeDasharray="3" />

                  {/* Max / Min grid values tag */}
                  <text x="15" y="15" fill="#00f3ff" opacity="0.3" fontSize="8" fontFamily="monospace">MAX: ${maxVal.toFixed(3)}</text>
                  <text x="15" y="195" fill="#00f3ff" opacity="0.3" fontSize="8" fontFamily="monospace">MIN: ${minVal.toFixed(3)}</text>

                  {/* Drew Gradient Fill beneath point polyline */}
                  {historyPoints.length > 1 && (
                    <polygon
                      points={`20,185 ${pointsString} ${ (historyPoints.length - 1) * (drawWidth / (historyPoints.length - 1 || 1)) + 20},185`}
                      fill="url(#neonGlow)"
                    />
                  )}

                  {/* Draw the Polyline trend itself */}
                  {historyPoints.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#00f3ff"
                      strokeWidth="2.5"
                      points={pointsString}
                      filter="url(#glow)"
                    />
                  )}

                  {/* Circular Points markers */}
                  {historyPoints.map((val, idx) => {
                    const x = (idx / (historyPoints.length - 1 || 1)) * drawWidth + 20;
                    const y = drawHeight - ((val - minVal) / (maxVal - minVal || 1)) * (drawHeight - 30) - 15;
                    return (
                      <circle
                        key={idx}
                        cx={x}
                        cy={y}
                        r="3.5"
                        fill="#020205"
                        stroke={idx === historyPoints.length - 1 ? "#ff00ff" : "#00f3ff"}
                        strokeWidth="1.5"
                      />
                    );
                  })}

                  {/* Superimposed dynamic dashed line for model specific armed alerts */}
                  {modelAlerts.map((al, idx) => {
                    if (al.value >= minVal && al.value <= maxVal) {
                      const yPos = drawHeight - ((al.value - minVal) / (maxVal - minVal || 1)) * (drawHeight - 30) - 15;
                      return (
                        <g key={al.id}>
                          <line
                            x1="10"
                            y1={yPos}
                            x2="490"
                            y2={yPos}
                            stroke="#ff00ff"
                            strokeWidth="1"
                            strokeDasharray="4,4"
                            opacity="0.8"
                          />
                          <text x="280" y={yPos - 4} fill="#ff00ff" fontSize="8" opacity="0.75" fontFamily="monospace">
                            ARMED: ${al.value.toFixed(3)} ({al.condition})
                          </text>
                        </g>
                      );
                    }
                    return null;
                  })}
                </svg>
              </div>

              <div className="flex gap-1.5 items-center justify-between font-mono text-[9px] text-gray-500 mt-2">
                <span>Oscilloscope Grid Zoom: Auto</span>
                <span className="text-[#00f3ff] font-bold">COST REGRESSION</span>
                <span>Ticks tracked: {historyPoints.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customizable Alerts Sidebar Configurator */}
        <div className="xl:col-span-1 bento-card-magenta rounded-xl p-6 relative flex flex-col justify-between">
          <div>
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-widest text-[#ff00ff] text-shadow-pink flex items-center gap-2 mb-4">
              <Bell className="w-4 h-4 text-[#ff00ff] animate-pulse" />
              Pulse Alert Triggers
            </h3>

            {/* Custom alert designer form */}
            <form onSubmit={handleCreateAlert} className="space-y-3 bg-black/40 border border-[#ff00ff]/15 rounded p-4 mb-4 font-mono">
              <div className="space-y-1">
                <label className="font-mono text-[9px] text-[#ff00ff] uppercase tracking-wider block">Target Model</label>
                <select 
                  value={formTarget}
                  onChange={(e) => setFormTarget(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff00ff]"
                >
                  {prices.map(p => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-mono text-[9px] text-[#ff00ff] uppercase tracking-wider block mb-1">Metric</label>
                  <select
                    value={formMetric}
                    onChange={(e) => setFormMetric(e.target.value as "llm_price" | "latency")}
                    className="w-full bg-black border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                  >
                    <option value="llm_price">Input Cost</option>
                    <option value="latency">Latency</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[9px] text-[#ff00ff] uppercase tracking-wider block mb-1">Trigger Condition</label>
                  <select
                    value={formCondition}
                    onChange={(e) => setFormCondition(e.target.value as "above" | "below")}
                    className="w-full bg-black border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                  >
                    <option value="above">Above (Inc)</option>
                    <option value="below">Below (Dec)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[9px] text-[#ff00ff] uppercase tracking-wider block">
                  Threshold {formMetric === "llm_price" ? "($ per 1M)" : "(ms)"}
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={formValue}
                  onChange={(e) => setFormValue(parseFloat(e.target.value) || 0)}
                  className="w-full bg-black border border-white/10 rounded px-2 py-1.5 text-xs text-white text-[#ff00ff] font-bold focus:outline-none focus:border-[#ff00ff]"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2 rounded bg-[#ff00ff] hover:bg-[#ff00ff]/90 text-black font-mono text-xs font-bold uppercase tracking-wider transition duration-150"
              >
                + Arm Custom Trigger
              </button>
            </form>
          </div>

          {/* Alert Queue and Status */}
          <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
            <h4 className="font-mono text-[10px] text-gray-400 uppercase tracking-widest border-b border-white/10 pb-1">Armed Nodes ({alerts.length})</h4>
            {alerts.length > 0 ? (
              alerts.map(al => {
                const isTriggered = al.status === "triggered";
                return (
                  <div 
                    key={al.id}
                    className={`flex justify-between items-center p-2 rounded border text-[10px] font-mono transition duration-200 ${
                      isTriggered 
                        ? "bg-red-950/40 border-red-500 text-red-300 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.2)]" 
                        : "bg-black/30 border-white/10 text-gray-400"
                    }`}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="font-bold text-white truncate text-[11px]">{al.targetObject}</div>
                      <div className="uppercase tracking-widest text-[9px] mt-0.5 text-[#ff00ff] flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${isTriggered ? 'bg-red-500' : 'bg-[#00f3ff]'}`}></span>
                        {al.metricType === "llm_price" ? "Price" : "Latency"} {al.condition} {al.value}
                      </div>
                      {isTriggered && al.triggeredAt && (
                        <div className="text-[8px] text-red-400 font-sans mt-0.5">// Fired at {al.triggeredAt}</div>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteAlert(al.id)}
                      className="p-1 rounded text-gray-500 hover:text-white hover:bg-white/5 transition shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-4 font-mono text-[9px] text-gray-600">// No custom triggers armed.</div>
            )}
          </div>
        </div>
      </div>

      {/* Triggered Alarms Banner Drawer (glowing overlay for triggered states) */}
      {activeSystemAlerts.length > 0 && (
        <div className="bg-red-950/40 border border-red-500 rounded-xl p-5 shadow-[0_0_30px_rgba(239,68,68,0.25)] relative overflow-hidden">
          {/* Ambient red pulsator */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent animate-pulse pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div className="flex items-start gap-3">
              <AlertOctagon className="w-6 h-6 text-red-500 shrink-0 animate-bounce" />
              <div>
                <h4 className="font-mono text-sm font-bold text-red-300 uppercase tracking-widest">
                  CRITICAL MODEL TELEMETRY ALERT
                </h4>
                <p className="text-xs text-red-400 mt-1 font-mono">
                  {activeSystemAlerts[activeSystemAlerts.length - 1]}
                </p>
                <div className="text-[10px] text-gray-500 mt-2 font-mono">
                  Total alerts in current stack: {activeSystemAlerts.length}. Neon acoustic dampeners active. Use custom below/above parameters to adjust alarms.
                </div>
              </div>
            </div>
            
            <button
              onClick={onClearAllAlerts}
              className="px-4 py-2 border border-red-400 hover:bg-red-500 hover:text-black font-mono text-[10px] font-bold uppercase tracking-wider text-red-300 rounded transition duration-200 shadow-[0_0_10px_rgba(239,68,68,0.2)]"
            >
              Acknowledge & Clear Alarm Stack
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
