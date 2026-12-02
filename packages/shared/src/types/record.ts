export interface ProjectRecord {
  id: string;                      // Immutable ID (e.g., "rec_e1f2g3h4")
  projectId: string;               // Foreign key to project
  createdAt: string;               // ISO 8601
  updatedAt: string;               // ISO 8601
  data: Record<string, any>;       // Keyed strictly by field.id
  values?: Record<string, any>;     // Alias for data
}

export type FilterOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'greater_than'
  | 'less_than'
  | 'between'
  | 'is_empty'
  | 'is_not_empty';

export interface RecordFilter {
  fieldId: string;
  operator: FilterOperator;
  value: any;
  secondaryValue?: any; // For between queries
}
