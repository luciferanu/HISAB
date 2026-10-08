import { ProjectField } from './field.js';
import { ProjectRecord } from './record.js';

export interface Project {
  id: string;                      // "prj_durga_puja_2026"
  name: string;                    // "Durga Puja 2026"
  description?: string;
  category: string;                // "Events", "Travel", "Household", "Custom", etc.
  icon: string;                    // Icon identifier (e.g., "sparkles", "plane", "home")
  startDate?: string;
  endDate?: string;
  currencySymbol: string;          // Default "₹"
  fields: ProjectField[];          // Dynamic field schema
  records?: ProjectRecord[];       // Records
  recordCount: number;
  totalExpense: number;
  createdAt: string;
  updatedAt: string;
  etag?: string;                   // Drive file revision ETag
}

export interface ProjectSummary {
  id: string;
  name: string;
  category: string;
  icon: string;
  recordCount: number;
  totalExpense: number;
  startDate?: string;
  endDate?: string;
  updatedAt: string;
}

export interface ProjectTemplate {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  category: string;
  defaultFields: Omit<ProjectField, 'id'>[];
}

export interface UserTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  icon: string;
  fields: Omit<ProjectField, 'id'>[];
  createdAt: string;
}

export interface ProjectManifest {
  version: '1.0';
  lastSyncedAt: string;
  projects: ProjectSummary[];
}
