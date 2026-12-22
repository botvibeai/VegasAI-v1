import React, { useState, useEffect } from "react";
import LlmPriceTracker from "./components/LlmPriceTracker";
import MetricShowcase from "./components/MetricShowcase";
import SheetsLoader from "./components/SheetsLoader";
import KoralChatbot from "./components/KoralChatbot";
import DocsAndFaq from "./components/DocsAndFaq";
import { 
  Sparkles, Sliders, Cpu, Database, Bell, Volume2, VolumeX, 
  Terminal, ShieldCheck, Mail, ArrowRightLeft, FileText, Wifi, HelpCircle
} from "lucide-react";
import { 
  playSynthClick, playNeonChime, playLaserSwoosh, playSirenAlert 
} from "./components/AudioEngine";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "metrics" | "sheets" | "chat" | "docs">("dashboard");
  const [alertStack, setAlertStack] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentUtcTime, setCurrentUtcTime] = useState("");
  const [preloadedChatQuery, setPreloadedChatQuery] = useState("");
  const userEmail = "botvibeceo@gmail.com";

  const handleAskChatbot = (query: string) => {
    setPreloadedChatQuery(query);
    setActiveTab("chat");
  };

  // Feed UTC clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentUtcTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Soft startup chime
  useEffect(() => {
    if (soundEnabled) {
      setTimeout(() => {
        playNeonChime();
      }, 1000);
    }
  }, []);

  const handleTabChange = (tab: typeof activeTab) => {
    if (soundEnabled) {
      playSynthClick();
    }
    setActiveTab(tab);
  };

  const triggerAlertFn = (alertText: string) => {
    setAlertStack(prev => [...prev, alertText]);
    if (soundEnabled) {
      playSirenAlert();
    }
  };

  const clearAlertStack = () => {
    if (soundEnabled) {
      playLaserSwoosh();
    }
    setAlertStack([]);
  };

  const toggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    if (nextState) {
      setTimeout(() => playSynthClick(), 100);
    }
  };

  return (
    <div className="min-h-screen bg-[#020204] text-[#e0e0e0] font-sans relative overflow-x-hidden p-0 m-0 leading-relaxed transition-all duration-300">
      
      {/* Holographic background layouts */}
      <div className="absolute inset-0 bg-scanlines opacity-[0.08] pointer-events-none z-10" />
      <div className="absolute inset-0 hologram-grid pointer-events-none opacity-40 z-0" />
      
      {/* Floating Laser Scanning Line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00f3ff] to-transparent shadow-[0_0_15px_#00f3ff] pointer-events-none animate-[scannerLaser_8s_ease-in-out_infinite] opacity-50 z-20" />
      
      {/* Glow backgrounds */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[50%] rounded-full bg-gradient-radial from-[#ff00ff]/10 via-transparent to-transparent pointer-events-none blur-3xl" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[50%] rounded-full bg-gradient-radial from-[#00f3ff]/10 via-transparent to-transparent pointer-events-none blur-3xl" />

      {/* Primary Wrapper */}
      <div className="w-full max-w-7xl mx-auto px-4 py-6 relative z-10 space-y-6">
        
        {/* UPPER STRIP - TELEMETRY BRANDING */}
        <header className="flex flex-col md:flex-row items-center justify-between border-b border-[#00f3ff22] pb-4 gap-4 bg-[#05050a] p-4 rounded-xl">
          
          {/* Vegas Glow Logo header */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-black border border-[#ff00ff]/40 flex items-center justify-center relative group overflow-hidden shadow-neon-pink">
              {/* Laser line inside logo */}
              <div className="absolute inset-x-0 h-[1px] bg-[#ff00ff] top-1/2 animate-pulse" />
              <Terminal className="w-6 h-6 text-[#ff00ff] relative z-10 group-hover:scale-110 transition duration-200" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-mono text-xl sm:text-2xl font-black tracking-[0.2em] text-white select-none whitespace-nowrap bg-clip-text">
                  VEGAS<span className="text-[#ff00ff] animate-pulse">.</span>AI
                </h1>
                <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#00f3ff]/10 border border-[#00f3ff]/30 text-[#00f3ff] font-mono tracking-widest font-bold">
                  SaaS V2.6
                </span>
                <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#bf5af2]/10 border border-[#bf5af2]/30 text-[#ff00ff] font-mono tracking-widest font-bold">
                  GEMINI 3.5 FLASH
                </span>
              </div>
              <p className="text-[10px] font-mono tracking-wider text-gray-500 uppercase mt-0.5">
                Predictive Intelligence Terminal & Copywriter Node
              </p>
            </div>
          </div>

          {/* Right Metrics Panel */}
          <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] text-gray-400">
            {/* Active User session details */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-[#00f3ff22] rounded text-gray-300">
              <Mail className="w-3.5 h-3.5 text-[#00f3ff]" />
              <span className="text-gray-300">{userEmail}</span>
            </div>

            {/* Simulated server status node */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-[#00ff0022] rounded">
              <Wifi className="w-3.5 h-3.5 text-[#00ff00] animate-pulse" />
              <span className="text-[#00ff00] font-bold">SYNCED</span>
            </div>

            {/* Time slot indicator */}
            <div className="px-3 py-1.5 bg-[#05050a] border border-[#00f3ff22] rounded text-shadow-neon text-white font-mono">
              ⏰ {currentUtcTime || "Syncing Chronos..."}
            </div>

            {/* Synth Sound Button */}
            <button
              onClick={toggleSound}
              className={`p-2 rounded border transition duration-150 ${
                soundEnabled 
                  ? "bg-[#ff00ff]/15 border-[#ff00ff]/40 text-[#ff00ff] shadow-[0_0_10px_rgba(255,0,255,0.15)]" 
                  : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
              }`}
              title={soundEnabled ? "Disable UI Synthesizer" : "Enable UI Synthesizer"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

        </header>

        {/* GLOWING HERO INTRO PORTAL - Styled like the prediction block */}
        <div className="rounded-xl border border-[#ff00ff33] bg-[#05050a] p-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-[#ff00ff0a] to-transparent pointer-events-none" />
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#ff00ff05] blur-[100px] rounded-full pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-xs text-[#00f3ff] font-bold tracking-widest uppercase flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#ff00ff] animate-spin-slow" />
                Vegas High-Velocity Trading & Copystore Engine
              </span>
              <h2 className="font-sans text-xl sm:text-2xl font-light tracking-tight text-white uppercase">
                MARKET <span className="font-black text-[#ff00ff] text-shadow-pink">TRENDS</span> & ADVERTISING
              </h2>
              <p className="text-sm text-gray-400 leading-relaxed">
                Connect your spreadsheets, configure real-time LLM cost alerts, audit metric sparklines of your portfolio SaaS apps, and leverage our integrated KORAL-9 chatbot counselor to design customized market tactics.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <button
                onClick={() => handleTabChange("sheets")}
                className="px-6 py-3 bg-[#ff00ff] hover:bg-[#ff00ff]/95 text-black font-mono text-xs font-bold uppercase tracking-wider rounded transition duration-200 shadow-[0_0_15px_rgba(255,0,255,0.3)] hover:shadow-[0_0_25px_#ff00ff]"
              >
                📝 Launch AI Copywriter
              </button>
              <button
                onClick={() => handleTabChange("docs")}
                className="px-6 py-3 bg-[#05050a] border border-[#00f3ff44] hover:border-[#00f3ff] text-gray-300 hover:text-[#00f3ff] font-mono text-xs font-bold uppercase tracking-wider rounded transition duration-150"
              >
                📖 View Technical Docs
              </button>
            </div>
          </div>
        </div>

        {/* PRIMARY COMPONENT NAVIGATION CARDS */}
        <div className="flex flex-wrap gap-2 border-b border-[#00f3ff22] pb-2">
          {[
            { id: "dashboard", label: "📟 Tracker & Alert Index", count: alertStack.length ? `[${alertStack.length}]` : "" },
            { id: "metrics", label: "📊 Interactive App Metrics", count: "" },
            { id: "sheets", label: "🔌 Google Sheets Sync Node", count: "AI" },
            { id: "chat", label: "🤖 KORAL-9 Copilot Chat", count: "" },
            { id: "docs", label: "📚 Docs & Accordion FAQ", count: "FAQ" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as any)}
              className={`px-5 py-3 font-mono text-xs tracking-wider uppercase transition-all duration-300 rounded-t border-x border-t ${
                activeTab === tab.id
                  ? "bg-[#080812] border-[#00f3ff44] text-[#00f3ff] shadow-[0_-5px_15px_rgba(0,243,255,0.1)] text-shadow-neon font-semibold"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count && (
                <span className="ml-1.5 px-1 py-0.5 rounded bg-red-950/40 text-[#ff00ff] font-bold text-[9px] border border-[#ff00ff]/30 animate-pulse">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ACTIVE MODULE CONTAINER VIEW */}
        <main className="bg-[#05050a] border border-[#00f3ff22] rounded-xl p-6 relative overflow-hidden transition-all duration-500 shadow-2xl">
          
          {/* Active alerts warnings strip if they exist */}
          {alertStack.length > 0 && activeTab !== "dashboard" && (
            <div className="mb-4 bg-[#05050a] border border-[#ff0000]/40 rounded p-3 flex items-center justify-between font-mono text-xs text-red-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#ff0000] rounded-full animate-ping" />
                <span>[TELEMETRY BREACH ALERT ACTIVE] {alertStack[alertStack.length - 1]}</span>
              </div>
              <button 
                onClick={() => handleTabChange("dashboard")}
                className="underline text-red-400 hover:text-white"
              >
                Inspect Alert Center
              </button>
            </div>
          )}

          {activeTab === "dashboard" && (
            <LlmPriceTracker 
              onTriggerAlert={triggerAlertFn}
              onClearAllAlerts={clearAlertStack}
              activeSystemAlerts={alertStack}
            />
          )}

          {activeTab === "metrics" && (
            <MetricShowcase />
          )}

          {activeTab === "sheets" && (
            <SheetsLoader 
              onTriggerAlert={triggerAlertFn}
            />
          )}

          {activeTab === "chat" && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Quick instructions widget */}
              <div className="lg:col-span-1 space-y-4">
                <div className="border border-[#00f3ff44] bg-[#080812] rounded p-5 space-y-3 font-sans text-xs">
                  <h4 className="font-mono text-[#ff00ff] font-bold uppercase block text-[10px]">Copilot Directives</h4>
                  <p className="text-gray-400 leading-relaxed">
                    KORAL-9 is synchronized server-side to coordinate complex strategic market lookups. You can query her for:
                  </p>
                  <ul className="space-y-1.5 font-mono text-[10px] text-gray-500">
                    <li className="text-neutral-300">• Optimal portfolio weight</li>
                    <li className="text-neutral-300">• Setting Sheets CSV hooks</li>
                    <li className="text-neutral-300">• Token pricing index shift</li>
                  </ul>
                </div>

                <div className="bg-black border border-[#ff00ff22] rounded p-4 font-mono text-[9px] text-gray-400 leading-relaxed">
                  <span className="font-bold text-white block uppercase mb-1">Telemetry Status</span>
                  Model: <span className="text-[#ff00ff]">gemini-3.5-flash</span><br />
                  Endpoint: <span className="text-[#00f3ff]">/api/gemini/chat</span><br />
                  Secure Protocol: <span className="text-[#00ff00]">TLS SECURE V2</span>
                </div>
              </div>

              {/* Chat Thread */}
              <div className="lg:col-span-3">
                <KoralChatbot 
                  userEmail={userEmail} 
                  preloadedQuery={preloadedChatQuery}
                  clearPreloadedQuery={() => setPreloadedChatQuery("")}
                />
              </div>
            </div>
          )}

          {activeTab === "docs" && (
            <DocsAndFaq onAskChatbot={handleAskChatbot} />
          )}

        </main>

        {/* BOTTOM METRICS ADVERTISING FOOTER */}
        <footer className="border-t border-[#00f3ff22] pt-6 flex flex-col md:flex-row items-center justify-between text-gray-500 font-mono text-[10px] gap-4">
          <div>
            © 2026 VEGAS.AI Markets Node. Full-Stack Container Security System Active.
          </div>
          <div className="flex gap-4">
            <span className="text-gray-500">Node Status: <span className="text-[#00ff00] font-bold">ONLINE</span></span>
            <span className="text-gray-500">Telemetry Feed: <span className="text-[#00f3ff]">CONNECTED</span></span>
            <span className="text-gray-500">Platform Owner Scope: <span className="text-[#ff00ff]">{userEmail}</span></span>
          </div>
        </footer>

      </div>
    </div>
  );
}
