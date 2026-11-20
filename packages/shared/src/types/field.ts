export type FieldType =
  | 'text'
  | 'longtext'
  | 'number'
  | 'currency'
  | 'date'
  | 'dropdown'
  | 'checkbox'
  | 'email'
  | 'phone';

export interface DropdownOption {
  id: string;
  label: string;
  color?: string;
}

export interface ProjectField {
  id: string;                  // Immutable ID (e.g., "fld_a1b2c3d4")
  name: string;                // Display name (e.g., "Payment Method")
  key: string;                 // Normalized slug (e.g., "payment_method")
  type: FieldType;
  required: boolean;
  defaultValue?: any;
  options?: DropdownOption[];  // For dropdown fields
  currencySymbol?: string;     // Default: "₹"
  order: number;               // Sequential order (0, 1, 2...)
  isPrimaryAmount?: boolean;   // Target for sum / stats
  isPrimaryTitle?: boolean;    // Target for record title
  isVisible?: boolean;         // Column visibility flag
  isArchived?: boolean;        // Soft delete flag
  description?: string;
}
