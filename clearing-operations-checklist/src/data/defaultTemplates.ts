/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChecklistTemplateItem } from "../types";

export const DEFAULT_TEMPLATE_ITEMS: ChecklistTemplateItem[] = [
  // Settlements & Custody
  {
    id: "sett-01",
    description: "Euroclear Settlement: Release matched client deliveries for Triparty Collateral",
    category: "Settlements & Custody",
  },
  {
    id: "sett-02",
    description: "Euroclear Settlement: Verify real-time status of central bank money (CeBM) funding limits",
    category: "Settlements & Custody",
  },
  {
    id: "sett-03",
    description: "Clearstream matching: Reconcile unmatched transactions with counterparts before T+1 cut-off",
    category: "Settlements & Custody",
  },
  {
    id: "sett-04",
    description: "Domestic depository checks: Validate DTC and Fedwire instruction release for US-dollar securities",
    category: "Settlements & Custody",
  },

  // FX & Treasury Matching
  {
    id: "treas-01",
    description: "CLS matching: Confirm high-value CLS (Continuous Linked Settlement) trade matching and net pay-in calculations",
    category: "Treasury & FX",
  },
  {
    id: "treas-02",
    description: "Nostro Cash Reconciliations: Reconcile cash positions with Custodian SWIFT MT950 reports",
    category: "Treasury & FX",
  },
  {
    id: "treas-03",
    description: "Funding validation: Coordinate with Treasury desk to sweep excess EUR/GBP balances to central accounts",
    category: "Treasury & FX",
  },

  // Collateral Management
  {
    id: "coll-01",
    description: "Bilateral Margin Calls: Issue margin demands to OTC derivatives counterparties under ISDA CSA terms",
    category: "Collateral & Margin",
  },
  {
    id: "coll-02",
    description: "Triparty Pledge: Authorize custody sweeps for eligible high-quality liquid assets (HQLA)",
    category: "Collateral & Margin",
  },

  // Regulatory & Corporate Actions
  {
    id: "reg-01",
    description: "MiFID II transaction reporting verification: Screen ARM (Approved Reporting Mechanism) feedback queue for validation errors",
    category: "Regulatory & Compliance",
  },
  {
    id: "reg-02",
    description: "EOD Trade Repository validation: Ensure all European OTC derivatives trades are submitted under EMIR guidelines",
    category: "Regulatory & Compliance",
  },
  {
    id: "reg-03",
    description: "Corporate Actions: Check corporate event calendar for mandatory mergers & dynamic security status changes",
    category: "Regulatory & Compliance",
  },
];

export const AVAILABLE_CATEGORIES = [
  "Settlements & Custody",
  "Treasury & FX",
  "Collateral & Margin",
  "Regulatory & Compliance",
  "Ad-Hoc Checks",
];
