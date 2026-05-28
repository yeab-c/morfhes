import {
  Type,
  AlignLeft,
  Mail,
  Hash,
  CheckSquare,
  Circle,
  ChevronDown,
  Calendar,
  Clock,
  Star,
  Upload,
  Phone,
  Link as LinkIcon,
  ListChecks,
  SlidersHorizontal,
  PenLine,
  Grid3x3,
  Heading1,
  Pilcrow,
  Minus,
  Layers,
  type LucideIcon,
} from "lucide-react";
import type { FieldType, FormField } from "./types";
import { nanoid } from "nanoid";

export const FIELD_META: Record<
  FieldType,
  { label: string; icon: LucideIcon; description: string; group: string }
> = {
  text: { label: "Short text", icon: Type, description: "Single line", group: "Basic" },
  textarea: { label: "Long text", icon: AlignLeft, description: "Multi-line", group: "Basic" },
  email: { label: "Email", icon: Mail, description: "Validated email", group: "Basic" },
  number: { label: "Number", icon: Hash, description: "Numeric input", group: "Basic" },
  phone: { label: "Phone", icon: Phone, description: "Telephone number", group: "Basic" },
  link: { label: "Link / URL", icon: LinkIcon, description: "Website address", group: "Basic" },

  select: { label: "Dropdown", icon: ChevronDown, description: "Pick from list", group: "Choice" },
  radio: { label: "Multiple choice", icon: Circle, description: "Pick one", group: "Choice" },
  multi_select: { label: "Multi-select", icon: ListChecks, description: "Pick many", group: "Choice" },
  checkbox: { label: "Yes / No", icon: CheckSquare, description: "Single checkbox", group: "Choice" },

  date: { label: "Date", icon: Calendar, description: "Pick a date", group: "Advanced" },
  time: { label: "Time", icon: Clock, description: "Pick a time", group: "Advanced" },
  rating: { label: "Star rating", icon: Star, description: "1–10 stars", group: "Advanced" },
  linear_scale: { label: "Linear scale", icon: SlidersHorizontal, description: "Numeric range", group: "Advanced" },
  signature: { label: "Signature", icon: PenLine, description: "Draw signature", group: "Advanced" },
  matrix: { label: "Matrix grid", icon: Grid3x3, description: "Rows × columns", group: "Advanced" },
  file: { label: "File upload", icon: Upload, description: "Attach file", group: "Advanced" },

  section: { label: "Section", icon: Layers, description: "Group fields", group: "Layout" },
  heading: { label: "Heading", icon: Heading1, description: "Title block", group: "Layout" },
  paragraph: { label: "Paragraph", icon: Pilcrow, description: "Body copy", group: "Layout" },
  divider: { label: "Divider", icon: Minus, description: "Visual break", group: "Layout" },
};

export const FIELD_GROUPS: { name: string; types: FieldType[] }[] = [
  { name: "Basic", types: ["text", "textarea", "email", "number", "phone", "link"] },
  { name: "Choice", types: ["radio", "multi_select", "select", "checkbox"] },
  { name: "Advanced", types: ["date", "time", "rating", "linear_scale", "signature", "matrix", "file"] },
  { name: "Layout", types: ["section", "heading", "paragraph", "divider"] },
];

export function createField(type: FieldType): FormField {
  const base: FormField = {
    id: nanoid(8),
    type,
    label: FIELD_META[type].label,
    required: false,
  };
  switch (type) {
    case "text":
      return { ...base, label: "Short answer", placeholder: "Type your answer..." };
    case "textarea":
      return { ...base, label: "Long answer", placeholder: "Write a longer response..." };
    case "email":
      return { ...base, label: "Email address", placeholder: "you@company.com" };
    case "phone":
      return { ...base, label: "Phone number", placeholder: "+1 555 000 0000" };
    case "link":
      return { ...base, label: "Website", placeholder: "https://" };
    case "number":
      return { ...base, label: "Number", placeholder: "0" };
    case "radio":
    case "select":
    case "multi_select":
      return {
        ...base,
        options: [
          { id: nanoid(6), label: "Option one", value: "option-one" },
          { id: nanoid(6), label: "Option two", value: "option-two" },
          { id: nanoid(6), label: "Option three", value: "option-three" },
        ],
      };
    case "rating":
      return { ...base, label: "How would you rate this?", max: 5 };
    case "linear_scale":
      return {
        ...base,
        label: "On a scale",
        min: 1,
        max: 10,
        minLabel: "Not likely",
        maxLabel: "Very likely",
      };
    case "matrix":
      return {
        ...base,
        label: "Rate the following",
        rows: ["Quality", "Speed", "Support"],
        columns: ["Poor", "Okay", "Great"],
      };
    case "signature":
      return { ...base, label: "Signature" };
    case "section":
      return { ...base, label: "Section title", helperText: "Optional description" };
    case "heading":
      return { ...base, label: "Heading" };
    case "paragraph":
      return { ...base, label: "Add some descriptive text for your respondents." };
    case "divider":
      return { ...base, label: "" };
    default:
      return base;
  }
}
