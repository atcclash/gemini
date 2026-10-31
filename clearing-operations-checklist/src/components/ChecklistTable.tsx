/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ChecklistItem } from "../types";
import { CheckCircle2, Circle, Trash2, Plus, Clock, User, AlertCircle, FileText } from "lucide-react";

interface ChecklistTableProps {
  items: ChecklistItem[];
  categories: string[];
  currentOperator: string;
  isSignedOff: boolean;
  onToggleItem: (id: string, operatorName: string) => void;
  onUpdateOperator: (id: string, name: string) => void;
  onAddAdHocItem: (description: string, category: string) => void;
  onRemoveItem: (id: string) => void;
}

export default function ChecklistTable({
  items,
  categories,
  currentOperator,
  isSignedOff,
  onToggleItem,
  onUpdateOperator,
  onAddAdHocItem,
  onRemoveItem,
}: ChecklistTableProps) {
  const [adHocDesc, setAdHocDesc] = useState("");
  const [adHocCat, setAdHocCat] = useState(categories[0] || "Ad-Hoc Checks");
  const [showAddForm, setShowAddForm] = useState(false);

  // Group items by category
  const groupedItems = categories.reduce((acc, cat) => {
    acc[cat] = items.filter((item) => item.category === cat);
    return acc;
  }, {} as Record<string, ChecklistItem[]>);

  // Add items that are in miscellaneous categories not in default list
  const otherItems = items.filter((item) => !categories.includes(item.category));
  if (otherItems.length > 0) {
    groupedItems["Other Checks"] = otherItems;
  }

  const handleAddAdHoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adHocDesc.trim()) return;
    onAddAdHocItem(adHocDesc.trim(), adHocCat);
    setAdHocDesc("");
    setShowAddForm(false);
  };

  const getCompletionCount = (cat: string) => {
    const catItems = groupedItems[cat] || [];
    const completed = catItems.filter((i) => i.completed).length;
    return { completed, total: catItems.length };
  };

  return (
    <div className="space-y-6" id="checklist-table-container">
      {/* Table Header and Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-3 gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-850 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Operations Agenda & Checks
          </h2>
          <p className="text-xs text-slate-500">
            Click to mark as done. Operator assignment updates automatically based on terminal identity.
          </p>
        </div>

        {!isSignedOff && (
          <button
            id="toggle-adhoc-form-btn"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-none border border-slate-300 transition cursor-pointer font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            {showAddForm ? "Cancel Ad-hoc" : "Add Ad-Hoc Check"}
          </button>
        )}
      </div>

      {showAddForm && !isSignedOff && (
        <form
          onSubmit={handleAddAdHoc}
          className="bg-white p-4 rounded-none border border-slate-200 shadow-sm space-y-3"
          id="adhoc-task-form"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-505 text-slate-500">
            Create Custom Check (Today Only)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <input
                id="adhoc-desc-input"
                type="text"
                value={adHocDesc}
                onChange={(e) => setAdHocDesc(e.target.value)}
                placeholder="E.g., Investigate delayed Euroclear settlements with custody branch..."
                className="w-full text-sm bg-white border border-slate-200 rounded-none px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <select
                id="adhoc-cat-select"
                value={adHocCat}
                onChange={(e) => setAdHocCat(e.target.value)}
                className="w-full text-sm bg-white border border-slate-200 rounded-none px-3 py-2 text-slate-750 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="Ad-Hoc Checks">Ad-Hoc Checks</option>
              </select>
            </div>
            <div>
              <button
                id="submit-adhoc-btn"
                type="submit"
                className="w-full text-xs font-bold uppercase tracking-wider bg-blue-600 hover:bg-blue-700 text-white rounded-none py-2.5 transition cursor-pointer"
              >
                Insert Item
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Categories Grid or Stack */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400 bg-white rounded-none border border-dashed border-slate-300">
          <AlertCircle className="w-10 h-10 mb-2 text-slate-400" />
          <p className="text-sm font-medium text-slate-600">No checks loaded for this station date.</p>
          <p className="text-xs text-slate-500 mt-1">Add items using templates or write custom checks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {Object.entries(groupedItems).map(([category, catItems]) => {
            if (catItems.length === 0) return null;
            const { completed, total } = getCompletionCount(category);
            const isAllCompleted = completed === total;

            return (
              <div
                key={category}
                className="bg-white rounded-none border border-slate-200 overflow-hidden shadow-xs"
              >
                {/* Category Header */}
                <div className="bg-[#E2E8F0]/35 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {category}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-none uppercase tracking-wider ${
                        isAllCompleted
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                          : "bg-slate-100 text-slate-500 border border-slate-200"
                      }`}
                    >
                      {completed} / {total} Completed
                    </span>
                  </div>
                </div>

                {/* Items in Category */}
                <div className="divide-y divide-slate-150">
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 gap-4 transition-colors ${
                        item.completed ? "bg-slate-50/50" : "hover:bg-slate-50/40"
                      } ${isSignedOff ? "opacity-[0.85]" : ""}`}
                    >
                      {/* Left: Checkmark & Description */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <button
                          disabled={isSignedOff}
                          onClick={() => onToggleItem(item.id, currentOperator || "Operations Desk")}
                          className={`mt-0.5 shrink-0 transition-all ${
                            isSignedOff
                              ? "cursor-not-allowed text-slate-350"
                              : "hover:scale-105 active:scale-95 cursor-pointer"
                          }`}
                          title={isSignedOff ? "Checklist is signed off by manager" : "Toggle settlement activity check"}
                          id={`toggle-item-${item.id}`}
                        >
                          {item.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-500/10" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400 hover:text-slate-650" />
                          )}
                        </button>

                        <div className="min-w-0">
                          <p
                            className={`text-sm leading-relaxed text-slate-800 font-medium ${
                              item.completed ? "line-through text-slate-400 decoration-slate-300" : ""
                            }`}
                          >
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Right: Operator Name and Actions */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        {item.completed ? (
                          <div className="flex flex-col sm:items-end text-right">
                            {/* Editable Operator Name */}
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                                <User className="w-3 h-3 text-slate-400" /> Operator:
                              </span>
                              <input
                                type="text"
                                disabled={isSignedOff}
                                value={item.completedBy ?? ""}
                                onChange={(e) => onUpdateOperator(item.id, e.target.value)}
                                className={`text-xs font-mono font-bold rounded-none border px-2 py-1 w-[110px] text-center focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                                  isSignedOff
                                    ? "bg-transparent border-transparent text-slate-500"
                                    : "bg-white border-slate-200 text-slate-750 hover:border-slate-300 focus:border-blue-500 text-blue-600"
                                }`}
                                placeholder="Operator"
                                title="Click to modify operator name"
                              />
                            </div>

                            {/* Verification timestamp */}
                            {item.completedAt && (
                              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-1">
                                <Clock className="w-2.5 h-2.5 text-slate-400" />
                                {item.completedAt}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic font-mono pr-2">
                            Pending match
                          </span>
                        )}

                        {/* Delete action (allowed if not signed off) */}
                        {!isSignedOff && (
                          <button
                            id={`delete-item-${item.id}`}
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1 px-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-none transition cursor-pointer"
                            title="Remove this check from today's active schedule"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
