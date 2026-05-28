import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { FormDoc, FormField, FormResponse } from "./types";
import { createField } from "./field-defs";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

interface History {
  past: FormDoc[];
  future: FormDoc[];
}

interface MorphState {
  forms: Record<string, FormDoc>;
  order: string[];
  responses: Record<string, FormResponse[]>; // formId -> []
  history: Record<string, History>;
  saveState: Record<string, "idle" | "saving" | "saved">;

  createForm: (title?: string) => string;
  duplicateForm: (id: string) => string;
  deleteForm: (id: string) => void;
  renameForm: (id: string, title: string) => void;

  // builder ops (push history)
  addField: (formId: string, field: FormField, index?: number) => void;
  updateField: (formId: string, fieldId: string, patch: Partial<FormField>) => void;
  removeField: (formId: string, fieldId: string) => void;
  duplicateField: (formId: string, fieldId: string) => void;
  reorderFields: (formId: string, fromId: string, toId: string) => void;

  undo: (formId: string) => void;
  redo: (formId: string) => void;
  canUndo: (formId: string) => boolean;
  canRedo: (formId: string) => boolean;

  setSaveState: (formId: string, state: "idle" | "saving" | "saved") => void;

  // responses
  submitResponse: (formId: string, values: Record<string, unknown>) => void;
  clearResponses: (formId: string) => void;
}

const HISTORY_LIMIT = 50;

function pushHistory(
  state: MorphState,
  formId: string,
  prev: FormDoc
): MorphState["history"] {
  const h = state.history[formId] ?? { past: [], future: [] };
  const past = [...h.past, prev].slice(-HISTORY_LIMIT);
  return { ...state.history, [formId]: { past, future: [] } };
}

