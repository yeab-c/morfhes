import { useNavigate, Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Trash2,
  Copy,
  GripVertical,
  Share2,
  BarChart3,
  Plus,
  X,
  Paintbrush,
  Settings2,
  Eye,
  MoreHorizontal,
  ChevronRight,
  Image as ImageIcon,
  Type as TypeIcon,
} from "lucide-react";
import { useMorph } from "../lib/store";
import { FIELD_META, FIELD_GROUPS, createField } from "../lib/field-defs";
import type { FieldType, FormField, FormTheme } from "../lib/types";
import { isInputField } from "../lib/types";
import { FieldRender } from "../components/FieldRender";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Switch } from "../components/ui/switch";
import { Label } from "../components/ui/label";
import Logo from "../components/Logo";
import { nanoid } from "nanoid";
import { toast } from "sonner";

type Device = "desktop" | "tablet" | "mobile";

const DEFAULT_THEME: FormTheme = {
  accent: "#f4f4f5",
  background: "default",
  density: "comfortable",
  cornerStyle: "soft",
};

/* ---- hook: detect mobile viewport ---- */
function useIsMobile(breakpoint = 768) {
  const [m, setM] = useState(() => window.innerWidth < breakpoint);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const h = (e: MediaQueryListEvent) => setM(e.matches);
    mq.addEventListener("change", h);
    setM(mq.matches);
    return () => mq.removeEventListener("change", h);
  }, [breakpoint]);
  return m;
}

