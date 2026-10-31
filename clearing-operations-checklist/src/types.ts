/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ChecklistItem {
  id: string;
  description: string;
  category: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: string;
}

export interface ChecklistTemplateItem {
  id: string;
  description: string;
  category: string;
}

export interface DailyChecklist {
  id: string; // Format: YYYY-MM-DD
  dateString: string; // E.g., "June 16, 2026"
  items: ChecklistItem[];
  managerSignedOff: boolean;
  managerName?: string;
  managerSignedOffAt?: string;
  comments?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  operator: string;
}
