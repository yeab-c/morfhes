export type FieldType =
  // basic inputs
  | "text"
  | "textarea"
  | "email"
  | "number"
  | "phone"
  | "link"
  // choice
  | "select"
  | "radio"
  | "multi_select"
  | "checkbox"
  // advanced
  | "date"
  | "time"
  | "rating"
  | "linear_scale"
  | "signature"
  | "matrix"
  | "file"
  // layout (non-input)
  | "section"
  | "heading"
  | "paragraph"
  | "divider";

export const LAYOUT_TYPES: FieldType[] = [
  "section",
  "heading",
  "paragraph",
  "divider",
];

export function isInputField(t: FieldType) {
  return !LAYOUT_TYPES.includes(t);
}

export interface FieldOption {
  id: string;
  label: string;
  value: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  options?: FieldOption[]; // radio/select/multi_select
  min?: number;
  max?: number;
  pattern?: string;
  // linear scale
  minLabel?: string;
  maxLabel?: string;
  // matrix
  rows?: string[];
  columns?: string[];
}

export interface FormTheme {
  accent: string; // hex
  background: "default" | "soft" | "grid";
  density: "comfortable" | "compact";
  cornerStyle: "soft" | "sharp";
  // enhanced customization
  fontFamily?: "instrument" | "inter" | "dm-sans";
  fontSize?: "small" | "medium" | "large";
  buttonStyle?: "filled" | "outline" | "ghost";
  labelPosition?: "top" | "left";
  coverImage?: string;
  showProgressBar?: boolean;
  successMessage?: string;
  darkMode?: boolean;
}

export interface FormDoc {
  _id?: string; // MongoDB ID
  id: string;
  slug: string;
  title: string;
  description?: string;
  fields: FormField[];
  createdAt: number;
  updatedAt: number;
  theme?: FormTheme;
}

export interface FormResponse {
  _id?: string; // MongoDB ID
  id: string;
  formId: string;
  values: Record<string, unknown>;
  submittedAt: number;
}