const Builder = () => {
  const { formId } = useParams<{ formId: string }>();
  if (!formId) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        <div>
          <h2 className="mb-2 text-lg font-medium">Invalid form ID</h2>
          <Link to="/dashboard" className="text-sm text-muted-foreground underline">Back to dashboard</Link>
        </div>
      </div>
    );
  }
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const form = useMorph((s) => s.forms[formId]);
  const addField = useMorph((s) => s.addField);
  const updateField = useMorph((s) => s.updateField);
  const removeField = useMorph((s) => s.removeField);
  const duplicateField = useMorph((s) => s.duplicateField);
  const reorderFields = useMorph((s) => s.reorderFields);
  const undo = useMorph((s) => s.undo);
  const redo = useMorph((s) => s.redo);
  const setSaveState = useMorph((s) => s.setSaveState);
  const saveState = useMorph((s) => s.saveState[formId] ?? "idle");
  const renameForm = useMorph((s) => s.renameForm);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<
    { kind: "palette"; fieldType: FieldType } | { kind: "field"; fieldId: string } | null
  >(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [rightTab, setRightTab] = useState<"preview" | "field" | "design">("preview");

  // mobile-only states
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!form) return;
    setSaveState(formId, "saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaveState(formId, "saved"), 600);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [form, formId, setSaveState]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undo(formId); }
      else if ((mod && e.key.toLowerCase() === "z" && e.shiftKey) || (mod && e.key.toLowerCase() === "y")) { e.preventDefault(); redo(formId); }
      else if (selectedId && (e.key === "Backspace" || e.key === "Delete")) {
        const tag = (e.target as HTMLElement).tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA") {
          e.preventDefault();
          removeField(formId, selectedId);
          setSelectedId(null);
        }
      } else if (selectedId && mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateField(formId, selectedId);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [formId, selectedId, undo, redo, removeField, duplicateField]);

  // Use both PointerSensor and TouchSensor for mobile drag-and-drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const onDragStart = (e: DragStartEvent) => {
    const d = e.active.data.current as { kind?: string; fieldType?: FieldType } | undefined;
    if (d?.kind === "palette" && d.fieldType) {
      setActiveDrag({ kind: "palette", fieldType: d.fieldType });
      // Auto-close bottom sheet on mobile when dragging starts
      if (isMobile) setSheetOpen(false);
    }
    else if (d?.kind === "field") setActiveDrag({ kind: "field", fieldId: e.active.id as string });
  };

  const onDragEnd = (e: DragEndEvent) => {
    setActiveDrag(null);
    if (!form) return;
    const { active, over } = e;
    if (!over) return;
    const ad = active.data.current as { kind?: string; fieldType?: FieldType } | undefined;
    if (ad?.kind === "palette" && ad.fieldType) {
      const field = createField(ad.fieldType);
      let idx: number | undefined = undefined;
      if (over.id !== "canvas-drop") {
        idx = form.fields.findIndex((f) => f.id === over.id);
        if (idx === -1) idx = undefined;
      }
      addField(formId, field, idx);
      setSelectedId(field.id);
      if (isInputField(field.type)) setRightTab("field");
      return;
    }
    if (ad?.kind === "field" && active.id !== over.id && over.id !== "canvas-drop") {
      reorderFields(formId, active.id as string, over.id as string);
    }
  };

  if (!form) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        <div>
          <h2 className="mb-2 text-lg font-medium">Form not found</h2>
          <Link to="/dashboard" className="text-sm text-muted-foreground underline">Back to dashboard</Link>
        </div>
      </div>
    );
  }

  const selected = form.fields.find((f) => f.id === selectedId) ?? null;
  const theme = form.theme ?? DEFAULT_THEME;

  const onSelectField = (id: string | null) => {
    setSelectedId(id);
    if (id) {
      const f = form.fields.find((x) => x.id === id);
      if (f && isInputField(f.type)) setRightTab("field");
      // On mobile, auto-open the inspector drawer
      if (isMobile) setDrawerOpen(true);
    }
  };

  // Mobile: tap-to-add from bottom sheet
  const handleMobileAdd = (type: FieldType) => {
    const field = createField(type);
    addField(formId, field);
    setSelectedId(field.id);
    if (isInputField(field.type)) setRightTab("field");
    setSheetOpen(false);
    if (isMobile) setDrawerOpen(true);
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* ---- Header ---- */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background/80 px-3 md:px-4 backdrop-blur">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          <Link to="/dashboard" className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <ArrowLeft className="size-4" />
          </Link>
          <Logo />
          <span className="text-border hidden md:inline">/</span>
          <input
            value={form.title}
            onChange={(e) => renameForm(formId, e.target.value)}
            className="min-w-0 w-28 md:w-40 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground truncate"
          />
          <SaveIndicator state={saveState} />
        </div>
        <div className="flex items-center gap-1.5">
          {/* Desktop-only controls */}
          <div className="hidden md:flex items-center gap-1.5">
            <DeviceSwitcher device={device} setDevice={setDevice} />
            <div className="mx-1 h-5 w-px bg-border" />
            <IconBtn onClick={() => undo(formId)} label="Undo (⌘Z)" icon={<Undo2 className="size-4" />} />
            <IconBtn onClick={() => redo(formId)} label="Redo (⌘⇧Z)" icon={<Redo2 className="size-4" />} />
            <div className="mx-1 h-5 w-px bg-border" />
            <button
              onClick={() => {
                const url = `${window.location.origin}/forms/${form.slug}`;
                navigator.clipboard.writeText(url);
                toast("Share link copied");
              }}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Share2 className="size-3.5" /> Share
            </button>
            <Link
              to={`/responses/${formId}`}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <BarChart3 className="size-3.5" /> Responses
            </Link>
          </div>

          {/* Mobile: undo/redo + overflow menu */}
          <div className="flex md:hidden items-center gap-0.5">
            <IconBtn onClick={() => undo(formId)} label="Undo" icon={<Undo2 className="size-4" />} />
            <IconBtn onClick={() => redo(formId)} label="Redo" icon={<Redo2 className="size-4" />} />
            <div className="relative">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <MoreHorizontal className="size-4" />
              </button>
              <AnimatePresence>
                {mobileMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMobileMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full z-50 mt-1 w-48 rounded-lg bg-surface-raised py-1 shadow-xl ring-1 ring-border"
                    >
                      <button
                        onClick={() => {
                          const url = `${window.location.origin}/forms/${form.slug}`;
                          navigator.clipboard.writeText(url);
                          toast("Share link copied");
                          setMobileMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-foreground hover:bg-muted"
                      >
                        <Share2 className="size-4 text-muted-foreground" /> Share link
                      </button>
                      <Link
                        to={`/responses/${formId}`}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-foreground hover:bg-muted"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <BarChart3 className="size-4 text-muted-foreground" /> Responses
                      </Link>
                      <button
                        onClick={() => { setDrawerOpen(true); setRightTab("design"); setMobileMenuOpen(false); }}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-foreground hover:bg-muted"
                      >
                        <Paintbrush className="size-4 text-muted-foreground" /> Customize
                      </button>
                      <button
                        onClick={() => { setDrawerOpen(true); setRightTab("preview"); setMobileMenuOpen(false); }}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-foreground hover:bg-muted"
                      >
                        <Eye className="size-4 text-muted-foreground" /> Preview
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          <button
            onClick={() => navigate(`/forms/${form.slug}`)}
            className="rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background"
          >
            Publish
          </button>
        </div>
      </header>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <div className="flex min-h-0 flex-1">
          {/* Desktop sidebar palette */}
          <ComponentPalette />

          {/* Canvas */}
          <Canvas
            form={form}
            selectedId={selectedId}
            setSelectedId={onSelectField}
            onDelete={(id) => { removeField(formId, id); setSelectedId(null); }}
            onDuplicate={(id) => duplicateField(formId, id)}
            isMobile={isMobile}
          />

          {/* Desktop inspector panel */}
          <Inspector
            tab={rightTab}
            setTab={setRightTab}
            field={selected}
            device={device}
            form={form}
            theme={theme}
            onChange={(patch) => selected && updateField(formId, selected.id, patch)}
            onThemeChange={(patch) => {
              const next = { ...theme, ...patch };
              useMorph.setState((s) => ({
                forms: { ...s.forms, [formId]: { ...form, theme: next, updatedAt: Date.now() } },
              }));
            }}
          />
        </div>

        {/* ---- Mobile: FAB (Add field) ---- */}
        {isMobile && (
          <button
            className="builder-fab"
            onClick={() => setSheetOpen(true)}
            aria-label="Add field"
          >
            <Plus className="size-6" />
          </button>
        )}

        {/* ---- Mobile: Bottom Sheet (Component Palette) ---- */}
        <AnimatePresence>
          {isMobile && sheetOpen && (
            <>
              <motion.div
                className="builder-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSheetOpen(false)}
              />
              <motion.div
                className="bottom-sheet"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", stiffness: 380, damping: 36 }}
              >
                <div className="bottom-sheet-handle" />
                <div className="flex items-center justify-between px-4 pb-2 pt-1">
                  <span className="text-sm font-medium text-foreground">Add Field</span>
                  <button onClick={() => setSheetOpen(false)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                    <X className="size-4" />
                  </button>
                </div>
                <div className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-6">
                  <div className="space-y-4">
                    {FIELD_GROUPS.map((g) => (
                      <div key={g.name}>
                        <div className="mb-2 px-1.5 text-[10px] font-medium uppercase tracking-widest text-muted-foreground/70">
                          {g.name}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {g.types.map((t) => {
                            const meta = FIELD_META[t];
                            const Icon = meta.icon;
                            return (
                              <button
                                key={t}
                                onClick={() => handleMobileAdd(t)}
                                className="flex items-center gap-2.5 rounded-lg bg-surface-sunken/60 px-3 py-3 text-left ring-1 ring-border transition-all active:scale-[0.97] hover:ring-foreground/20"
                              >
                                <Icon className="size-4 shrink-0 text-muted-foreground" />
                                <div className="min-w-0">
                                  <div className="truncate text-sm text-foreground/90">{meta.label}</div>
                                  <div className="truncate text-[10px] text-muted-foreground">{meta.description}</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ---- Mobile: Inspector Drawer ---- */}
        <AnimatePresence>
          {isMobile && drawerOpen && (
            <>
              <motion.div
                className="builder-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDrawerOpen(false)}
              />
              <motion.div
                className="inspector-drawer"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 380, damping: 36 }}
              >
                <div className="flex shrink-0 items-center justify-between border-b border-border p-3">
                  <div className="inline-flex rounded-md bg-background p-0.5 ring-1 ring-border">
                    {([
                      { id: "preview" as const, label: "Preview", icon: <Eye className="size-3.5" /> },
                      { id: "field" as const, label: "Field", icon: <Settings2 className="size-3.5" /> },
                      { id: "design" as const, label: "Design", icon: <Paintbrush className="size-3.5" /> },
                    ]).map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setRightTab(t.id)}
                        className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium ${
                          rightTab === t.id ? "bg-surface-raised text-foreground" : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {t.icon}
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setDrawerOpen(false)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                    <X className="size-4" />
                  </button>
                </div>
                <div className="scrollbar-thin flex-1 overflow-y-auto p-4">
                  {rightTab === "preview" ? (
                    <DevicePreview device="mobile" form={form} theme={theme} />
                  ) : rightTab === "design" ? (
                    <DesignPanel form={form} theme={theme} onThemeChange={(patch) => {
                      const next = { ...theme, ...patch };
                      useMorph.setState((s) => ({
                        forms: { ...s.forms, [formId]: { ...form, theme: next, updatedAt: Date.now() } },
                      }));
                    }} />
                  ) : selected ? (
                    <FieldSettings field={selected} onChange={(patch) => updateField(formId, selected.id, patch)} />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center py-16">
                      <p className="mb-1 text-sm text-foreground">No field selected</p>
                      <p className="max-w-[220px] text-xs text-muted-foreground">
                        Tap a field on the canvas to edit its label, validation, and options.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <DragOverlay dropAnimation={{ duration: 180 }}>
          {activeDrag?.kind === "palette" && (
            <div className="flex items-center gap-2 rounded-md bg-surface-raised px-3 py-2 text-sm shadow-2xl ring-1 ring-border">
              {(() => {
                const Icon = FIELD_META[activeDrag.fieldType].icon;
                return <Icon className="size-3.5 text-muted-foreground" />;
              })()}
              {FIELD_META[activeDrag.fieldType].label}
            </div>
          )}
          {activeDrag?.kind === "field" && form.fields.find((f) => f.id === activeDrag.fieldId) && (
            <div className="rounded-xl bg-surface-raised p-4 shadow-2xl ring-1 ring-border">
              <div className="text-sm font-medium">{form.fields.find((f) => f.id === activeDrag.fieldId)?.label}</div>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function IconBtn({ onClick, label, icon }: { onClick: () => void; label: string; icon: React.ReactNode; }) {
  return (
    <button title={label} onClick={onClick} className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
      {icon}
    </button>
  );
}

function SaveIndicator({ state }: { state: "idle" | "saving" | "saved" }) {
  return (
    <span className="ml-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={`size-1.5 rounded-full ${state === "saving" ? "animate-pulse bg-yellow-500" : "bg-green-500"}`} />
      <span className="hidden md:inline">{state === "saving" ? "Saving…" : "Saved"}</span>
    </span>
  );
}

function DeviceSwitcher({ device, setDevice }: { device: Device; setDevice: (d: Device) => void }) {
  const items: { id: Device; icon: React.ReactNode }[] = [
    { id: "desktop", icon: <Monitor className="size-3.5" /> },
    { id: "tablet", icon: <Tablet className="size-3.5" /> },
    { id: "mobile", icon: <Smartphone className="size-3.5" /> },
  ];
  return (
    <div className="inline-flex rounded-md bg-surface-sunken p-0.5 ring-1 ring-border">
      {items.map((it) => (
        <button
          key={it.id}
          onClick={() => setDevice(it.id)}
          className={`inline-flex size-7 items-center justify-center rounded transition-colors ${
            device === it.id ? "bg-surface-raised text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {it.icon}
        </button>
      ))}
    </div>
  );
}

/* ---------- Component palette (desktop sidebar) ---------- */
function ComponentPalette() {
  return (
    <aside className="scrollbar-thin hidden w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-surface-sunken/30 md:flex">
      <div className="sticky top-0 z-10 border-b border-border bg-surface-sunken/80 p-4 backdrop-blur">
        <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Components</span>
      </div>
      <div className="space-y-5 p-3">
        {FIELD_GROUPS.map((g) => (
          <div key={g.name}>
            <div className="mb-2 px-1.5 text-[10px] font-medium uppercase tracking-widest text-muted-foreground/70">
              {g.name}
            </div>
            <div className="space-y-1">
              {g.types.map((t) => (
                <PaletteItem key={t} type={t} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

function PaletteItem({ type }: { type: FieldType }) {
  const meta = FIELD_META[type];
  const Icon = meta.icon;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { kind: "palette", fieldType: type },
  });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`group flex cursor-grab items-center gap-2.5 rounded-md bg-surface-raised px-2.5 py-2 ring-1 ring-border transition-all hover:ring-foreground/20 active:cursor-grabbing ${
        isDragging ? "opacity-30" : ""
      }`}
    >
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate text-sm text-foreground/90">{meta.label}</span>
    </div>
  );
}

/* ---------- Canvas ---------- */
function Canvas({
  form,
  selectedId,
  setSelectedId,
  onDelete,
  onDuplicate,
  isMobile,
}: {
  form: ReturnType<typeof useMorph.getState>["forms"][string];
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  isMobile: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "canvas-drop" });
  return (
    <main className="scrollbar-thin flex-1 overflow-y-auto bg-background pb-20 md:pb-0">
      <div className="mx-auto max-w-2xl px-4 py-6 md:px-10 md:py-12">
        <div className="mb-6 md:mb-8">
          <h2 className="mb-1 text-xl md:text-2xl font-medium tracking-tight">{form.title}</h2>
          <p className="text-xs md:text-sm text-muted-foreground">
            {form.fields.length} {form.fields.length === 1 ? "block" : "blocks"} · {isMobile ? "tap to edit, hold to reorder" : "click to edit, drag to reorder"}
          </p>
        </div>
        <div
          ref={setNodeRef}
          className={`min-h-[300px] md:min-h-[400px] rounded-xl transition-colors ${
            isOver && form.fields.length === 0 ? "bg-foreground/5 ring-2 ring-dashed ring-foreground/20" : ""
          }`}
        >
          {form.fields.length === 0 ? (
            <div className="flex h-[300px] md:h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center px-6">
              <div className="mb-3 inline-flex size-12 items-center justify-center rounded-xl bg-surface-sunken ring-1 ring-border">
                <Plus className="size-5 text-muted-foreground" />
              </div>
              <p className="mb-1.5 text-sm text-muted-foreground">
                {isMobile ? "Tap the + button below to add fields." : "Drag a component here to begin."}
              </p>
              <p className="text-xs text-muted-foreground/70">
                {isMobile ? "Or use the menu to customize your form." : "Or click any item in the left panel."}
              </p>
            </div>
          ) : (
            <SortableContext items={form.fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {form.fields.map((field) => (
                  <SortableField
                    key={field.id}
                    field={field}
                    selected={selectedId === field.id}
                    onSelect={() => setSelectedId(field.id)}
                    onDelete={() => onDelete(field.id)}
                    onDuplicate={() => onDuplicate(field.id)}
                  />
                ))}
              </div>
            </SortableContext>
          )}
        </div>
      </div>
    </main>
  );
}

function SortableField({
  field, selected, onSelect, onDelete, onDuplicate,
}: { field: FormField; selected: boolean; onSelect: () => void; onDelete: () => void; onDuplicate: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id, data: { kind: "field" } });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 };
  const isLayout = !isInputField(field.type);

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group relative cursor-pointer rounded-xl p-4 md:p-5 transition-all ${
        isLayout ? "bg-transparent" : "bg-surface-sunken/40"
      } ${selected ? "ring-2 ring-foreground/30" : "ring-1 ring-border hover:ring-foreground/15"}`}
    >
      <div className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100">
        <button {...attributes} {...listeners} onClick={(e) => e.stopPropagation()} className="flex size-8 md:size-6 cursor-grab items-center justify-center text-muted-foreground active:cursor-grabbing">
          <GripVertical className="size-4 md:size-3.5" />
        </button>
      </div>
      <div className="pl-5">
        <FieldRender field={field} value="" onChange={() => {}} />
      </div>
      {selected && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -top-3 right-3 flex items-center gap-0.5 rounded-md bg-surface-raised p-0.5 shadow-lg ring-1 ring-border"
        >
          <button onClick={(e) => { e.stopPropagation(); onDuplicate(); }} className="flex size-8 md:size-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground" title="Duplicate (⌘D)">
            <Copy className="size-4 md:size-3.5" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="flex size-8 md:size-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-destructive" title="Delete (⌫)">
            <Trash2 className="size-4 md:size-3.5" />
          </button>
        </motion.div>
      )}
    </div>
  );
}

/* ---------- Inspector (desktop panel) ---------- */
function Inspector({
  tab, setTab, field, form, device, theme, onChange, onThemeChange,
}: {
  tab: "preview" | "field" | "design";
  setTab: (t: "preview" | "field" | "design") => void;
  field: FormField | null;
  form: ReturnType<typeof useMorph.getState>["forms"][string];
  device: Device;
  theme: FormTheme;
  onChange: (patch: Partial<FormField>) => void;
  onThemeChange: (patch: Partial<FormTheme>) => void;
}) {
  const tabs: { id: typeof tab; label: string; icon: React.ReactNode }[] = [
    { id: "preview", label: "Preview", icon: <Eye className="size-3.5" /> },
    { id: "field", label: "Field", icon: <Settings2 className="size-3.5" /> },
    { id: "design", label: "Design", icon: <Paintbrush className="size-3.5" /> },
  ];

  return (
    <aside className="hidden w-[380px] shrink-0 flex-col border-l border-border bg-surface-sunken/30 lg:flex">
      <div className="flex shrink-0 items-center justify-between border-b border-border p-3">
        <div className="inline-flex rounded-md bg-background p-0.5 ring-1 ring-border">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${
                tab === t.id ? "bg-surface-raised text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="scrollbar-thin flex-1 overflow-y-auto p-4">
        {tab === "preview" ? (
          <DevicePreview device={device} form={form} theme={theme} />
        ) : tab === "design" ? (
          <DesignPanel form={form} theme={theme} onThemeChange={onThemeChange} />
        ) : field ? (
          <FieldSettings field={field} onChange={onChange} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="mb-1 text-sm text-foreground">No field selected</p>
            <p className="max-w-[220px] text-xs text-muted-foreground">
              Click a field on the canvas to edit its label, validation, and options.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

/* ---------- Device-frame preview ---------- */
function DevicePreview({
  device, form, theme,
}: { device: Device; form: ReturnType<typeof useMorph.getState>["forms"][string]; theme: FormTheme }) {
  const frame =
    device === "mobile"
      ? "w-[260px] h-[520px] rounded-[36px] border-[10px] border-foreground/15 shadow-2xl"
      : device === "tablet"
      ? "w-[340px] h-[460px] rounded-[24px] border-[8px] border-foreground/15 shadow-2xl"
      : "w-full h-[520px] rounded-[10px] border-[6px] border-foreground/10 shadow-xl";
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">{device}</div>
      <div className={`relative overflow-hidden bg-background ${frame}`}>
        {device !== "desktop" && (
          <div className="absolute left-1/2 top-2 z-10 h-1 w-12 -translate-x-1/2 rounded-full bg-foreground/20" />
        )}
        <div className="scrollbar-thin h-full overflow-y-auto p-4">
          <FormThemePreview form={form} theme={theme} />
        </div>
      </div>
    </div>
  );
}

function FormThemePreview({ form, theme }: { form: ReturnType<typeof useMorph.getState>["forms"][string]; theme: FormTheme }) {
  const bg = theme.background === "soft" ? "bg-surface-sunken" : theme.background === "grid" ? "grid-bg bg-background" : "bg-background";
  const radius = theme.cornerStyle === "soft" ? "rounded-xl" : "rounded-sm";
  const gap = theme.density === "compact" ? "space-y-3" : "space-y-5";
  const fontClass = theme.fontFamily === "inter" ? "font-inter" : theme.fontFamily === "dm-sans" ? "font-dm-sans" : "font-instrument";
  const fontSizeClass = theme.fontSize === "small" ? "text-xs" : theme.fontSize === "large" ? "text-base" : "text-sm";

  const btnStyle = (() => {
    const base = `mt-2 w-full py-2.5 font-medium ${radius} ${fontSizeClass} transition-all`;
    switch (theme.buttonStyle) {
      case "outline":
        return { className: `${base} bg-transparent border-2`, style: { borderColor: theme.accent, color: theme.accent } };
      case "ghost":
        return { className: `${base} bg-transparent`, style: { color: theme.accent } };
      default:
        return { className: base, style: { background: theme.accent, color: pickReadable(theme.accent) } };
    }
  })();

  return (
    <div className={`${bg} ${radius} ${fontClass} p-4`}>
      {theme.coverImage && (
        <div className="mb-3 overflow-hidden rounded-lg">
          <img src={theme.coverImage} alt="Cover" className="h-24 w-full object-cover" />
        </div>
      )}
      <h3 className="mb-1 text-sm font-medium">{form.title}</h3>
      {form.description && <p className="mb-3 text-[11px] text-muted-foreground">{form.description}</p>}
      {theme.showProgressBar && form.fields.length > 0 && (
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken">
          <div className="h-full rounded-full transition-all" style={{ width: "40%", background: theme.accent }} />
        </div>
      )}
      {form.fields.length === 0 ? (
        <p className="text-xs text-muted-foreground">Add fields to preview your form.</p>
      ) : (
        <div className={gap}>
          {form.fields.map((f) => (
            <FieldRender key={f.id} field={f} value="" onChange={() => {}} />
          ))}
          <button
            className={btnStyle.className}
            style={btnStyle.style}
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}

function pickReadable(hex: string): string {
  const m = hex.replace("#", "");
  if (m.length !== 6) return "#000";
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#0a0a0a" : "#fafafa";
}

/* ---------- Design panel (enhanced) ---------- */
function DesignPanel({
  form, theme, onThemeChange,
}: { form: ReturnType<typeof useMorph.getState>["forms"][string]; theme: FormTheme; onThemeChange: (patch: Partial<FormTheme>) => void }) {
  const updateMeta = useMorph((s) => s.renameForm);
  const setDescription = (desc: string) => {
    useMorph.setState((s) => {
      const f = s.forms[form.id];
      if (!f) return s;
      return { forms: { ...s.forms, [form.id]: { ...f, description: desc, updatedAt: Date.now() } } };
    });
  };

  const accents = ["#f4f4f5", "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

  return (
    <div className="space-y-6">
      <Section title="Form details">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Title</Label>
          <Input value={form.title} onChange={(e) => updateMeta(form.id, e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Description</Label>
          <Textarea rows={2} value={form.description ?? ""} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </Section>

      <Section title="Accent color">
        <div className="flex flex-wrap gap-2">
          {accents.map((c) => (
            <button
              key={c}
              onClick={() => onThemeChange({ accent: c })}
              className={`size-7 rounded-full ring-2 transition-all ${
                theme.accent === c ? "ring-foreground" : "ring-border hover:ring-foreground/40"
              }`}
              style={{ background: c }}
              aria-label={c}
            />
          ))}
          <label className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-dashed border-border text-[10px] text-muted-foreground hover:border-foreground/40">
            +
            <input
              type="color"
              value={theme.accent}
              onChange={(e) => onThemeChange({ accent: e.target.value })}
              className="invisible h-0 w-0"
            />
          </label>
        </div>
      </Section>

      <Section title="Typography">
        <div className="space-y-3">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">Font family</Label>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { v: "instrument" as const, l: "Instrument", cls: "font-instrument" },
                { v: "inter" as const, l: "Inter", cls: "font-inter" },
                { v: "dm-sans" as const, l: "DM Sans", cls: "font-dm-sans" },
              ]).map((f) => (
                <button
                  key={f.v}
                  onClick={() => onThemeChange({ fontFamily: f.v })}
                  className={`rounded-md px-2 py-2 text-xs font-medium ring-1 transition-all ${f.cls} ${
                    (theme.fontFamily ?? "instrument") === f.v
                      ? "bg-surface-raised text-foreground ring-foreground/30"
                      : "bg-transparent text-muted-foreground ring-border hover:text-foreground"
                  }`}
                >
                  {f.l}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">Font size</Label>
            <SegBtn
              value={theme.fontSize ?? "medium"}
              onChange={(v) => onThemeChange({ fontSize: v as FormTheme["fontSize"] })}
              options={[{ v: "small", l: "Small" }, { v: "medium", l: "Medium" }, { v: "large", l: "Large" }]}
            />
          </div>
        </div>
      </Section>

      <Section title="Background">
        <SegBtn
          value={theme.background}
          onChange={(v) => onThemeChange({ background: v as FormTheme["background"] })}
          options={[
            { v: "default", l: "Default" },
            { v: "soft", l: "Soft" },
            { v: "grid", l: "Grid" },
          ]}
        />
      </Section>

      <Section title="Corners">
        <SegBtn
          value={theme.cornerStyle}
          onChange={(v) => onThemeChange({ cornerStyle: v as FormTheme["cornerStyle"] })}
          options={[{ v: "soft", l: "Soft" }, { v: "sharp", l: "Sharp" }]}
        />
      </Section>

      <Section title="Density">
        <SegBtn
          value={theme.density}
          onChange={(v) => onThemeChange({ density: v as FormTheme["density"] })}
          options={[{ v: "comfortable", l: "Comfortable" }, { v: "compact", l: "Compact" }]}
        />
      </Section>

      <Section title="Button style">
        <SegBtn
          value={theme.buttonStyle ?? "filled"}
          onChange={(v) => onThemeChange({ buttonStyle: v as FormTheme["buttonStyle"] })}
          options={[{ v: "filled", l: "Filled" }, { v: "outline", l: "Outline" }, { v: "ghost", l: "Ghost" }]}
        />
      </Section>

      <Section title="Label position">
        <SegBtn
          value={theme.labelPosition ?? "top"}
          onChange={(v) => onThemeChange({ labelPosition: v as FormTheme["labelPosition"] })}
          options={[{ v: "top", l: "Stacked" }, { v: "left", l: "Inline" }]}
        />
      </Section>

      <Section title="Cover image">
        <div className="space-y-2">
          <Input
            placeholder="Paste image URL..."
            value={theme.coverImage ?? ""}
            onChange={(e) => onThemeChange({ coverImage: e.target.value || undefined })}
          />
          {theme.coverImage && (
            <div className="relative overflow-hidden rounded-lg">
              <img src={theme.coverImage} alt="Cover preview" className="h-20 w-full object-cover" />
              <button
                onClick={() => onThemeChange({ coverImage: undefined })}
                className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-md bg-background/80 text-foreground backdrop-blur hover:bg-background"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </Section>

      <Section title="Options">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Progress bar</Label>
            <Switch checked={!!theme.showProgressBar} onCheckedChange={(v) => onThemeChange({ showProgressBar: v })} />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-sm">Dark mode</Label>
            <Switch checked={!!theme.darkMode} onCheckedChange={(v) => onThemeChange({ darkMode: v })} />
          </div>
        </div>
      </Section>

      <Section title="Success message">
        <Textarea
          rows={2}
          placeholder="Thank you for your response!"
          value={theme.successMessage ?? ""}
          onChange={(e) => onThemeChange({ successMessage: e.target.value || undefined })}
        />
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">{title}</div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function SegBtn<T extends string>({
  value, onChange, options,
}: { value: T; onChange: (v: T) => void; options: { v: T; l: string }[] }) {
  return (
    <div className="inline-flex flex-wrap rounded-md bg-background p-0.5 ring-1 ring-border">
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          className={`rounded px-2.5 py-1 text-xs font-medium ${
            value === o.v ? "bg-surface-raised text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

/* ---------- Field settings ---------- */
function FieldSettings({ field, onChange }: { field: FormField; onChange: (patch: Partial<FormField>) => void }) {
  const hasOptions = field.type === "radio" || field.type === "select" || field.type === "multi_select";
  const hasMinMax = field.type === "number" || field.type === "rating" || field.type === "linear_scale";
  const hasScaleLabels = field.type === "linear_scale";
  const isMatrix = field.type === "matrix";
  const isLayoutBlock = !isInputField(field.type);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-surface-raised px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground ring-1 ring-border">
          {FIELD_META[field.type].label}
        </span>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">
          {field.type === "paragraph" ? "Text" : "Label"}
        </Label>
        {field.type === "paragraph" ? (
          <Textarea rows={3} value={field.label} onChange={(e) => onChange({ label: e.target.value })} />
        ) : (
          <Input value={field.label} onChange={(e) => onChange({ label: e.target.value })} />
        )}
      </div>

      {!hasOptions && !isMatrix && !isLayoutBlock && field.type !== "checkbox" && field.type !== "rating" && field.type !== "linear_scale" && field.type !== "file" && field.type !== "signature" && (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Placeholder</Label>
          <Input value={field.placeholder ?? ""} onChange={(e) => onChange({ placeholder: e.target.value })} />
        </div>
      )}

      {!isLayoutBlock || field.type === "section" ? (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Helper text</Label>
          <Textarea rows={2} value={field.helperText ?? ""} onChange={(e) => onChange({ helperText: e.target.value })} />
        </div>
      ) : null}

      {hasMinMax && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">Min</Label>
            <Input type="number" value={field.min ?? ""} onChange={(e) => onChange({ min: e.target.value === "" ? undefined : Number(e.target.value) })} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Max {field.type === "rating" && "(up to 10)"}
            </Label>
            <Input
              type="number"
              max={field.type === "rating" ? 10 : undefined}
              value={field.max ?? ""}
              onChange={(e) => {
                const n = e.target.value === "" ? undefined : Number(e.target.value);
                const clamped = field.type === "rating" && n !== undefined ? Math.min(Math.max(n, 1), 10) : n;
                onChange({ max: clamped });
              }}
            />
          </div>
        </div>
      )}

      {hasScaleLabels && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">Min label</Label>
            <Input value={field.minLabel ?? ""} onChange={(e) => onChange({ minLabel: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">Max label</Label>
            <Input value={field.maxLabel ?? ""} onChange={(e) => onChange({ maxLabel: e.target.value })} />
          </div>
        </div>
      )}

      {field.type === "text" && (
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Regex pattern (optional)</Label>
          <Input placeholder="^[A-Za-z]+$" value={field.pattern ?? ""} onChange={(e) => onChange({ pattern: e.target.value })} />
        </div>
      )}

      {hasOptions && <OptionsEditor field={field} onChange={onChange} />}

      {isMatrix && (
        <>
          <ListEditor
            label="Rows"
            items={field.rows ?? []}
            onChange={(rows) => onChange({ rows })}
          />
          <ListEditor
            label="Columns"
            items={field.columns ?? []}
            onChange={(columns) => onChange({ columns })}
          />
        </>
      )}

      {!isLayoutBlock && (
        <div className="flex items-center justify-between border-t border-border pt-4">
          <Label className="text-sm">Required</Label>
          <Switch checked={!!field.required} onCheckedChange={(v) => onChange({ required: v })} />
        </div>
      )}
    </div>
  );
}

function OptionsEditor({ field, onChange }: { field: FormField; onChange: (patch: Partial<FormField>) => void }) {
  const options = field.options ?? [];
  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-muted-foreground">Options</Label>
      <div className="space-y-1.5">
        {options.map((o, i) => (
          <div key={o.id} className="flex items-center gap-1.5">
            <Input
              value={o.label}
              onChange={(e) => {
                const v = e.target.value;
                onChange({
                  options: options.map((x, j) =>
                    j === i ? { ...x, label: v, value: v.toLowerCase().replace(/\s+/g, "-") } : x
                  ),
                });
              }}
            />
            <button
              onClick={() => onChange({ options: options.filter((_, j) => j !== i) })}
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() =>
          onChange({
            options: [
              ...options,
              { id: nanoid(6), label: `Option ${options.length + 1}`, value: `option-${options.length + 1}` },
            ],
          })
        }
        className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:border-foreground/30 hover:text-foreground"
      >
        <Plus className="size-3" /> Add option
      </button>
    </div>
  );
}

function ListEditor({ label, items, onChange }: { label: string; items: string[]; onChange: (n: string[]) => void }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="space-y-1.5">
        {items.map((it, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <Input value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            <button
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() => onChange([...items, `${label.slice(0, -1)} ${items.length + 1}`])}
        className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:border-foreground/30 hover:text-foreground"
      >
        <Plus className="size-3" /> Add {label.slice(0, -1).toLowerCase()}
      </button>
    </div>
  );
}

export default Builder;
