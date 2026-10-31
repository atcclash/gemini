/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { DailyChecklist } from "../types";
import { Calendar, Plus, RefreshCw, Trash2, ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react";

interface ChecklistHistoryProps {
  history: DailyChecklist[];
  activeDayId: string;
  onSelectDay: (id: string) => void;
  onAddDay: (dateId: string) => void;
  onDeleteDay: (id: string) => void;
  onWipeAll: () => void;
  onWipeCurrentDay: () => void;
  isCurrentDaySignedOff: boolean;
}

export default function ChecklistHistory({
  history,
  activeDayId,
  onSelectDay,
  onAddDay,
  onDeleteDay,
  onWipeAll,
  onWipeCurrentDay,
  isCurrentDaySignedOff,
}: ChecklistHistoryProps) {
  const [newDate, setNewDate] = useState(() => {
    // Default to today's date in local time string YYYY-MM-DD
    const tzoffset = (new Date()).getTimezoneOffset() * 60000; //offset in milliseconds
    const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
    return localISOTime;
  });
  
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [showCurrentWipeConfirm, setShowCurrentWipeConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleCreateDay = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!newDate) return;

    // Check if day already exists
    if (history.some((day) => day.id === newDate)) {
      setErrorMsg(`A ledger entry for ${newDate} already exists. Select it from the history list instead.`);
      return;
    }

    onAddDay(newDate);
  };

  const getDayStats = (day: DailyChecklist) => {
    const total = day.items.length;
    const completed = day.items.filter((i) => i.completed).length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, rate };
  };

  // Sort history newest first
  const sortedHistory = [...history].sort((a, b) => b.id.localeCompare(a.id));

  return (
    <div className="space-y-6" id="checklist-history-sidebar">
      {/* 1. Timeline Controls: Start a New Day */}
      <div className="bg-white rounded-none border border-slate-200 p-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-705 flex items-center gap-1.5 mb-3">
          <Calendar className="w-4 h-4 text-blue-600" />
          Provision Operations Run
        </h3>

        <form onSubmit={handleCreateDay} className="space-y-3" id="create-day-form">
          <div className="space-y-1">
            <label htmlFor="calendar-date-picker" className="block text-[10px] text-slate-500 font-mono">
              Operational Station Date
            </label>
            <input
              id="calendar-date-picker"
              type="date"
              value={newDate}
              onChange={(e) => {
                setNewDate(e.target.value);
                setErrorMsg("");
              }}
              className="w-full text-xs bg-white border border-slate-200 rounded-none px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>

          {errorMsg && (
            <p id="create-day-feedback" className="text-[10px] text-amber-600 font-medium leading-tight">
              {errorMsg}
            </p>
          )}

          <button
            id="spawn-run-btn"
            type="submit"
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-none transition flex items-center justify-center gap-1 cursor-pointer shadow-sm uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            Initialize Selected Date
          </button>
        </form>
      </div>

      {/* 2. List of Historical Checklists */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Ledger Timeline ({history.length} runs)
          </h3>
        </div>

        <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1" id="history-items-list">
          {sortedHistory.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500 bg-white rounded-none border border-slate-200 border-dashed">
              No historical runs logged yet.
            </div>
          ) : (
            sortedHistory.map((day) => {
              const { completed, total, rate } = getDayStats(day);
              const isActive = day.id === activeDayId;

              return (
                <div
                  key={day.id}
                  onClick={() => onSelectDay(day.id)}
                  id={`history-item-${day.id}`}
                  className={`p-3 rounded-none border text-left transition duration-150 cursor-pointer ${
                    isActive
                      ? "bg-blue-50/50 border-blue-500 shadow-sm ring-1 ring-blue-500/20"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-800">
                      {day.id}
                    </span>

                    {/* Sign-off badge status */}
                    {day.managerSignedOff ? (
                      <span className="flex items-center gap-0.5 text-[9px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-none font-mono tracking-wider uppercase">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> SEALED
                      </span>
                    ) : (
                      <span className="flex items-center gap-0.5 text-[9px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-none font-mono tracking-wider uppercase animate-vital">
                        <ShieldAlert className="w-3 h-3 text-amber-550 text-amber-500" /> OPEN
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                    <div>
                      {completed}/{total} Checks Done
                    </div>
                    <span className="font-mono font-bold text-slate-700">
                      {rate}%
                    </span>
                  </div>

                  {/* Tiny progress visual */}
                  <div className="w-full bg-slate-100 rounded-none h-1.5 mt-1.5 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        rate === 100
                          ? "bg-emerald-500"
                          : rate > 50
                          ? "bg-blue-600"
                          : "bg-amber-505 bg-amber-500"
                      }`}
                      style={{ width: `${rate}%` }}
                    />
                  </div>

                  {/* Delete individual run option */}
                  <div className="flex justify-end mt-2 pt-1 border-t border-slate-100">
                    <button
                      id={`delete-run-${day.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        // Prevent deleting currently selected active day if it's the only one
                        onDeleteDay(day.id);
                      }}
                      className="text-[10px] text-slate-400 hover:text-red-650 hover:text-red-600 hover:underline transition font-mono cursor-pointer"
                    >
                      Delete Run
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Terminal Safety Operations: Wipe Run / Wipe All */}
      <div className="pt-4 border-t border-slate-205 space-y-3">
        {/* Wipe Current Day */}
        {!showCurrentWipeConfirm ? (
          <button
            id="trigger-wipe-current-btn"
            onClick={() => setShowCurrentWipeConfirm(true)}
            className="w-full py-1.5 px-3 border border-slate-300 hover:border-amber-400 text-slate-600 hover:text-amber-800 text-[11px] font-mono rounded-none bg-white hover:bg-amber-50/50 transition flex items-center justify-center gap-1 cursor-pointer font-medium"
          >
            <RefreshCw className="w-3 h-3" />
            Wipe Active Day & Restart
          </button>
        ) : (
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-none text-xs space-y-3" id="wipe-current-confirm-box">
            <p className="text-amber-850 leading-normal flex items-start gap-1">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-605 mt-0.5" />
              <span>Are you sure you want to clear <strong>all operator stamps and approvals</strong> for {activeDayId}? This resets checks back to template defaults.</span>
            </p>
            <div className="flex gap-2">
              <button
                id="confirm-wipe-current-btn"
                onClick={() => {
                  onWipeCurrentDay();
                  setShowCurrentWipeConfirm(false);
                }}
                className="grow py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold uppercase tracking-wider text-[10px] rounded-none cursor-pointer"
              >
                Reset Day
              </button>
              <button
                id="cancel-wipe-current-btn"
                onClick={() => setShowCurrentWipeConfirm(false)}
                className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-705 text-slate-700 text-[10px] rounded-none cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Wipe Everything */}
        {!showWipeConfirm ? (
          <button
            id="trigger-wipe-all-btn"
            onClick={() => setShowWipeConfirm(true)}
            className="w-full py-1.5 px-3 border border-slate-300 hover:border-red-400 text-slate-550 text-slate-500 hover:text-red-700 text-[11px] font-mono rounded-none bg-white hover:bg-red-50/50 transition flex items-center justify-center gap-1 cursor-pointer font-medium"
          >
            <Trash2 className="w-3 h-3" />
            Wipe Ledger History Entirely
          </button>
        ) : (
          <div className="bg-red-50 border border-red-200 p-3 rounded-none text-xs space-y-3" id="wipe-all-confirm-box">
            <p className="text-red-800 leading-normal flex items-start gap-1">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>Are you sure? This will delete <strong>ALL daily checklist logs</strong> and recreate a single fresh start today. This is irreversible!</span>
            </p>
            <div className="flex gap-2">
              <button
                id="confirm-wipe-all-btn"
                onClick={() => {
                  onWipeAll();
                  setShowWipeConfirm(false);
                }}
                className="grow py-1.5 bg-red-650 hover:bg-red-750 bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-wider text-[10px] rounded-none shadow cursor-pointer"
              >
                Wipe ALL Records
              </button>
              <button
                id="cancel-wipe-all-btn"
                onClick={() => setShowWipeConfirm(false)}
                className="px-3 py-1 bg-slate-205 hover:bg-slate-350 bg-slate-200 hover:bg-slate-300 text-slate-755 text-slate-700 text-[10px] rounded-none cursor-pointer"
              >
                Keep Logs
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
