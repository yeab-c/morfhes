import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { useMorph, seedIfEmpty } from "../lib/store";
import  NavBar  from "../components/NavBar";
import {
  Plus,
  Copy,
  Trash2,
  FileText,
  ArrowUpRight,
  Inbox,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { toast } from "sonner";

const relTime = (ts: number) => {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const order = useMorph((s) => s.order);
  const forms = useMorph((s) => s.forms);
  const responses = useMorph((s) => s.responses);
  const createForm = useMorph((s) => s.createForm);
  const duplicateForm = useMorph((s) => s.duplicateForm);
  const deleteForm = useMorph((s) => s.deleteForm);

  useEffect(() => {
    seedIfEmpty();
  }, []);

  const handleCreate = () => {
    const id = createForm("Untitled form");
    navigate(`/builder/${id}`);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <NavBar />
      <main className="mx-auto w-full max-w-7xl grow px-6 py-12">
        <header className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Workspace
            </span>
            <h1 className="text-3xl font-medium tracking-tight">Your forms</h1>
          </div>
          <button
            onClick={handleCreate}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background ring-1 ring-foreground/20 transition-transform hover:scale-[1.02] sm:w-auto"
          >
            <Plus className="size-4" /> New form
          </button>
        </header>

        {order.length === 0 ? (
          <EmptyState onCreate={handleCreate} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
              {order.map((id) => {
                const f = forms[id];
                if (!f) return null;
                const count = responses[id]?.length ?? 0;
                return (
                  <motion.div
                    key={id}
                    layout
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="group relative rounded-2xl bg-background p-1 ring-1 ring-border transition-shadow hover:ring-foreground/20"
                  >
                    <div className="rounded-[14px] border border-transparent bg-surface-sunken/50 p-6 transition-colors group-hover:border-border">
                      <div className="mb-5 flex items-start justify-between">
                        <div className="inline-flex size-10 items-center justify-center rounded-lg bg-surface-raised ring-1 ring-border">
                          <FileText className="size-4 text-muted-foreground" />
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              onClick={(e) => e.stopPropagation()}
                              className="rounded-md p-1 text-muted-foreground opacity-0 transition hover:bg-muted hover:text-foreground group-hover:opacity-100"
                            >
                              ⋯
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                duplicateForm(id);
                                toast("Form duplicated");
                              }}
                            >
                              <Copy className="mr-2 size-3.5" /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                deleteForm(id);
                                toast("Form deleted");
                              }}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 size-3.5" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <Link
                        to={`/builder/${id}`}
                        className="block"
                      >
                        <h3 className="mb-1 text-base font-medium tracking-tight">
                          {f.title}
                        </h3>
                        <p className="mb-5 text-xs text-muted-foreground">
                          Updated {relTime(f.updatedAt)} · {f.fields.length}{" "}
                          {f.fields.length === 1 ? "field" : "fields"}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2">
                            <span className="rounded-full bg-foreground/5 px-2 py-0.5 text-[10px] text-muted-foreground">
                              {count} {count === 1 ? "response" : "responses"}
                            </span>
                            <span className="rounded-full bg-foreground/5 px-2 py-0.5 text-[10px] text-muted-foreground">
                              {f.fields.length > 0 ? "Live" : "Draft"}
                            </span>
                          </div>
                          <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                        </div>
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <button
              onClick={handleCreate}
              className="flex min-h-50 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-transparent text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <Plus className="size-5" />
              <span className="text-sm">Create a new form</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-sunken/30 px-6 py-24 text-center">
      <div className="mb-6 inline-flex size-14 items-center justify-center rounded-2xl bg-surface-raised ring-1 ring-border">
        <Inbox className="size-6 text-muted-foreground" />
      </div>
      <h3 className="mb-2 text-lg font-medium">No forms yet</h3>
      <p className="mb-8 max-w-sm text-sm text-muted-foreground">
        Start with a blank canvas. Drag components in from the left and your form
        comes to life on the right.
      </p>
      <button
        onClick={onCreate}
        className="inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
      >
        <Plus className="size-4" /> Create your first form
      </button>
    </div>
  );
}

export default Dashboard;
