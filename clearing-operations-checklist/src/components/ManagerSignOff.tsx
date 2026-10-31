/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ShieldCheck, UserCheck, Edit3, XSquare, AlertTriangle, MessageSquare } from "lucide-react";

interface ManagerSignOffProps {
  managerName?: string;
  isSignedOff: boolean;
  comments?: string;
  allChecked: boolean;
  completionRate: number;
  onSignOff: (name: string, comments: string) => void;
  onRevokeSignOff: () => void;
}

export default function ManagerSignOff({
  managerName,
  isSignedOff,
  comments,
  allChecked,
  completionRate,
  onSignOff,
  onRevokeSignOff,
}: ManagerSignOffProps) {
  const [typedName, setTypedName] = useState(managerName || "");
  const [typedComments, setTypedComments] = useState(comments || "");
  const [showForm, setShowForm] = useState(false);
  const [validationError, setValidationError] = useState("");

  // Sync inputs if props change (e.g. switching dates)
  useEffect(() => {
    setTypedName(managerName || "");
    setTypedComments(comments || "");
    setValidationError("");
  }, [managerName, comments, isSignedOff]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedName.trim()) {
      setValidationError("A valid manager name is required to log authentication credentials.");
      return;
    }
    setValidationError("");
    onSignOff(typedName.trim(), typedComments.trim());
    setShowForm(false);
  };

  return (
    <div className="bg-slate-50 rounded-none border border-slate-200 p-5 mt-8 shadow-xs" id="manager-review-container">
      {!isSignedOff ? (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                Supervisor Review & Day-End Verification
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Authorized team leads must review and approve all matched tasks prior to depository hand-off.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {completionRate < 100 && (
                <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] px-2.5 py-1 rounded-none font-mono uppercase tracking-wider">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  {100 - Math.round(completionRate)}% Checks Outstanding
                </div>
              )}

              {!showForm ? (
                <button
                  id="trigger-signoff-form-btn"
                  onClick={() => setShowForm(true)}
                  className="px-4 py-2 text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-none shadow transition-all duration-150 cursor-pointer uppercase tracking-wider"
                >
                  Sign Off Checklist
                </button>
              ) : (
                <button
                  id="cancel-signoff-form-btn"
                  onClick={() => {
                    setShowForm(false);
                    setValidationError("");
                  }}
                  className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 transition font-mono cursor-pointer"
                >
                  Collapse Review
                </button>
              )}
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="bg-white p-4 rounded-none border border-slate-200 space-y-4 shadow-xs"
              id="signoff-form"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="mgr-name-input" className="block text-xs font-bold text-slate-600 uppercase tracking-wide">
                    Reviewing Manager Signature Name
                  </label>
                  <input
                    id="mgr-name-input"
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder="E.g., Sarah Jenkins (Head of Settlements)"
                    className="w-full text-sm bg-white border border-slate-200 rounded-none px-3 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  {validationError && (
                    <span id="name-validation-error" className="text-[10px] text-red-650 block font-bold">
                      {validationError}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="mgr-comments-input" className="block text-xs font-bold text-slate-600 uppercase tracking-wide">
                    Day-End Summary Notes / Exceptions
                  </label>
                  <input
                    id="mgr-comments-input"
                    type="text"
                    value={typedComments}
                    onChange={(e) => setTypedComments(e.target.value)}
                    placeholder="E.g., All settlements cleared. 1 transaction on hold."
                    className="w-full text-sm bg-white border border-slate-200 rounded-none px-3 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {completionRate < 100 && (
                <div className="flex items-start gap-2 text-xs bg-amber-50 text-amber-705 p-2.5 rounded-none border border-amber-250 font-mono">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-550 mt-0.5" />
                  <span>
                    <strong>Caution:</strong> You are signing off some incomplete checks ({Math.round(completionRate)}% finished). Unmatched settlement logs could trigger transaction fines under current trading protocols unless noted in exceptions above.
                  </span>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  id="final-signoff-btn"
                  type="submit"
                  className="px-5 py-2.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-none transition tracking-wider uppercase cursor-pointer shadow-sm"
                >
                  Authenticate & Authorize EOD Roll
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="flex flex-col md:flex-row items-center md:items-stretch justify-between gap-6" id="certified-manager-signoff">
          {/* Approved Label / Stamps Container */}
          <div className="flex items-center gap-4">
            {/* Ink Stamp Visual Effect */}
            <div className="border-[3px] border-emerald-600 text-emerald-600 px-5 py-2.5 rounded-none font-mono text-xs font-black uppercase tracking-widest bg-emerald-50 rotate-[-2deg] flex flex-col items-center">
              <span>APPROVED & SIGNED</span>
              <span className="text-[9px] font-normal tracking-normal mt-0.5 opacity-90">EOD LOCK IN FORCE</span>
            </div>

            <div className="space-y-1">
              <div className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
                Authorized By
              </div>
              <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                {managerName}
              </div>
              {comments && (
                <div className="text-xs text-slate-600 italic bg-white p-2 rounded-none border border-slate-200 max-w-xl flex items-start gap-1.5 mt-2 shadow-xs">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                  <span>&ldquo;{comments}&rdquo;</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Area: Action to Revoke or View timestamp */}
          <div className="flex flex-col justify-between items-end gap-3 text-right">
            <div>
              <span className="text-slate-400 text-[10px] block uppercase tracking-wider font-mono">
                Verification Ledger ID
              </span>
              <span className="text-slate-600 text-xs font-mono select-all font-bold">
                #AUTH-{(managerName || "MGR").substring(0,3).toUpperCase()}-{new Date().getFullYear()}
              </span>
            </div>

            <button
              id="revoke-signoff-btn"
              onClick={onRevokeSignOff}
              className="text-[10px] text-slate-500 hover:text-red-650 flex items-center gap-1 border border-slate-300 hover:border-red-400 px-2 py-1 rounded-none bg-white hover:bg-rose-50 transition cursor-pointer font-mono"
              title="Unlock checklist to make corrections"
            >
              <XSquare className="w-3.5 h-3.5" />
              Revoke Sign-Off (Unlock Desk)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
