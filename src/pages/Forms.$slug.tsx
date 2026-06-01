import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { useFormBySlug, useMorph } from "../lib/store";
import type { FormField } from "../lib/types";
import { FieldRender } from "../components/FieldRender";
import Logo from "../components/Logo";
import { Check } from "lucide-react";



function readable(hex: string): string {
  const m = hex.replace("#", "");
  if (m.length !== 6) return "#000";
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#0a0a0a" : "#fafafa";
}

import { isInputField } from "../lib/types";

function validateField(f: FormField, v: unknown): string | null {
  if (!isInputField(f.type)) return null;
  const empty =
    v === undefined ||
    v === null ||
    v === "" ||
    (Array.isArray(v) && v.length === 0) ||
    (typeof v === "object" && v !== null && Object.keys(v).length === 0);
  if (f.required && empty) return "This field is required";
  if (empty) return null;
  if (f.type === "email" && typeof v === "string") {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return "Enter a valid email";
  }
  if (f.type === "link" && typeof v === "string") {
    try { new URL(v); } catch { return "Enter a valid URL"; }
  }
  if (f.type === "phone" && typeof v === "string") {
    if (!/^[+\d][\d\s()-]{5,}$/.test(v)) return "Enter a valid phone number";
  }
  if (f.type === "number" && typeof v === "string" && v !== "") {
    const n = Number(v);
    if (Number.isNaN(n)) return "Must be a number";
    if (f.min !== undefined && n < f.min) return `Min ${f.min}`;
    if (f.max !== undefined && n > f.max) return `Max ${f.max}`;
  }
  if (f.type === "text" && f.pattern && typeof v === "string") {
    try {
      const re = new RegExp(f.pattern);
      if (!re.test(v)) return "Doesn't match required format";
    } catch {
      /* invalid pattern, skip */
    }
  }
  if (f.type === "matrix" && f.required) {
    const rows = f.rows ?? [];
    const ok = typeof v === "object" && v !== null && rows.every((r) => (v as Record<string, string>)[r]);
    if (!ok) return "Please answer every row";
  }
  return null;
}
const PublicForm = () => {
  const { slug } = useParams<{ slug: string }>();
  if (!slug) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h2 className="mb-2 text-xl font-medium">Invalid form URL</h2>
        <Link to="/" className="text-sm underline">Back home</Link>
      </div>
    );
  }
  const form = useFormBySlug(slug);
  const submitResponse = useMorph((s) => s.submitResponse);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!form) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h2 className="mb-2 text-xl font-medium">Form not found</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          This form may have been deleted or never existed.
        </p>
        <Link to="/" className="text-sm underline">
          Back home
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const f of form.fields) {
      const err = validateField(f, values[f.id]);
      if (err) errs[f.id] = err;
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    submitResponse(form.id, values);
    setSubmitted(true);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
          <Logo />
          <span className="text-xs text-muted-foreground">Powered by Morph</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-grow px-6 py-16">
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center rounded-2xl bg-surface-sunken/40 px-6 py-20 text-center ring-1 ring-border"
          >
            <div className="mb-6 inline-flex size-14 items-center justify-center rounded-full bg-foreground text-background">
              <Check className="size-6" />
            </div>
            <h2 className="mb-2 text-2xl font-medium">Thank you</h2>
            <p className="mb-8 max-w-sm text-sm text-muted-foreground">
              Your response has been submitted. You can close this window now.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setValues({});
              }}
              className="text-sm text-muted-foreground underline hover:text-foreground"
            >
              Submit another response
            </button>
          </motion.div>
        ) : (
          <motion.form
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="rounded-2xl bg-surface-sunken/40 p-8 ring-1 ring-border md:p-12"
          >
            <div className="mb-8">
              <h1 className="mb-2 text-3xl font-medium tracking-tight">
                {form.title}
              </h1>
              {form.description && (
                <p className="text-sm text-muted-foreground">{form.description}</p>
              )}
            </div>
            {form.fields.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                This form has no questions yet.
              </p>
            ) : (
              <div className="space-y-6">
                {form.fields.map((f) => (
                  <FieldRender
                    key={f.id}
                    field={f}
                    value={values[f.id]}
                    onChange={(v) =>
                      setValues((prev) => ({ ...prev, [f.id]: v }))
                    }
                    error={errors[f.id]}
                  />
                ))}
                <button
                  type="submit"
                  style={form.theme ? { background: form.theme.accent, color: readable(form.theme.accent) } : undefined}
                  className="mt-4 w-full rounded-md bg-foreground py-3 text-sm font-medium text-background transition-transform hover:scale-[1.01]"
                >
                  Submit
                </button>
              </div>
            )}
          </motion.form>
        )}
      </main>
    </div>
  );
}

export default PublicForm;