export const useMorph = create<MorphState>()(
  persist(
    (set, get) => ({
      forms: {},
      order: [],
      responses: {},
      history: {},
      saveState: {},

      createForm: (title = "Untitled form") => {
        const id = nanoid(10);
        const now = Date.now();
        const form: FormDoc = {
          id,
          slug: `${slugify(title)}-${id.slice(0, 4)}`,
          title,
          description: "",
          fields: [],
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({
          forms: { ...s.forms, [id]: form },
          order: [id, ...s.order],
        }));
        return id;
      },

      duplicateForm: (id) => {
        const orig = get().forms[id];
        if (!orig) return id;
        const newId = nanoid(10);
        const now = Date.now();
        const copy: FormDoc = {
          ...orig,
          id: newId,
          slug: `${slugify(orig.title + " copy")}-${newId.slice(0, 4)}`,
          title: orig.title + " (copy)",
          fields: orig.fields.map((f) => ({ ...f, id: nanoid(8) })),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({
          forms: { ...s.forms, [newId]: copy },
          order: [newId, ...s.order],
        }));
        return newId;
      },

      deleteForm: (id) => {
        set((s) => {
          const { [id]: _, ...rest } = s.forms;
          const { [id]: __, ...resp } = s.responses;
          const { [id]: ___, ...hist } = s.history;
          return {
            forms: rest,
            order: s.order.filter((x) => x !== id),
            responses: resp,
            history: hist,
          };
        });
      },

      renameForm: (id, title) => {
        set((s) => {
          const f = s.forms[id];
          if (!f) return s;
          const history = pushHistory(s, id, f);
          return {
            history,
            forms: { ...s.forms, [id]: { ...f, title, updatedAt: Date.now() } },
          };
        });
      },

      addField: (formId, field, index) => {
        set((s) => {
          const f = s.forms[formId];
          if (!f) return s;
          const history = pushHistory(s, formId, f);
          const fields = [...f.fields];
          if (index === undefined) fields.push(field);
          else fields.splice(index, 0, field);
          return {
            history,
            forms: {
              ...s.forms,
              [formId]: { ...f, fields, updatedAt: Date.now() },
            },
          };
        });
      },

      updateField: (formId, fieldId, patch) => {
        set((s) => {
          const f = s.forms[formId];
          if (!f) return s;
          const history = pushHistory(s, formId, f);
          return {
            history,
            forms: {
              ...s.forms,
              [formId]: {
                ...f,
                updatedAt: Date.now(),
                fields: f.fields.map((x) =>
                  x.id === fieldId ? { ...x, ...patch } : x
                ),
              },
            },
          };
        });
      },

      removeField: (formId, fieldId) => {
        set((s) => {
          const f = s.forms[formId];
          if (!f) return s;
          const history = pushHistory(s, formId, f);
          return {
            history,
            forms: {
              ...s.forms,
              [formId]: {
                ...f,
                updatedAt: Date.now(),
                fields: f.fields.filter((x) => x.id !== fieldId),
              },
            },
          };
        });
      },

      duplicateField: (formId, fieldId) => {
        set((s) => {
          const f = s.forms[formId];
          if (!f) return s;
          const idx = f.fields.findIndex((x) => x.id === fieldId);
          if (idx === -1) return s;
          const history = pushHistory(s, formId, f);
          const copy = { ...f.fields[idx], id: nanoid(8) };
          const fields = [...f.fields];
          fields.splice(idx + 1, 0, copy);
          return {
            history,
            forms: {
              ...s.forms,
              [formId]: { ...f, fields, updatedAt: Date.now() },
            },
          };
        });
      },

      reorderFields: (formId, fromId, toId) => {
        set((s) => {
          const f = s.forms[formId];
          if (!f || fromId === toId) return s;
          const from = f.fields.findIndex((x) => x.id === fromId);
          const to = f.fields.findIndex((x) => x.id === toId);
          if (from === -1 || to === -1) return s;
          const history = pushHistory(s, formId, f);
          const fields = [...f.fields];
          const [moved] = fields.splice(from, 1);
          fields.splice(to, 0, moved);
          return {
            history,
            forms: {
              ...s.forms,
              [formId]: { ...f, fields, updatedAt: Date.now() },
            },
          };
        });
      },

      undo: (formId) => {
        set((s) => {
          const h = s.history[formId];
          const f = s.forms[formId];
          if (!h || !f || h.past.length === 0) return s;
          const prev = h.past[h.past.length - 1];
          const past = h.past.slice(0, -1);
          const future = [f, ...h.future].slice(0, HISTORY_LIMIT);
          return {
            history: { ...s.history, [formId]: { past, future } },
            forms: { ...s.forms, [formId]: prev },
          };
        });
      },

      redo: (formId) => {
        set((s) => {
          const h = s.history[formId];
          const f = s.forms[formId];
          if (!h || !f || h.future.length === 0) return s;
          const next = h.future[0];
          const future = h.future.slice(1);
          const past = [...h.past, f].slice(-HISTORY_LIMIT);
          return {
            history: { ...s.history, [formId]: { past, future } },
            forms: { ...s.forms, [formId]: next },
          };
        });
      },

      canUndo: (formId) => (get().history[formId]?.past.length ?? 0) > 0,
      canRedo: (formId) => (get().history[formId]?.future.length ?? 0) > 0,

      setSaveState: (formId, state) =>
        set((s) => ({ saveState: { ...s.saveState, [formId]: state } })),

      submitResponse: (formId, values) => {
        const resp: FormResponse = {
          id: nanoid(10),
          formId,
          values,
          submittedAt: Date.now(),
        };
        set((s) => ({
          responses: {
            ...s.responses,
            [formId]: [...(s.responses[formId] ?? []), resp],
          },
        }));
      },

      clearResponses: (formId) =>
        set((s) => ({
          responses: { ...s.responses, [formId]: [] },
        })),
    }),
    {
      name: "morph-storage-v1",
      partialize: (s) => ({
        forms: s.forms,
        order: s.order,
        responses: s.responses,
      }),
    }
  )
);

export function useFormBySlug(slug: string): FormDoc | undefined {
  return useMorph((s) => Object.values(s.forms).find((f) => f.slug === slug));
}

// seed example forms once
export function seedIfEmpty() {
  const s = useMorph.getState();
  if (s.order.length > 0) return;
  const id = s.createForm("Q4 Product Feedback");
  s.addField(id, createField("text"));
  s.addField(id, { ...createField("email"), required: true });
  s.addField(id, createField("textarea"));
  s.addField(id, createField("rating"));
  s.createForm("Event Registration");
  s.createForm("Lead Gen Survey");
}
