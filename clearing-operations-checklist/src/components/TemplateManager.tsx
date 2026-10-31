/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ChecklistTemplateItem } from "../types";
import { ListPlus, Trash2, Sliders, Info, Briefcase } from "lucide-react";

interface TemplateManagerProps {
  templateItems: ChecklistTemplateItem[];
  categories: string[];
  onAddTemplateItem: (description: string, category: string) => void;
  onRemoveTemplateItem: (id: string) => void;
}

export default function TemplateManager({
  templateItems,
  categories,
  onAddTemplateItem,
  onRemoveTemplateItem,
}: TemplateManagerProps) {
  const [newDesc, setNewDesc] = useState("");
  const [newCat, setNewCat] = useState(categories[0] || "Settlements & Custody");
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) return;
    onAddTemplateItem(newDesc.trim(), newCat);
    setNewDesc("");
  };

  return (
    <div className="bg-slate-50 rounded-none border border-slate-200 overflow-hidden" id="template-manager-container">
      {/* Header and trigger */}
      <button
        id="toggle-templates-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-slate-100 hover:bg-slate-150/45 hover:bg-slate-50 transition text-left cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <Sliders className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Master Daily Template Catalog
            </h3>
            <p className="text-xs text-slate-505 text-slate-500">
              Configure list templates used to breed new daily checklists automatically.
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-bold bg-white px-3 py-1 rounded-none text-blue-700 border border-blue-200 uppercase tracking-wider">
          {isOpen ? "Collapse Grid" : `Manage (${templateItems.length} Master Checks)`}
        </span>
      </button>

      {isOpen && (
        <div className="p-5 border-t border-slate-200 space-y-6 bg-white animate-fadeIn">
          {/* Info Card */}
          <div className="flex gap-2 text-xs text-blue-800 bg-blue-50/50 p-3 rounded-none border border-blue-200">
            <Info className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
            <div>
              <p>
                <strong>Catalog Scope:</strong> Adjusting these items dictates the master templates list loaded when you start a <em>New Day</em>. Changes here do not retroactively break previous locked days in history.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Form to Add */}
            <div className="lg:col-span-5 bg-slate-50 p-4 rounded-none border border-slate-200 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <ListPlus className="w-4 h-4 text-blue-600" />
                Add Master Template Item
              </h4>

              <form onSubmit={handleSubmit} className="space-y-3" id="add-template-form">
                <div className="space-y-1">
                  <label htmlFor="template-desc-input" className="block text-[11px] font-bold text-slate-605 text-slate-600 uppercase tracking-wide">
                    Settlement Task / Activity Description
                  </label>
                  <textarea
                    id="template-desc-input"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="E.g., Match pending Swift MT541 instruction deliveries with Euroclear..."
                    rows={2}
                    className="w-full text-xs bg-white border border-slate-200 rounded-none p-2.5 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="template-cat-select" className="block text-[11px] font-bold text-slate-605 text-slate-600 uppercase tracking-wide">
                    Functional Desk Category
                  </label>
                  <select
                    id="template-cat-select"
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-200 rounded-none p-2.5 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  id="submit-template-btn"
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-none transition flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider shadow-sm"
                >
                  <ListPlus className="w-4 h-4" />
                  Append to Master Catalog
                </button>
              </form>
            </div>

            {/* Right Column: Listing Template Items */}
            <div className="lg:col-span-7 bg-white rounded-none border border-slate-200 h-[300px] overflow-y-auto flex flex-col">
              <div className="bg-[#E2E8F0]/35 px-4 py-2.5 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 sticky top-0 bg-white z-10">
                <Briefcase className="w-4 h-4 text-slate-500" />
                Current Master Catalog Items
              </div>

              {templateItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-xs py-8">
                  No default templates are configured.
                </div>
              ) : (
                <div className="divide-y divide-slate-150 flex-1">
                  {templateItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 flex items-start justify-between gap-3 text-xs hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="space-y-1">
                        <p className="text-slate-850 text-slate-800 font-medium leading-relaxed">
                          {item.description}
                        </p>
                        <span className="inline-block text-[9px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-none border border-slate-200 font-mono tracking-wider uppercase">
                          {item.category}
                        </span>
                      </div>

                      <button
                        id={`delete-template-${item.id}`}
                        onClick={() => onRemoveTemplateItem(item.id)}
                        className="p-1 px-1.5 text-slate-400 hover:text-red-600 transition cursor-pointer"
                        title="Remove from master templates catalog"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
