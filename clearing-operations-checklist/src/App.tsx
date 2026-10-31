/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { DailyChecklist, ChecklistTemplateItem, ChecklistItem, AuditLogEntry } from "./types";
import { DEFAULT_TEMPLATE_ITEMS, AVAILABLE_CATEGORIES } from "./data/defaultTemplates";
import ChecklistTable from "./components/ChecklistTable";
import ChecklistHistory from "./components/ChecklistHistory";
import ManagerSignOff from "./components/ManagerSignOff";
import TemplateManager from "./components/TemplateManager";
import {
  Briefcase,
  Layers,
  FileSpreadsheet,
  Terminal,
  Activity,
  History,
  Info,
  Clock,
  Globe,
  Share2,
  Printer,
  FileJson
} from "lucide-react";

export default function App() {
  // -----------------------------------------
  // 1. Core State
  // -----------------------------------------
  const [templateItems, setTemplateItems] = useState<ChecklistTemplateItem[]>([]);
  const [history, setHistory] = useState<DailyChecklist[]>([]);
  const [activeDayId, setActiveDayId] = useState<string>("");
  const [currentOperator, setCurrentOperator] = useState<string>("Operations Desk");
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [utcClock, setUtcClock] = useState<string>("");

  // -----------------------------------------
  // 2. Load / Save Local Storage & Seed Initial Day
  // -----------------------------------------
  useEffect(() => {
    // A. Load Master Templates
    const savedTemplates = localStorage.getItem("ib_ops_templates");
    let initialTemplates: ChecklistTemplateItem[] = [];
    if (savedTemplates) {
      try {
        initialTemplates = JSON.parse(savedTemplates);
      } catch (e) {
        initialTemplates = DEFAULT_TEMPLATE_ITEMS;
      }
    } else {
      initialTemplates = DEFAULT_TEMPLATE_ITEMS;
      localStorage.setItem("ib_ops_templates", JSON.stringify(DEFAULT_TEMPLATE_ITEMS));
    }
    setTemplateItems(initialTemplates);

    // B. Load Current Operator Card override
    const savedOperator = localStorage.getItem("ib_ops_operator");
    if (savedOperator) {
      setCurrentOperator(savedOperator);
    }

    // C. Load Audit Logs
    const savedLogs = localStorage.getItem("ib_ops_audit_logs");
    if (savedLogs) {
      try { setAuditLogs(JSON.parse(savedLogs)); } catch (_) {}
    }

    // D. Load History
    const savedHistory = localStorage.getItem("ib_ops_history");
    let loadedHistory: DailyChecklist[] = [];
    if (savedHistory) {
      try {
        loadedHistory = JSON.parse(savedHistory);
      } catch (_) {
        loadedHistory = [];
      }
    }

    // If history is empty, seed "Today"'s run as the initial run
    if (loadedHistory.length === 0) {
      const todayString = getLocalDateStringString();
      const initialDay: DailyChecklist = {
        id: todayString,
        dateString: formatDateFriendly(todayString),
        items: initialTemplates.map((t) => ({
          id: `${t.id}-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          description: t.description,
          category: t.category,
          completed: false,
        })),
        managerSignedOff: false,
      };
      loadedHistory = [initialDay];
      localStorage.setItem("ib_ops_history", JSON.stringify([initialDay]));
      
      const newLog: AuditLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: "INITIALIZE_SYSTEM",
        details: `Seeded fresh operations log for date ${todayString}`,
        operator: "System Agent",
      };
      setAuditLogs([newLog]);
      localStorage.setItem("ib_ops_audit_logs", JSON.stringify([newLog]));
    }

    setHistory(loadedHistory);

    // Set Active Day to the most recent run
    const sortedHistory = [...loadedHistory].sort((a, b) => b.id.localeCompare(a.id));
    if (sortedHistory.length > 0) {
      setActiveDayId(sortedHistory[0].id);
    }
  }, []);

  // Sync Master Templates to LocalStorage when changed
  const saveTemplates = (newTemplates: ChecklistTemplateItem[]) => {
    setTemplateItems(newTemplates);
    localStorage.setItem("ib_ops_templates", JSON.stringify(newTemplates));
  };

  // Sync History to LocalStorage when changed
  const saveHistory = (newHistory: DailyChecklist[]) => {
    setHistory(newHistory);
    localStorage.setItem("ib_ops_history", JSON.stringify(newHistory));
  };

  const addAuditLog = (action: string, details: string, op: string = currentOperator) => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().slice(11, 19) + " UTC",
      action,
      details,
      operator: op || "System Desk",
    };
    const updated = [entry, ...auditLogs].slice(0, 30); // Keep last 30 logs
    setAuditLogs(updated);
    localStorage.setItem("ib_ops_audit_logs", JSON.stringify(updated));
  };

  // Live UTC Clock updater
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcClock(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // -----------------------------------------
  // Helper Date Functions
  // -----------------------------------------
  const getLocalDateStringString = () => {
    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    return (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
  };

  const formatDateFriendly = (dateId: string) => {
    try {
      const [year, month, day] = dateId.split("-").map(Number);
      const date = new Date(year, month - 1, day);
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (_) {
      return dateId;
    }
  };

  // -----------------------------------------
  // State Mutators
  // -----------------------------------------
  const activeDay = history.find((day) => day.id === activeDayId);

  // 1. Toggle item checked state
  const handleToggleItem = (itemId: string, opName: string) => {
    if (!activeDay || activeDay.managerSignedOff) return;

    const op = opName.trim() || currentOperator || "Ops Terminal";
    const timeNow = new Date().toLocaleTimeString("en-US", { hour12: false }) + " UTC";

    const updatedHistory = history.map((day) => {
      if (day.id === activeDayId) {
        const updatedItems = day.items.map((item) => {
          if (item.id === itemId) {
            const nextCompleted = !item.completed;
            return {
              ...item,
              completed: nextCompleted,
              completedBy: nextCompleted ? op : undefined,
              completedAt: nextCompleted ? timeNow : undefined,
            };
          }
          return item;
        });
        return { ...day, items: updatedItems };
      }
      return day;
    });

    // Logging
    const targetItem = activeDay.items.find((i) => i.id === itemId);
    if (targetItem) {
      const nextState = !targetItem.completed ? "DONE" : "PENDING";
      addAuditLog("TOGGLE_TASK", `Set Task: "${targetItem.description.substring(0, 35)}..." to ${nextState}`, op);
    }

    saveHistory(updatedHistory);
  };

  // 2. Update operator name manually on completed item
  const handleUpdateItemOperator = (itemId: string, name: string) => {
    if (!activeDay || activeDay.managerSignedOff) return;

    const updatedHistory = history.map((day) => {
      if (day.id === activeDayId) {
        const updatedItems = day.items.map((item) => {
          if (item.id === itemId) {
            return { ...item, completedBy: name };
          }
          return item;
        });
        return { ...day, items: updatedItems };
      }
      return day;
    });
    saveHistory(updatedHistory);
  };

  // 3. Insert Ad-hoc checklist task specifically for Today
  const handleAddAdHocItem = (desc: string, cat: string) => {
    if (!activeDay || activeDay.managerSignedOff) return;

    const newItem: ChecklistItem = {
      id: `adhoc-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      description: desc,
      category: cat,
      completed: false,
    };

    const updatedHistory = history.map((day) => {
      if (day.id === activeDayId) {
        return { ...day, items: [...day.items, newItem] };
      }
      return day;
    });

    addAuditLog("ADD_ADHOC_TASK", `Injected custom check: "${desc.substring(0, 35)}..." into operational agenda`);
    saveHistory(updatedHistory);
  };

  // 4. Remove checklist task specifically from Active Day
  const handleRemoveActiveItem = (itemId: string) => {
    if (!activeDay || activeDay.managerSignedOff) return;

    const target = activeDay.items.find((i) => i.id === itemId);
    const updatedHistory = history.map((day) => {
      if (day.id === activeDayId) {
        return { ...day, items: day.items.filter((item) => item.id !== itemId) };
      }
      return day;
    });

    if (target) {
      addAuditLog("DELETE_TASK", `Removed check: "${target.description.substring(0, 35)}..." from schedule`);
    }
    saveHistory(updatedHistory);
  };

  // 5. Manager Sign-Off authorization
  const handleManagerSignOff = (name: string, comment: string) => {
    if (!activeDay) return;

    const timeString = new Date().toLocaleTimeString("en-US", { hour12: false }) + " UTC";
    const updatedHistory = history.map((day) => {
      if (day.id === activeDayId) {
        return {
          ...day,
          managerSignedOff: true,
          managerName: name,
          managerSignedOffAt: timeString,
          comments: comment,
        };
      }
      return day;
    });

    addAuditLog("MANAGER_SIGN_OFF", `Desk approved and finalized by Supervisor: ${name}. Day locked.`, name);
    saveHistory(updatedHistory);
  };

  // 6. Revoke Manager Sign-Off
  const handleRevokeSignOff = () => {
    if (!activeDay) return;

    const lastManager = activeDay.managerName || "Supervisor";
    const updatedHistory = history.map((day) => {
      if (day.id === activeDayId) {
        return {
          ...day,
          managerSignedOff: false,
          managerName: undefined,
          managerSignedOffAt: undefined,
        };
      }
      return day;
    });

    addAuditLog("REVOKE_SIGN_OFF", `Manager sign-off credentials revoked. Desk state returned to editable status.`, lastManager);
    saveHistory(updatedHistory);
  };

  // 7. Master Templates additions
  const handleAddTemplateItem = (desc: string, cat: string) => {
    const newItem: ChecklistTemplateItem = {
      id: `tmpl-${Date.now()}`,
      description: desc,
      category: cat,
    };
    const updatedTemplates = [...templateItems, newItem];
    saveTemplates(updatedTemplates);
    addAuditLog("ADD_TEMPLATE", `Appended master checklist item template: "${desc.substring(0, 35)}..."`);
  };

  // 8. Master Templates deletion
  const handleRemoveTemplateItem = (id: string) => {
    const target = templateItems.find((t) => t.id === id);
    const updatedTemplates = templateItems.filter((t) => t.id !== id);
    saveTemplates(updatedTemplates);
    if (target) {
      addAuditLog("DELETE_TEMPLATE", `Removed master template item: "${target.description.substring(0, 35)}..."`);
    }
  };

  // 9. Provison checklist for a New Day
  const handleAddDay = (dateId: string) => {
    // Spawn checks from CURRENT templateItems
    const freshItems: ChecklistItem[] = templateItems.map((tmpl) => ({
      id: `${tmpl.id}-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      description: tmpl.description,
      category: tmpl.category,
      completed: false,
    }));

    const newDay: DailyChecklist = {
      id: dateId,
      dateString: formatDateFriendly(dateId),
      items: freshItems,
      managerSignedOff: false,
    };

    const nextHistory = [...history, newDay];
    saveHistory(nextHistory);
    setActiveDayId(dateId);
    addAuditLog("PROVISION_RUN", `Provisioned new daily settlement session for ${dateId}`);
  };

  // 10. Delete a targeted day's run entirely from history
  const handleDeleteDay = (id: string) => {
    if (history.length <= 1) {
      alert("Terminal protocol requires at least one operating run to active memory. Process denied.");
      return;
    }

    const updatedHistory = history.filter((day) => day.id !== id);
    saveHistory(updatedHistory);

    // If we of active day, re-route user to first available
    if (activeDayId === id) {
      setActiveDayId(updatedHistory[0].id);
    }
    addAuditLog("DELETE_RUN", `Annihilated active session logs for date: ${id}`);
  };

  // 11. Clear current active day (Wipe today, restart with defaults)
  const handleWipeCurrentDay = () => {
    if (!activeDay) return;

    const freshItems: ChecklistItem[] = templateItems.map((tmpl) => ({
      id: `${tmpl.id}-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      description: tmpl.description,
      category: tmpl.category,
      completed: false,
    }));

    const updatedHistory = history.map((day) => {
      if (day.id === activeDayId) {
        return {
          ...day,
          items: freshItems,
          managerSignedOff: false,
          managerName: undefined,
          managerSignedOffAt: undefined,
          comments: undefined,
        };
      }
      return day;
    });

    addAuditLog("WIPE_CURRENT_DAY", `Cleaned current list agenda state for date: ${activeDayId}. All checkboxes reset.`);
    saveHistory(updatedHistory);
  };

  // 12. Wipe entire historical state back to scratch seed
  const handleWipeAllHistory = () => {
    const todayString = getLocalDateStringString();
    const freshItems: ChecklistItem[] = templateItems.map((tmpl) => ({
      id: `${tmpl.id}-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      description: tmpl.description,
      category: tmpl.category,
      completed: false,
    }));

    const reseededDay: DailyChecklist = {
      id: todayString,
      dateString: formatDateFriendly(todayString),
      items: freshItems,
      managerSignedOff: false,
    };

    localStorage.removeItem("ib_ops_history");
    saveHistory([reseededDay]);
    setActiveDayId(todayString);

    const overrideLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().slice(11, 19) + " UTC",
      action: "RECONCILE_RESET",
      details: "Wiped all historical settlement records. Seeded fresh day logs.",
      operator: currentOperator || "Admin",
    };
    setAuditLogs([overrideLog]);
    localStorage.setItem("ib_ops_audit_logs", JSON.stringify([overrideLog]));
  };

  // Switch Active Day
  const handleSelectDay = (id: string) => {
    setActiveDayId(id);
    addAuditLog("DESK_SWITCH", `Switched main viewer focusing date ledger: ${id}`);
  };

  // Update Operator Profile Card Name
  const handleOperatorNameChange = (name: string) => {
    setCurrentOperator(name);
    localStorage.setItem("ib_ops_operator", name);
  };

  // Export checklist as clean JSON backup files
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ history, templateItems, auditLogs }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `IB_OPS_Checklist_Ledger_${activeDayId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Print Desk
  const triggerPrint = () => {
    window.print();
  };

  // -----------------------------------------
  // Metrics Math
  // -----------------------------------------
  const totalChecks = activeDay?.items.length || 0;
  const completedChecks = activeDay?.items.filter((i) => i.completed).length || 0;
  const activeCompletionRate = totalChecks > 0 ? (completedChecks / totalChecks) * 100 : 0;
  const isCurrentDayAllChecked = totalChecks > 0 && completedChecks === totalChecks;

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#0F172A] selection:bg-blue-500/30 font-sans flex flex-col">
      {/* 1. TOP UTILITY STRIP & ALERT SYSTEM (Bloomberg Style) */}
      <div className="bg-[#0F172A] border-b border-slate-705 py-1.5 px-4 text-[11px] flex flex-col md:flex-row justify-between items-center text-slate-300 gap-1 font-mono tracking-wide print:hidden">
        <div className="hidden lg:flex items-center gap-5">
          <span className="flex items-center gap-1 text-[10px] text-emerald-400 uppercase font-bold animate-pulse">
            <span className="inline-block bg-emerald-500 w-1.5 h-1.5 rounded-full" />
            EURO-CLEARING CONNECTION STABLE
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            VOD-FEED: LIVE
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300 font-mono">
            OPERATING CYCLE: T+2 REGULATED
          </span>
        </div>

        {/* Real-time Ticking UTC Desk Clock */}
        <div className="flex items-center gap-4 text-slate-300">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>STATION SYSTEM CLOCK:</span>
            <span className="text-emerald-400 font-bold tracking-widest bg-slate-900 px-2 py-0.5 rounded-none border border-slate-700">
              {utcClock || "Loading Station clock..."}
            </span>
          </div>

          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:inline bg-blue-950/35 text-blue-300 border border-blue-900/40 px-2 py-0.5 rounded-none text-[10px] font-bold">
            MIFID-II ACTIVE
          </span>
        </div>
      </div>

      {/* 2. DESK BANNER HEADER */}
      <header className="bg-[#0F172A] text-white border-b border-slate-750 py-5 px-6 print:py-2">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-600 text-white rounded-none border border-blue-500 font-bold italic tracking-tighter w-8 h-8 flex items-center justify-center">
                IB
              </span>
              <h1 className="text-xl font-bold uppercase text-white tracking-tight font-sans">
                Apex Clearing ops desk
              </h1>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed print:hidden">
              Consolidated transaction check-offs and corporate custody workflow controls. Clear transactions, record reviewer audits, and lock operational history daily.
            </p>
          </div>

          {/* Quick profile badge & print utility */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto shrink-0 print:hidden">
            {/* Operator Card */}
            <div className="bg-[#1e293b] p-2.5 rounded-none border border-slate-700 flex items-center gap-3 grow md:grow-0">
              <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="space-y-0.5">
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                  ACTIVE OPERATOR NAME
                </span>
                <input
                  id="operator-profile-name-input"
                  type="text"
                  value={currentOperator}
                  onChange={(e) => handleOperatorNameChange(e.target.value)}
                  placeholder="Ops Officer"
                  className="bg-transparent text-xs font-mono text-blue-300 font-bold border-b border-slate-600 hover:border-slate-500 focus:border-blue-400 focus:outline-none w-[150px]"
                  title="Modify identity used to sign checked items"
                />
              </div>
            </div>

            {/* Print & PDF Utility */}
            <button
              id="print-report-btn"
              onClick={triggerPrint}
              className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-none transition cursor-pointer"
              title="Print operations ledger for folder storage"
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* JSON Save Backup */}
            <button
              id="export-json-btn"
              onClick={handleExportJSON}
              className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-none transition cursor-pointer"
              title="Export Full Database JSON Backup"
            >
              <FileJson className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 3. BENTO METRICS BAR */}
      <section className="bg-slate-200/50 border-b border-slate-200 py-4 px-6 print:hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Active Ledger Date */}
          <div className="bg-white p-3 rounded-none border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-blue-500/5 text-blue-600 rounded-none border border-blue-500/10">
              <History className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[9px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                Ledger focus Date
              </span>
              <span className="text-sm font-black text-blue-600 font-mono">
                {activeDayId || "No Day Active"}
              </span>
            </div>
          </div>

          {/* Active Checked Progress */}
          <div className="bg-white p-3 rounded-none border border-slate-200 shadow-sm flex items-center gap-3">
            <div className={`p-2 rounded-none border transition-colors ${
              activeCompletionRate === 100 
                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                : "bg-slate-50 text-slate-500 border-slate-200"
            }`}>
              <Layers className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[9px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                Checks completed
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-slate-800">
                  {completedChecks} / {totalChecks}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  ({Math.round(activeCompletionRate)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Supervisor Stamp Verification Status */}
          <div className="bg-white p-3 rounded-none border border-slate-200 shadow-sm flex items-center gap-3">
            <div className={`p-2 rounded-none border ${
              activeDay?.managerSignedOff 
                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                : "bg-amber-500/10 text-amber-600 border-amber-500/20"
            }`}>
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[9px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                Manager Verification
              </span>
              <span className={`text-xs font-black uppercase font-mono tracking-wider ${
                activeDay?.managerSignedOff ? "text-emerald-600" : "text-amber-600 animate-pulse"
              }`}>
                {activeDay?.managerSignedOff ? "SEALED / APPROVED" : "PENDING REVIEW"}
              </span>
            </div>
          </div>

          {/* Outstanding Check items count */}
          <div className="bg-white p-3 rounded-none border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="p-2 bg-slate-50 text-slate-500 rounded-none border border-slate-200">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[9px] text-slate-500 font-bold uppercase tracking-widest font-mono">
                Outstanding tasks
              </span>
              <span className={`text-sm font-black font-mono ${
                totalChecks - completedChecks === 0 ? "text-slate-500" : "text-amber-600"
              }`}>
                {totalChecks - completedChecks} check items
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MAIN WORKSPACE */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
        
        {/* Left Column: Timeline list navigation & control panel. Hidden during printing */}
        <div className="lg:col-span-4 space-y-6 print:hidden">
          <ChecklistHistory
            history={history}
            activeDayId={activeDayId}
            onSelectDay={handleSelectDay}
            onAddDay={handleAddDay}
            onDeleteDay={handleDeleteDay}
            onWipeAll={handleWipeAllHistory}
            onWipeCurrentDay={handleWipeCurrentDay}
            isCurrentDaySignedOff={activeDay?.managerSignedOff || false}
          />

          {/* Tiny Real-Time Audit Feed */}
          <div className="bg-white rounded-none border border-slate-200 p-4 shadow-sm">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5 mb-3.5 border-b border-slate-100 pb-2">
              <Terminal className="w-3.5 h-3.5 text-slate-400" />
              Station Terminal Audit Feed
            </h4>

            <div className="space-y-2 h-[150px] overflow-y-auto pr-1">
              {auditLogs.length === 0 ? (
                <div className="text-[10px] italic text-slate-450 text-center py-4">
                  No desk actions recorded in system buffer.
                </div>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="text-[10px] font-mono leading-relaxed border-b border-slate-105 pb-1.5 last:border-0 last:pb-0">
                    <div className="flex justify-between text-[9px] text-slate-400">
                      <span>{log.timestamp}</span>
                      <span className="font-semibold text-blue-600">{log.action}</span>
                    </div>
                    <p className="text-slate-700 mt-0.5 break-words">{log.details}</p>
                    <span className="text-[9px] text-slate-400 block text-right">by {log.operator}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Key desk checklist execution */}
        <div className="lg:col-span-8 space-y-6 print:col-span-12 print:w-full print:bg-white print:text-black">
          {/* Print Title Header (Only visible on paper prints) */}
          <div className="hidden print:block bg-white text-black border-b-[2px] border-black pb-4 mb-6">
            <h1 className="text-2xl font-black uppercase text-black tracking-tight text-center">
              APEX CLEARING SYSTEMS - OPERATIONAL AUDIT CHECKLIST
            </h1>
            <div className="grid grid-cols-2 gap-4 mt-4 text-xs font-mono">
              <div>
                <p><strong>REPORT DATE (STATION DATE):</strong> {activeDayId}</p>
                <p><strong>RECONCILIATION DAY ID:</strong> {activeDay?.dateString}</p>
                <p><strong>PRIMARY OUTLET STATE:</strong> COMPLETED & LOCKED</p>
              </div>
              <div className="text-right">
                <p><strong>PRINT TIMESTAMP (UTC):</strong> {new Date().toUTCString()}</p>
                <p><strong>DESK SIGN-OFF VALIDATOR:</strong> {activeDay?.managerName || "UNAPPROVED"}</p>
                <p><strong>DESK CLEARING PROGRESS:</strong> {completedChecks} / {totalChecks} ({Math.round(activeCompletionRate)}%)</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-none border border-slate-200 p-5 md:p-6 shadow-sm print:border-0 print:p-0">
            {/* Header displaying active date info */}
            <div className="flex justify-between items-center border-b border-slate-200 pb-4 mb-6">
              <div>
                <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-600 border border-blue-500/20 px-2.5 py-0.5 rounded-none uppercase">
                  Station Ledgers Active
                </span>
                <h2 id="active-day-title" className="text-xl font-bold font-sans text-slate-800 mt-1.5">
                  Checklist for {activeDay ? formatDateFriendly(activeDay.id) : activeDayId}
                </h2>
              </div>

              {activeDay?.managerSignedOff && (
                <span className="text-xs text-emerald-600 font-mono flex items-center gap-1.5 font-bold animate-pulse bg-emerald-50 border border-emerald-500/25 rounded-none px-2.5 py-1">
                  <span className="inline-block bg-emerald-500 w-1.5 h-1.5 rounded-full" />
                  LEDGER IS LOCKED
                </span>
              )}
            </div>

            {/* Checklist items list table */}
            {activeDay && (
              <ChecklistTable
                items={activeDay.items}
                categories={AVAILABLE_CATEGORIES}
                currentOperator={currentOperator}
                isSignedOff={activeDay.managerSignedOff}
                onToggleItem={handleToggleItem}
                onUpdateOperator={handleUpdateItemOperator}
                onAddAdHocItem={handleAddAdHocItem}
                onRemoveItem={handleRemoveActiveItem}
              />
            )}

            {/* Manager signoff container */}
            {activeDay && (
              <ManagerSignOff
                managerName={activeDay.managerName}
                isSignedOff={activeDay.managerSignedOff}
                comments={activeDay.comments}
                allChecked={isCurrentDayAllChecked}
                completionRate={activeCompletionRate}
                onSignOff={handleManagerSignOff}
                onRevokeSignOff={handleRevokeSignOff}
              />
            )}
          </div>

          {/* Master template adjustments catalog inside main desk */}
          <div className="print:hidden">
            <TemplateManager
              templateItems={templateItems}
              categories={AVAILABLE_CATEGORIES}
              onAddTemplateItem={handleAddTemplateItem}
              onRemoveTemplateItem={handleRemoveTemplateItem}
            />
          </div>
        </div>

      </main>

      {/* 5. FOOTER */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-4 text-center text-[11px] text-slate-500 font-mono print:hidden shadow-inner">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© 2026 APEX CAPITAL GROUP. OPERATIONS & DEPOSITORY CONTROL SYSTEMS. CONFIDENTIAL AUDITS.</p>
          <div className="flex gap-4">
            <span className="text-slate-450">LEDGER ID: {activeDayId}</span>
            <span>|</span>
            <span className="text-blue-600 hover:underline">REGULATORY CODE: SEC-204</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
