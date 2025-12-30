import { SetValueConfig } from "react-hook-form";

export type DateMode =
  | "date"
  | "time"
  | "month"
  | "year"
  | "datetime"
  | "month-year";

// Standard Select option type
export type SelectOption = {
  label: string;
  value: string | number;
  [key: string]: any; // allow extra fields like country_id, code etc.
};

export type FieldType = {
  name: string;
  label: string;
  type:
  | "text"
  | "email"
  | "password"
  | "textarea"
  | "select"
  | "ckeditor"
  | "file"
  | "multi-group"
  | "checkbox"
  | "number"
  | "datepicker"; // ✅ supports datepicker

  placeholder?: string;
  mode?: DateMode; // ✅ only for datepicker
  colSpan?: number; // ✅ grid support
  min?: number;
  max?: number;
  cols?: number;
  className?: string;
  // ✅ SELECT-specific props
  options?: SelectOption[]; // dropdown options
  isMulti?: boolean; // multi select
  valueFormat?: "id" | "object" | "array-of-ids" | "array-of-objects"; // how data should be returned
  mapKeys?: { value?: string; label?: string }; // for custom mapping e.g. country_id + country_name
  // ID aur value keys specify karne ke liye
  idKey?: string;    // default: 'value'
  labelKey?: string; // default: 'label'
  // Agar backend se different keys aati hain
  backendIdKey?: string;   // e.g., 'country_id'
  backendLabelKey?: string; // e.g., 'country_name'

  // FILE-specific props
  multiple?: boolean;
  allowedTypes?: string[];

  // TEXTAREA
  rows?: number;

  // Custom logic hook for selects
  onChange?: (
    selected: SelectOption | SelectOption[] | null,
    setValue: (name: string, value: any, options?: SetValueConfig) => void
  ) => void;

  //  MULTI-GROUP
  subFields?: {
    key: string;
    label: string;
    type: "text" | "file";
    placeholder?: string;
    multiple?: boolean;
    allowedTypes?: string[];
  }[];
};
