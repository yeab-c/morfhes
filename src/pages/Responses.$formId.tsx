import { Link, useParams } from "react-router-dom";
import { useMemo } from "react";
import { ArrowLeft, Download, Trash2, Inbox, Users, TrendingUp, Clock } from "lucide-react";
import { useMorph } from "../lib/store";
import type { FormField, FormResponse } from "../lib/types";
import { isInputField } from "../lib/types";
import  Logo  from "../components/Logo";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  Line,
  LineChart,
} from "recharts";
import { toast } from "sonner";



const Responses = () => {
  const { formId } = useParams<{ formId: string }>();
  if (!formId) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Link to="/dashboard" className="text-sm underline">Back to dashboard</Link>
      </div>
    );
  }
  const form = useMorph((s) => s.forms[formId]);
  const responses = useMorph((s) => s.responses[formId] ?? []);
  const clearResponses = useMorph((s) => s.clearResponses);

  const chartData = useMemo(() => {
    const map = new Map<string, number>();
    // last 14 days
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = `${d.getMonth() + 1}/${d.getDate()}`;
      map.set(key, 0);
    }
    for (const r of responses) {
      const d = new Date(r.submittedAt);
      const key = `${d.getMonth() + 1}/${d.getDate()}`;
      if (map.has(key)) map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([day, count]) => ({ day, count }));
  }, [responses]);

  if (!form) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Link to="/dashboard" className="text-sm underline">Back to dashboard</Link>
      </div>
    );
  }

  const inputFields = form.fields.filter((f) => isInputField(f.type));
  const completionRate = responses.length === 0 || inputFields.length === 0
    ? 0
    : Math.round(
        (responses.reduce((acc, r) => {
          const answered = inputFields.filter((f) => {
            const v = r.values[f.id];
            return v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0);
          }).length;
          return acc + answered / inputFields.length;
        }, 0) /
          responses.length) *
          100
      );

  const exportCsv = () => {
    if (responses.length === 0) { toast("No responses to export"); return; }
    const headers = ["Submitted", ...inputFields.map((f) => f.label)];
    const rows = responses.map((r) => [
      new Date(r.submittedAt).toISOString(),
      ...inputFields.map((f) => formatValue(r.values[f.id]).replace(/"/g, '""')),
    ]);
    const csv = [headers, ...rows].map((row) => row.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.slug}-responses.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur">
        <div className="flex items-center gap-3 md:gap-4">
          <Link to={`/builder/${formId}`} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <ArrowLeft className="size-4" />
          </Link>
          <Logo />
          <span className="hidden text-border md:inline">/</span>
          <span className="hidden truncate text-sm font-medium md:inline">{form.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-md bg-surface-raised px-3 py-1.5 text-sm ring-1 ring-border hover:bg-muted">
            <Download className="size-3.5" /> <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={() => { clearResponses(formId); toast("Responses cleared"); }}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-destructive"
          >
            <Trash2 className="size-3.5" /> <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-grow px-4 py-8 md:px-6 md:py-10">
        {/* KPI cards */}
        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={<Users className="size-4" />} label="Total responses" value={responses.length} />
          <Stat icon={<TrendingUp className="size-4" />} label="Completion" value={`${completionRate}%`} />
          <Stat icon={<Clock className="size-4" />} label="Last submission" value={responses.length > 0 ? relTime(responses[responses.length - 1].submittedAt) : "—"} />
          <Stat label="Fields" value={inputFields.length} />
        </div>

        {/* Trend */}
        <div className="mb-8 rounded-2xl bg-surface-sunken/40 p-5 ring-1 ring-border md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Submissions · last 14 days</h2>
            <span className="text-xs text-muted-foreground">{responses.length} total</span>
          </div>
          <div className="h-48 md:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={10} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={10} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8, fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="count" stroke="var(--color-foreground)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-field analytics */}
        {inputFields.length === 0 ? (
          <EmptyResponses slug={form.slug} />
        ) : responses.length === 0 ? (
          <EmptyResponses slug={form.slug} />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {inputFields.map((f) => (
              <FieldAnalytics key={f.id} field={f} responses={responses} />
            ))}
          </div>
        )}

        {/* Individual responses */}
        {responses.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-sm font-medium">Individual responses</h2>
            <div className="space-y-3">
              {responses.slice().reverse().slice(0, 25).map((r) => (
                <details key={r.id} className="group rounded-xl bg-surface-sunken/40 ring-1 ring-border">
                  <summary className="flex cursor-pointer items-center justify-between px-5 py-3 text-sm">
                    <span className="text-foreground">{new Date(r.submittedAt).toLocaleString()}</span>
                    <span className="text-xs text-muted-foreground">{Object.keys(r.values).length} answers</span>
                  </summary>
                  <div className="space-y-3 border-t border-border px-5 py-4">
                    {inputFields.map((f) => (
                      <div key={f.id}>
                        <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{f.label}</div>
                        <div className="mt-0.5 text-sm text-foreground break-words">{formatValue(r.values[f.id]) || "—"}</div>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyResponses({ slug }: { slug: string }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-surface-sunken/40 ring-1 ring-border">
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 inline-flex size-12 items-center justify-center rounded-xl bg-surface-raised ring-1 ring-border">
          <Inbox className="size-5 text-muted-foreground" />
        </div>
        <h3 className="mb-2 text-base font-medium">No responses yet</h3>
        <p className="mb-6 max-w-xs text-sm text-muted-foreground">
          Share your form link to start collecting answers. They'll show up here in real time.
        </p>
        <Link to={`/forms/${slug}`} className="text-sm underline">
          Open public form →
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string | number; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-surface-sunken/40 p-5 ring-1 ring-border">
      <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        {icon}<span>{label}</span>
      </div>
      <div className="text-2xl font-medium tracking-tight">{value}</div>
    </div>
  );
}

function FieldAnalytics({ field, responses }: { field: FormField; responses: FormResponse[] }) {
  const values = responses.map((r) => r.values[field.id]).filter((v) => v !== undefined && v !== null && v !== "");
  const answered = values.length;
  const total = responses.length;
  const rate = total === 0 ? 0 : Math.round((answered / total) * 100);

  return (
    <div className="rounded-2xl bg-surface-sunken/40 p-5 ring-1 ring-border md:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{field.type.replace("_", " ")}</div>
          <h3 className="text-sm font-medium">{field.label}</h3>
        </div>
        <span className="rounded-full bg-foreground/5 px-2 py-0.5 text-[10px] text-muted-foreground">
          {answered}/{total} · {rate}%
        </span>
      </div>
      <AnalyticsBody field={field} values={values} />
    </div>
  );
}

function AnalyticsBody({ field, values }: { field: FormField; values: unknown[] }) {
  if (values.length === 0) {
    return <div className="text-xs text-muted-foreground">No answers yet</div>;
  }

  switch (field.type) {
    case "radio":
    case "select": {
      const counts = countBy(values.map((v) => String(v)));
      return <BarChartList items={counts} options={field.options} />;
    }
    case "multi_select": {
      const flat = values.flatMap((v) => (Array.isArray(v) ? (v as string[]) : []));
      const counts = countBy(flat);
      return <BarChartList items={counts} options={field.options} />;
    }
    case "checkbox": {
      const yes = values.filter(Boolean).length;
      const no = values.length - yes;
      return <BarChartList items={[["Yes", yes], ["No", no]]} />;
    }
    case "rating":
    case "linear_scale":
    case "number": {
      const nums = values.map((v) => Number(v)).filter((n) => !Number.isNaN(n));
      if (nums.length === 0) return <div className="text-xs text-muted-foreground">No numeric answers</div>;
      const avg = (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      const buckets = field.type === "number"
        ? bucketize(nums, 6)
        : Object.entries(countBy(nums.map((n) => String(n)))).map(([k, v]) => [k, v] as [string, number]);
      const data = buckets.map(([k, v]) => ({ k, v }));
      return (
        <div>
          <div className="mb-3 flex gap-4 text-xs text-muted-foreground">
            <span>Avg <span className="font-medium text-foreground">{avg}</span></span>
            <span>Min <span className="font-medium text-foreground">{min}</span></span>
            <span>Max <span className="font-medium text-foreground">{max}</span></span>
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="k" stroke="var(--color-muted-foreground)" fontSize={10} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="v" fill="var(--color-foreground)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }
    case "matrix": {
      const rows = field.rows ?? [];
      const cols = field.columns ?? [];
      const grid: Record<string, Record<string, number>> = {};
      rows.forEach((r) => { grid[r] = {}; cols.forEach((c) => { grid[r][c] = 0; }); });
      values.forEach((v) => {
        if (v && typeof v === "object") {
          for (const [r, c] of Object.entries(v as Record<string, string>)) {
            if (grid[r] && grid[r][c] !== undefined) grid[r][c]++;
          }
        }
      });
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th></th>
                {cols.map((c) => <th key={c} className="px-2 py-1 text-center font-normal text-muted-foreground">{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const max = Math.max(...cols.map((c) => grid[r][c]));
                return (
                  <tr key={r}>
                    <td className="py-1 pr-2 text-foreground">{r}</td>
                    {cols.map((c) => {
                      const n = grid[r][c];
                      const intensity = max > 0 ? n / max : 0;
                      return (
                        <td key={c} className="px-1 py-1 text-center">
                          <div className="mx-auto flex h-6 min-w-[28px] items-center justify-center rounded" style={{ background: `oklch(0.965 0.001 286 / ${0.06 + intensity * 0.5})` }}>
                            <span className="text-[11px] text-foreground">{n}</span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    }
    case "signature":
    case "file":
      return <div className="text-xs text-muted-foreground">{values.length} submitted</div>;
    case "date":
    case "time":
    case "text":
    case "email":
    case "phone":
    case "link":
    case "textarea":
    default: {
      const recent = values.slice(-5).reverse();
      return (
        <ul className="space-y-1.5">
          {recent.map((v, i) => (
            <li key={i} className="truncate rounded-md bg-background/60 px-3 py-2 text-xs text-foreground/90 ring-1 ring-border">
              {String(v)}
            </li>
          ))}
        </ul>
      );
    }
  }
}

function BarChartList({ items, options }: { items: [string, number][] | Record<string, number>; options?: FormField["options"] }) {
  const entries: [string, number][] = Array.isArray(items) ? items : Object.entries(items);
  const total = entries.reduce((a, [, n]) => a + n, 0);
  const labelFor = (v: string) => options?.find((o) => o.value === v)?.label ?? v;
  return (
    <ul className="space-y-2">
      {entries.sort((a, b) => b[1] - a[1]).map(([k, n]) => {
        const pct = total === 0 ? 0 : Math.round((n / total) * 100);
        return (
          <li key={k}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="truncate text-foreground">{labelFor(k)}</span>
              <span className="text-muted-foreground">{n} · {pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-background/60 ring-1 ring-border">
              <div className="h-full rounded-full bg-foreground transition-all" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function countBy(arr: string[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const v of arr) m[v] = (m[v] ?? 0) + 1;
  return m;
}

function bucketize(nums: number[], n: number): [string, number][] {
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  if (min === max) return [[`${min}`, nums.length]];
  const step = (max - min) / n;
  const buckets: [string, number][] = [];
  for (let i = 0; i < n; i++) {
    const lo = min + step * i;
    const hi = lo + step;
    const count = nums.filter((x) => (i === n - 1 ? x >= lo && x <= hi : x >= lo && x < hi)).length;
    buckets.push([`${Math.round(lo)}–${Math.round(hi)}`, count]);
  }
  return buckets;
}

function formatValue(v: unknown): string {
  if (v === undefined || v === null) return "";
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "object") {
    if (typeof (v as { toString?: () => string }).toString === "function") {
      return Object.entries(v as Record<string, unknown>).map(([k, val]) => `${k}: ${val}`).join("; ");
    }
  }
  if (typeof v === "string" && v.startsWith("data:image")) return "[signature]";
  return String(v);
}

function relTime(ts: number) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default Responses;