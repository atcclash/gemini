import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase,
  MapPin,
  Cpu,
  TrendingUp,
  Scale,
  Sparkles,
  HelpCircle,
  AlertTriangle,
  Flame,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Plus,
  Trash2,
  Calendar,
  Layers,
  ChevronRight,
  ShieldCheck,
  Compass,
  ArrowRight,
  FileText,
  AlertCircle,
  Info
} from "lucide-react";
import { AnalysisResponse, DecisionSession } from "./types";
import { DECISION_PRESETS } from "./presets";

export default function App() {
  // Input form states
  const [dilemma, setDilemma] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [userPriorities, setUserPriorities] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  // App running states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStepText, setLoadingStepText] = useState("Sanitizing dilemma framing...");
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<AnalysisResponse | null>(null);
  const [viewMode, setViewMode] = useState<"summary" | "comparison" | "swot" | "devilsAdvocate" | "full">("summary");

  // History states
  const [history, setHistory] = useState<DecisionSession[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [saveTitle, setSaveTitle] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Load history from localStorage on mounting
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem("tiebreaker_history_v1");
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Error reading from localStorage:", e);
    }
  }, []);

  // Save history helper
  const saveToHistoryList = (newHistory: DecisionSession[]) => {
    setHistory(newHistory);
    localStorage.setItem("tiebreaker_history_v1", JSON.stringify(newHistory));
  };

  // Preset click handler
  const handleLoadPreset = (presetId: string) => {
    const preset = DECISION_PRESETS.find(p => p.id === presetId);
    if (preset) {
      setDilemma(preset.dilemma);
      setOptionA(preset.optionA);
      setOptionB(preset.optionB);
      setUserPriorities(preset.userPriorities);
      setSelectedPreset(presetId);
      setError(null);
    }
  };

  // Rotating loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnalyzing) {
      const steps = [
        "Aligning decision boundaries...",
        "Identifying non-obvious hidden structural factors...",
        "Synthesizing Head-to-Head Criteria Matrix...",
        "Simulating SWOT opportunities & downside pressures...",
        "Calibrating human cognitive biases (Loss Aversion, Sunk Cost)...",
        "Formulating neutral strategical value profiles...",
        "Compiling multi-dimensional Devil's Advocate challenges...",
        "Finalizing strategic analysis dossier..."
      ];
      let stepIndex = 0;
      interval = setInterval(() => {
        stepIndex = (stepIndex + 1) % steps.length;
        setLoadingStepText(steps[stepIndex]);
      }, 1800);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  // Request strategic deconstruction
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dilemma.trim() || !optionA.trim() || !optionB.trim()) {
      setError("Please fill in the Dilemma, Option A, and Option B to begin deconstruction.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setCurrentResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dilemma,
          optionA,
          optionB,
          userPriorities,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "An unexpected error occurred during deconstruction.");
      }

      setCurrentResult(data);
      setViewMode("summary");
    } catch (err: any) {
      console.error("Analysis Request Failed:", err);
      setError(err.message || "Failed to contact the strategic analysis engine. Verify your configuration.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Trigger manual session saving
  const handleSaveSession = () => {
    if (!currentResult) return;
    const defaultTitle = dilemma.slice(0, 40) + "...";
    setSaveTitle(defaultTitle);
    setShowSaveModal(true);
  };

  // Commit session save
  const commitSaveSession = () => {
    if (!currentResult) return;
    const session: DecisionSession = {
      id: "session_" + Date.now(),
      dilemma,
      optionA,
      optionB,
      userPriorities,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      analysis: currentResult
    };

    const updatedHistory = [session, ...history];
    saveToHistoryList(updatedHistory);
    setActiveHistoryId(session.id);
    setShowSaveModal(false);
  };

  // Load a historic session
  const handleLoadSession = (session: DecisionSession) => {
    setDilemma(session.dilemma);
    setOptionA(session.optionA);
    setOptionB(session.optionB);
    setUserPriorities(session.userPriorities);
    setCurrentResult(session.analysis);
    setActiveHistoryId(session.id);
    setSelectedPreset(null);
    setError(null);
    setViewMode("summary");
  };

  // Delete generic session
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = history.filter(s => s.id !== id);
    saveToHistoryList(filtered);
    if (activeHistoryId === id) {
      setActiveHistoryId(null);
      setCurrentResult(null);
      handleReset();
    }
  };

  // Helper clear form
  const handleReset = () => {
    setDilemma("");
    setOptionA("");
    setOptionB("");
    setUserPriorities("");
    setSelectedPreset(null);
    setCurrentResult(null);
    setActiveHistoryId(null);
    setError(null);
  };

  // Render Preset Icon dynamically
  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "Briefcase": return <Briefcase className="w-5 h-5 text-slate-700" />;
      case "MapPin": return <MapPin className="w-5 h-5 text-slate-700" />;
      case "Cpu": return <Cpu className="w-5 h-5 text-slate-700" />;
      case "TrendingUp": return <TrendingUp className="w-5 h-5 text-slate-700" />;
      default: return <Scale className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased selection:bg-slate-200 selection:text-slate-900">
      
      {/* Header Navigation matching Geometric Balance theme */}
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shadow-xs sticky top-0 z-40">
        <div className="flex items-center gap-3">
          {/* Elegant geometric logo icon */}
          <div className="w-8 h-8 bg-slate-900 flex items-center justify-center relative">
            <div className="w-4 h-0.5 bg-white rotate-45 absolute"></div>
            <div className="w-4 h-0.5 bg-white -rotate-45 absolute"></div>
          </div>
          <span className="font-bold tracking-tight text-xl uppercase font-display text-slate-900 leading-none">
            The Tiebreaker
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-6 text-xs font-semibold uppercase tracking-widest text-slate-400">
          <span className="text-slate-400 font-mono">Decision Support System Only</span>
        </div>

        <div className="text-xs bg-slate-100 px-3 py-1.5 rounded text-slate-600 font-mono border border-slate-200/60">
          v.2.4.0_STRATEGIC
        </div>
      </header>

      {/* Main Grid Workspace Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Strategic workspace controller & history */}
        <aside className="lg:col-span-4 flex flex-col gap-6" id="workspace-sidebar">
          
          {/* Dilemma Informational Header Box */}
          <div className="bg-white border border-slate-200 rounded p-6 shadow-xs flex flex-col gap-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100 rounded-full blur-2xl opacity-40" />
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2 font-mono">
                Current Workspace Mode
              </label>
              <h2 className="text-lg font-medium leading-tight font-display text-slate-900">
                Impartial Strategic Advisor
              </h2>
            </div>
            
            <p className="text-xs text-slate-500 leading-relaxed">
              Designed to de-bias complicated personal and professional trajectories. Input your options to compute non-obvious hidden costs, multi-dimensional score sheets, and targeted devil's advocate rebuttals.
            </p>

            <div className="mt-2 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 font-mono uppercase">
                <span>Impart Rate</span>
                <span className="text-slate-900">100% Impartial</span>
              </div>
              <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5">
                <div className="bg-slate-900 h-1 rounded-full w-full" />
              </div>
            </div>
          </div>

          {/* Quick Scenario Preset Selectors */}
          <div className="bg-white border border-slate-200 rounded p-6 shadow-xs flex flex-col gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2 font-mono">
                Deconstruct Template
              </label>
              <h3 className="text-sm font-bold font-display text-slate-900">
                Scenario Presets
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {DECISION_PRESETS.map((p) => (
                <button
                  key={p.id}
                  id={`preset-${p.id}`}
                  onClick={() => handleLoadPreset(p.id)}
                  className={`group text-left p-3 rounded border text-xs transition-all duration-150 cursor-pointer ${
                    selectedPreset === p.id
                      ? "bg-slate-950 border-slate-950 text-white shadow-xs"
                      : "bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-100/55"
                  }`}
                >
                  <div className="mb-2">
                    <span className={`p-1 bg-white border border-slate-200 rounded inline-block transition-colors group-hover:border-slate-300 ${selectedPreset === p.id ? "invert" : ""}`}>
                      {getPresetIcon(p.iconName)}
                    </span>
                  </div>
                  <p className="font-semibold leading-tight font-display">{p.title}</p>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 font-mono">
                    {p.optionA.split(" (")[0]}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Strategic Archives Sidebar */}
          <div className="bg-white border border-slate-200 rounded p-5 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Layers className="w-4.5 h-4.5 text-slate-500" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-600 font-mono">
                  Dossier Archives ({history.length})
                </h3>
              </div>
              {history.length > 0 && (
                <button
                  id="clear-archives-btn"
                  onClick={() => {
                    if (confirm("Are you sure you want to clear your decision archives? This cannot be undone.")) {
                      saveToHistoryList([]);
                      setCurrentResult(null);
                      handleReset();
                    }
                  }}
                  className="text-[10px] uppercase tracking-wider text-rose-500 hover:text-rose-700 hover:underline font-bold transition-colors font-mono cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="text-center py-6 px-4 border border-dashed border-slate-200 rounded bg-slate-50">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-400" />
                <p className="text-xs font-semibold text-slate-500">No archived analyses found.</p>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Save deconstructed decisions below to preserve them in state</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                {history.map((session) => (
                  <div
                    key={session.id}
                    id={`archive-item-${session.id}`}
                    onClick={() => handleLoadSession(session)}
                    className={`group w-full text-left p-3 rounded border transition-all duration-150 cursor-pointer flex items-start gap-2.5 ${
                      activeHistoryId === session.id
                        ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-white"
                    }`}
                  >
                    <div className="mt-0.5">
                      <div className={`p-1 bg-white border rounded ${activeHistoryId === session.id ? 'invert border-slate-800' : 'border-slate-200 text-slate-400 group-hover:text-slate-600'}`}>
                        <Scale className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-1">
                        <p className="text-xs font-semibold truncate font-display">
                          {session.dilemma}
                        </p>
                        <button
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          className={`p-0.5 rounded transition-colors ${activeHistoryId === session.id ? 'text-slate-400 hover:text-rose-300' : 'text-slate-400 hover:text-rose-600'}`}
                          title="Delete dossier"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-[9px] font-mono tracking-tighter opacity-80">
                        <span className="truncate">{session.optionA.slice(0, 15)} vs {session.optionB.slice(0, 15)}</span>
                        <span>•</span>
                        <span>{session.createdAt}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Side: Main workspace and deconstructor viewer */}
        <main className="lg:col-span-8 flex flex-col gap-6" id="strategic-workspace-main">
          
          {/* The Geometric Dilemma Setup Workspace */}
          <div className="bg-white border border-slate-200 rounded p-6 shadow-xs relative">
            {/* Header style */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-slate-900" />
                <h2 className="text-base font-bold font-display uppercase tracking-wider text-slate-900">
                  Dilemma Input Workspace
                </h2>
              </div>
              <button
                type="button"
                id="reset-form-btn"
                onClick={handleReset}
                className="text-xs font-semibold text-slate-500 hover:text-slate-950 transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Reset Workspace
              </button>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-6">
              
              {/* Dilemma Question Input Block */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="dilemma-input" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono">
                    1. Define the Central Question
                  </label>
                  <span className="text-[10px] text-slate-400">The crucial dilemma causing paralysis</span>
                </div>
                <textarea
                  id="dilemma-input"
                  required
                  rows={2}
                  value={dilemma}
                  onChange={(e) => {
                    setDilemma(e.target.value);
                    setSelectedPreset(null);
                  }}
                  placeholder="Should I accept the volatile early-stage startup role with stock options, or stay with my current established company with strong benefits?"
                  className="w-full bg-slate-50 border border-slate-200 rounded px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-all duration-150 resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Head-to-Head Options inputs in geometric blocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Option A Box */}
                <div className="space-y-1.5 relative">
                  <label htmlFor="optionA-input" className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 block"></span>
                    Option A (Action Option)
                  </label>
                  <input
                    id="optionA-input"
                    type="text"
                    required
                    value={optionA}
                    onChange={(e) => {
                      setOptionA(e.target.value);
                      setSelectedPreset(null);
                    }}
                    placeholder="Accept volatile early-stage startup role"
                    className="w-full bg-slate-50 border border-slate-200 rounded px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-all duration-150"
                  />
                </div>

                {/* Option B Box */}
                <div className="space-y-1.5 relative">
                  <label htmlFor="optionB-input" className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 block"></span>
                    Option B (Status Quo / Counter Option)
                  </label>
                  <input
                    id="optionB-input"
                    type="text"
                    required
                    value={optionB}
                    onChange={(e) => {
                      setOptionB(e.target.value);
                      setSelectedPreset(null);
                    }}
                    placeholder="Stay at secure established company"
                    className="w-full bg-slate-50 border border-slate-200 rounded px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-all duration-150"
                  />
                </div>

              </div>

              {/* Value context text input */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="priorities-input" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono">
                    2. Strategic Context &amp; Priorities (Optional)
                  </label>
                  <span className="text-[10px] text-slate-400">Allows tailoring to specialized human situations</span>
                </div>
                <input
                  id="priorities-input"
                  type="text"
                  value={userPriorities}
                  onChange={(e) => {
                    setUserPriorities(e.target.value);
                    setSelectedPreset(null);
                  }}
                  placeholder="Example: I need capital safety due to a dependent child, but desire leadership autonomy over long term."
                  className="w-full bg-slate-50 border border-slate-200 rounded px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-all duration-150 font-sans"
                />
              </div>

              {/* Strategic analysis action trigger */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  id="analyze-submit-btn"
                  disabled={isAnalyzing}
                  className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-widest rounded shadow-sm hover:shadow transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 cursor-pointer font-display"
                >
                  <Sparkles className="w-4 h-4" />
                  Deconstruct Dilemma &amp; De-Bias Tradeoffs
                </button>
              </div>

            </form>
          </div>

          {/* Loading Strategic Calibration Screen */}
          <AnimatePresence mode="wait">
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white border border-slate-200 rounded p-8 text-center shadow-xs relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-slate-900 animate-pulse" />
                <div className="flex flex-col items-center justify-center py-6">
                  <div className="relative mb-6">
                    <div className="w-14 h-14 border-2 border-slate-200 border-t-slate-900 border-solid rounded-full animate-spin" />
                    <Scale className="w-5 h-5 text-slate-900 absolute inset-0 m-auto" />
                  </div>
                  <h4 className="text-base font-bold tracking-tight font-display text-slate-900 mt-2">
                    Analyzing Dilemma Boundaries...
                  </h4>
                  <div className="bg-slate-100 border border-slate-200 rounded px-4 py-2 mt-4 inline-block font-mono text-xs text-slate-700 tracking-wider uppercase font-semibold">
                    {loadingStepText}
                  </div>
                  <p className="text-xs text-slate-550 mt-4 max-w-md mx-auto leading-relaxed">
                    Analyzing objective parameters, generating custom side-by-side matrices, computing opportunities, and isolating cognitive emotional bias factors.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Message display block */}
          {error && (
            <div className="bg-white border-l-4 border-rose-500 p-5 rounded-r shadow-xs flex items-start gap-4">
              <div className="p-2 bg-rose-50 border border-rose-100 text-rose-600 rounded">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-mono font-bold tracking-widest uppercase text-rose-700">
                  Strategic Error Occurred
                </h4>
                <p className="text-sm text-slate-800 leading-relaxed mt-1 font-medium">{error}</p>
                <p className="text-[11px] text-slate-500 mt-2">
                  Verify that your <strong className="text-slate-700 font-mono">GEMINI_API_KEY</strong> environment variable is defined in the top-right Settings &gt; Secrets menu to authorize content generation.
                </p>
              </div>
            </div>
          )}

          {/* Results Area with Geometric Balance design */}
          {currentResult && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              
              {/* Document Summary bar */}
              <div className="bg-white border border-slate-200 rounded p-6 shadow-xs relative">
                <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
                  <div>
                    <span className="text-[9px] text-slate-700 font-mono tracking-widest uppercase px-2.5 py-1 bg-slate-100 rounded border border-slate-200 font-bold">
                      Dossier Analysis Complete
                    </span>
                    <h2 className="text-xl font-bold tracking-tight font-display text-slate-900 mt-2">
                      Neutral Trade-Off Dossier
                    </h2>
                  </div>
                  
                  <button
                    id="save-dossier-btn"
                    onClick={handleSaveSession}
                    className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2.5 rounded transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    Archive Strategic Report
                  </button>
                </div>

                <div className="bg-slate-50 rounded p-5 border border-slate-200">
                  <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-2">
                    Stated Strategic Dilemma Context:
                  </p>
                  <p className="text-xs italic text-slate-700 font-display leading-relaxed pb-3 border-b border-slate-200 mb-3">
                    &ldquo;{dilemma}&rdquo;
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong className="text-slate-800 uppercase font-mono tracking-wide text-[10px] mr-1 block sm:inline">Executive Summary:</strong> 
                    {currentResult.summary}
                  </p>
                </div>
              </div>

              {/* Geometric Balance Header Tabs Navigation */}
              <div className="bg-white border border-slate-200 p-1 flex flex-wrap gap-1 rounded shadow-xs" id="dossier-tabs">
                
                <button
                  id="tab-summary"
                  onClick={() => setViewMode("summary")}
                  className={`flex-1 min-w-[125px] text-center py-3 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === "summary"
                      ? "bg-slate-900 text-white shadow-xs font-bold"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  Pros, Cons &amp; Hidden
                </button>

                <button
                  id="tab-comparison"
                  onClick={() => setViewMode("comparison")}
                  className={`flex-1 min-w-[125px] text-center py-3 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === "comparison"
                      ? "bg-slate-900 text-white shadow-xs font-bold"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  Comparison Table
                </button>

                <button
                  id="tab-swot"
                  onClick={() => setViewMode("swot")}
                  className={`flex-1 min-w-[125px] text-center py-3 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === "swot"
                      ? "bg-slate-900 text-white shadow-xs font-bold"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  SWOT Analysis
                </button>

                <button
                  id="tab-devils"
                  onClick={() => setViewMode("devilsAdvocate")}
                  className={`flex-1 min-w-[125px] text-center py-3 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === "devilsAdvocate"
                      ? "bg-rose-600 text-white shadow-xs font-bold"
                      : "text-rose-600 border border-rose-100 hover:bg-rose-50"
                  }`}
                >
                  Devil&apos;s Advocate
                </button>

                <button
                  id="tab-full"
                  onClick={() => setViewMode("full")}
                  className={`flex-1 min-w-[110px] text-center py-3 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    viewMode === "full"
                      ? "bg-slate-950 text-white border border-slate-900 font-bold"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  Full Dossier
                </button>

              </div>

              {/* Concrete Theme outputs */}
              <div className="space-y-6">

                {/* Framework 1: Pros & Cons lists */}
                {(viewMode === "summary" || viewMode === "full") && (
                  <div className="bg-white border border-slate-200 rounded p-6 shadow-xs space-y-6" id="view-pros-cons">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Scale className="w-4.5 h-4.5 text-slate-800" />
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 font-mono">
                        Pros &amp; Cons Lists
                      </h3>
                      <span className="text-[10px] uppercase font-mono tracking-wider ml-auto text-slate-400 font-semibold bg-slate-50 px-2 py-0.5 border border-slate-100 rounded">
                        Framework 1
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Option A list */}
                      <div className="bg-white border border-slate-200 rounded p-5 relative flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-150">
                            <span className="text-[10px] font-mono leading-none px-2 py-1 bg-slate-900 text-white font-bold uppercase">
                              Option A
                            </span>
                            <h4 className="text-sm font-semibold text-slate-900 font-display">{optionA}</h4>
                          </div>

                          <div className="space-y-4">
                            {/* Pros list */}
                            <div className="space-y-2">
                              <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> High Advantages
                              </span>
                              <ul className="text-xs text-slate-650 space-y-2 list-disc list-inside pl-1 leading-relaxed">
                                {currentResult.prosConsA.pros.map((pro, index) => (
                                  <li key={index} className="pl-0.5">{pro}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Cons list */}
                            <div className="space-y-2 pt-3 border-t border-slate-100">
                              <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-rose-700 flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5 text-rose-500" /> Core Disadvantages
                              </span>
                              <ul className="text-xs text-slate-650 space-y-2 list-disc list-inside pl-1 leading-relaxed">
                                {currentResult.prosConsA.cons.map((con, index) => (
                                  <li key={index} className="pl-0.5">{con}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        {/* Option A Hidden Factors with Geometric Yellow Theme */}
                        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-4 mt-6">
                          <div className="flex items-center gap-2 mb-2 text-amber-800">
                            <HelpCircle className="w-4 h-4 flex-shrink-0" />
                            <h5 className="text-[10px] font-bold uppercase tracking-wider font-mono">
                              Hidden Strategic Factors
                            </h5>
                          </div>
                          <ul className="text-xs text-amber-950 space-y-1.5 list-disc list-inside pl-0.5 leading-relaxed">
                            {currentResult.prosConsA.hiddenFactors.map((fact, index) => (
                              <li key={index} className="pl-0.5 font-sans">{fact}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Option B list */}
                      <div className="bg-white border border-slate-200 rounded p-5 relative flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-150">
                            <span className="text-[10px] font-mono leading-none px-2 py-1 bg-slate-900 text-white font-bold uppercase">
                              Option B
                            </span>
                            <h4 className="text-sm font-semibold text-slate-900 font-display">{optionB}</h4>
                          </div>

                          <div className="space-y-4">
                            {/* Pros list */}
                            <div className="space-y-2">
                              <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> High Advantages
                              </span>
                              <ul className="text-xs text-slate-650 space-y-2 list-disc list-inside pl-1 leading-relaxed">
                                {currentResult.prosConsB.pros.map((pro, index) => (
                                  <li key={index} className="pl-0.5">{pro}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Cons list */}
                            <div className="space-y-2 pt-3 border-t border-slate-100">
                              <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-rose-700 flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5 text-rose-500" /> Core Disadvantages
                              </span>
                              <ul className="text-xs text-slate-650 space-y-2 list-disc list-inside pl-1 leading-relaxed">
                                {currentResult.prosConsB.cons.map((con, index) => (
                                  <li key={index} className="pl-0.5">{con}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        {/* Option B Hidden Factors */}
                        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded p-4 mt-6">
                          <div className="flex items-center gap-2 mb-2 text-amber-800">
                            <HelpCircle className="w-4 h-4 flex-shrink-0" />
                            <h5 className="text-[10px] font-bold uppercase tracking-wider font-mono">
                              Hidden Strategic Factors
                            </h5>
                          </div>
                          <ul className="text-xs text-amber-950 space-y-1.5 list-disc list-inside pl-0.5 leading-relaxed">
                            {currentResult.prosConsB.hiddenFactors.map((fact, index) => (
                              <li key={index} className="pl-0.5 font-sans">{fact}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* Framework 2: The Geometric Table Matrix */}
                {(viewMode === "comparison" || viewMode === "full") && (
                  <div className="bg-white border border-slate-200 rounded p-6 shadow-xs space-y-6" id="view-comparison-table">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <Compass className="w-4.5 h-4.5 text-slate-900" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 font-mono">
                          Comparison Matrix
                        </h3>
                      </div>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold bg-slate-50 px-2 py-0.5 border border-slate-100 rounded">
                        Framework 2
                      </span>
                    </div>

                    {/* Table Render */}
                    <div className="overflow-x-auto border border-slate-200 rounded bg-white">
                      <table className="w-full text-left text-sm border-collapse min-w-[550px]">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-mono tracking-wider uppercase text-slate-500">
                            <th className="px-5 py-3 font-semibold w-1/4">Feature</th>
                            <th className="px-5 py-3 font-semibold text-slate-800">Option A: {optionA.slice(0, 30)}...</th>
                            <th className="px-5 py-3 font-semibold text-slate-800">Option B: {optionB.slice(0, 30)}...</th>
                          </tr>
                        </thead>
                        <tbody className="text-slate-700 divide-y divide-slate-100">
                          {currentResult.comparisonTable.map((row, index) => (
                            <React.Fragment key={index}>
                              {/* Standard feature content row */}
                              <tr className="hover:bg-slate-50/50">
                                <td className="px-5 py-4 font-semibold text-slate-900 bg-slate-50/30 text-xs">
                                  {row.featureName}
                                </td>
                                <td className="px-5 py-4 text-xs text-slate-600 leading-relaxed font-sans">
                                  {row.optionAValue}
                                </td>
                                <td className="px-5 py-4 text-xs text-slate-600 leading-relaxed font-sans">
                                  {row.optionBValue}
                                </td>
                              </tr>
                              {/* Integrated relative indices scores row with Geometric layout style */}
                              <tr className="bg-slate-50/20 text-[11px]">
                                <td className="px-5 py-2 text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                                  Relative Indices Score
                                </td>
                                <td className="px-5 py-2">
                                  <div className="flex items-center gap-3">
                                    <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                      <div 
                                        className="bg-indigo-600 h-full rounded-full"
                                        style={{ width: `${row.optionAScore * 10}%` }}
                                      />
                                    </div>
                                    <span className="font-mono text-indigo-700 font-bold whitespace-nowrap">{row.optionAScore}/10</span>
                                  </div>
                                </td>
                                <td className="px-5 py-2">
                                  <div className="flex items-center gap-3">
                                    <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                      <div 
                                        className="bg-emerald-600 h-full rounded-full"
                                        style={{ width: `${row.optionBScore * 10}%` }}
                                      />
                                    </div>
                                    <span className="font-mono text-emerald-700 font-bold whitespace-nowrap">{row.optionBScore}/10</span>
                                  </div>
                                </td>
                              </tr>
                            </React.Fragment>
                          ))}

                          {/* Distinctive high contrast summary scores row matching Geometric Balance */}
                          <tr className="bg-slate-900 text-white font-display border-t border-slate-900">
                            <td className="px-6 py-5 font-bold uppercase text-[10px] tracking-widest text-[#fff]">
                              Tiebreaker Recommendation
                            </td>
                            <td className="px-6 py-5">
                              <div className="space-y-0.5">
                                <div className="text-[10px] uppercase font-mono tracking-widest text-slate-450">Composite Weight Score</div>
                                <div className="font-mono text-lg font-bold">
                                  {Math.round(currentResult.comparisonTable.reduce((acc, curr) => acc + curr.optionAScore, 0) / currentResult.comparisonTable.length * 10) / 10} / 10
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5">
                              <div className="space-y-0.5">
                                <div className="text-[10px] uppercase font-mono tracking-widest text-slate-450">Composite Weight Score</div>
                                <div className="font-mono text-lg font-bold text-slate-350">
                                  {Math.round(currentResult.comparisonTable.reduce((acc, curr) => acc + curr.optionBScore, 0) / currentResult.comparisonTable.length * 10) / 10} / 10
                                </div>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Integrated Impartial Resolution details */}
                    <div className="bg-slate-100 border border-slate-200 rounded p-5 relative overflow-hidden">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-slate-900 text-white rounded">
                          <Scale className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 flex-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-slate-500 block">
                            Neutral Balance Assessment
                          </span>
                          <p className="text-xs text-slate-700 leading-relaxed font-sans">
                            {currentResult.neutralVerdict}
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* Framework 3: SWOT Quadrant maps */}
                {(viewMode === "swot" || viewMode === "full") && (
                  <div className="bg-white border border-slate-200 rounded p-6 shadow-xs space-y-6" id="view-swot-quadrants">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4.5 h-4.5 text-slate-900" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 font-mono">
                          SWOT Analyses Mapped
                        </h3>
                      </div>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold bg-slate-50 px-2 py-0.5 border border-slate-100 rounded">
                        Framework 3
                      </span>
                    </div>

                    <div className="space-y-8">
                      
                      {/* Option A SWOT quadrant block */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 bg-slate-900 block rounded-none rotate-45" />
                          <h4 className="text-xs font-bold uppercase tracking-widest font-mono text-slate-700">
                            Option A Strategy: {optionA}
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Strengths */}
                          <div className="bg-emerald-55/15 border border-emerald-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-2 font-mono tracking-wider">
                              [S] Internal Strengths
                            </span>
                            <ul className="text-xs list-disc list-inside text-emerald-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotA.strengths.map((str, i) => (
                                <li key={i}>{str}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Weaknesses */}
                          <div className="bg-amber-55/15 border border-amber-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-amber-800 uppercase block mb-2 font-mono tracking-wider">
                              [W] Internal Weaknesses
                            </span>
                            <ul className="text-xs list-disc list-inside text-amber-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotA.weaknesses.map((weak, i) => (
                                <li key={i}>{weak}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Opportunities */}
                          <div className="bg-blue-55/15 border border-blue-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-blue-800 uppercase block mb-2 font-mono tracking-wider">
                              [O] External Opportunities
                            </span>
                            <ul className="text-xs list-disc list-inside text-blue-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotA.opportunities.map((opp, i) => (
                                <li key={i}>{opp}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Threats */}
                          <div className="bg-rose-55/15 border border-rose-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-rose-800 uppercase block mb-2 font-mono tracking-wider">
                              [T] External Threats &amp; Risks
                            </span>
                            <ul className="text-xs list-disc list-inside text-rose-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotA.threats.map((thr, i) => (
                                <li key={i}>{thr}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Option B SWOT quadrant block */}
                      <div className="space-y-3 pt-6 border-t border-slate-200">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 bg-slate-900 block rounded-none rotate-45" />
                          <h4 className="text-xs font-bold uppercase tracking-widest font-mono text-slate-700">
                            Option B Strategy: {optionB}
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Strengths */}
                          <div className="bg-emerald-55/15 border border-emerald-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-2 font-mono tracking-wider">
                              [S] Internal Strengths
                            </span>
                            <ul className="text-xs list-disc list-inside text-emerald-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotB.strengths.map((str, i) => (
                                <li key={i}>{str}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Weaknesses */}
                          <div className="bg-amber-55/15 border border-amber-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-amber-800 uppercase block mb-2 font-mono tracking-wider">
                              [W] Internal Weaknesses
                            </span>
                            <ul className="text-xs list-disc list-inside text-amber-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotB.weaknesses.map((weak, i) => (
                                <li key={i}>{weak}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Opportunities */}
                          <div className="bg-blue-55/15 border border-blue-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-blue-800 uppercase block mb-2 font-mono tracking-wider">
                              [O] External Opportunities
                            </span>
                            <ul className="text-xs list-disc list-inside text-blue-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotB.opportunities.map((opp, i) => (
                                <li key={i}>{opp}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Threats */}
                          <div className="bg-rose-55/15 border border-rose-100 p-5 rounded">
                            <span className="text-[10px] font-bold text-rose-800 uppercase block mb-2 font-mono tracking-wider">
                              [T] External Threats &amp; Risks
                            </span>
                            <ul className="text-xs list-disc list-inside text-rose-950 space-y-1.5 leading-relaxed pl-0.5">
                              {currentResult.swotB.threats.map((thr, i) => (
                                <li key={i}>{thr}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* Framework 4: The Devil's Advocate high-contrast footers */}
                {(viewMode === "devilsAdvocate" || viewMode === "full") && (
                  <div className="bg-slate-900 text-white rounded p-6 shadow-md relative overflow-hidden flex flex-col md:flex-row items-start gap-8" id="view-devils-advocate">
                    {/* Visual Warning indicator element */}
                    <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center border-2 border-rose-500 rounded bg-rose-500/10">
                      <span className="text-rose-500 font-bold text-2xl">!</span>
                    </div>

                    <div className="flex-1 space-y-4">
                      <div>
                        <h5 className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-500 mb-1">
                          The Devil&apos;s Advocate (De-Bias Challenge)
                        </h5>
                        
                        <div className="mt-3 bg-slate-800 border border-slate-700/60 p-4 rounded text-xs leading-relaxed max-w-4xl">
                          <p className="text-rose-400 font-mono uppercase tracking-wider text-[9px] mb-1 font-semibold">
                            Primary Cognitive Bias Profile Detected:
                          </p>
                          <p className="font-bold text-sm text-white font-display mb-2">
                            {currentResult.devilsAdvocate.commonBiasDetected}
                          </p>
                        </div>
                      </div>

                      {/* Side-by-Side confrontation panels */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        
                        <div className="bg-slate-800/45 p-4.5 rounded border border-slate-700/40">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-bold">
                            Challenging Option A Rationalization
                          </span>
                          <p className="text-[13px] text-slate-300 leading-relaxed font-display italic mt-2">
                            &ldquo;{currentResult.devilsAdvocate.challengeToOptionA}&ldquo;
                          </p>
                        </div>

                        <div className="bg-slate-800/45 p-4.5 rounded border border-slate-700/40">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-bold">
                            Challenging Option B Rationalization
                          </span>
                          <p className="text-[13px] text-slate-300 leading-relaxed font-display italic mt-2">
                            &ldquo;{currentResult.devilsAdvocate.challengeToOptionB}&ldquo;
                          </p>
                        </div>

                      </div>

                      {/* Piercing calibration queries */}
                      <div className="bg-slate-950 p-4 rounded border border-slate-800 mt-4">
                        <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 block font-bold mb-2">
                          Piercing Calibration Reflection Checklist
                        </span>
                        <div className="space-y-3 pl-1">
                          {currentResult.devilsAdvocate.rebuttalSelfReflectionQuestions.map((q, idx) => (
                            <div key={idx} className="flex gap-2.5">
                              <span className="text-amber-500 font-mono font-bold text-xs">{idx + 1}.</span>
                              <p className="text-xs text-slate-200 leading-relaxed font-medium">{q}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>

            </motion.div>
          )}

          {/* Quick-Guide Static Tutorial Card when empty */}
          {!currentResult && !isAnalyzing && (
            <div className="bg-white border border-slate-200 rounded p-6 shadow-xs flex gap-4 items-start" id="welcome-dossier-card">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded text-slate-600">
                <Compass className="w-6 h-6 flex-shrink-0" />
              </div>
              <div className="space-y-1.5 flex-1">
                <h4 className="text-xs uppercase tracking-wider font-bold text-slate-900 font-mono">
                  Prerequisites &amp; Operation Guidelines
                </h4>
                <p className="text-xs leading-relaxed text-slate-500">
                  Select one of our balanced template scenarios from the sidebar, or specify your own strategic dilemma in the workspace. The decision model uses natural language constraints to output multiple strategic frameworks, highlights non-obvious emotional trade-offs, and scores key metrics.
                </p>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Save name modal template */}
      <AnimatePresence>
        {showSaveModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-white border border-slate-200 rounded p-6 max-w-sm w-full shadow-lg space-y-4"
              id="save-report-modal"
            >
              <div>
                <h3 className="text-base font-bold font-display text-slate-900 uppercase tracking-wide">
                  Archive strategic report
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Name this deconstructed dossier to recall it dynamically from your archives on the left sidebar anytime.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="save-title-input" className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 block">
                  Archive Name
                </label>
                <input
                  id="save-title-input"
                  type="text"
                  required
                  value={saveTitle}
                  onChange={(e) => setSaveTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="e.g. Corporate vs Startup Pivot"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  id="cancel-save-btn"
                  onClick={() => setShowSaveModal(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 px-4 py-2 rounded border border-slate-200 bg-slate-50 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="confirm-save-btn"
                  onClick={commitSaveSession}
                  className="text-xs bg-slate-900 text-white hover:bg-slate-800 font-bold px-4 py-2 rounded transition-all cursor-pointer"
                >
                  Confirm Archive
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
