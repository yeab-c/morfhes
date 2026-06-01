import type { FormField } from "../lib/types";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Checkbox } from "../components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Star, Upload, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Props {
  field: FormField;
  value: unknown;
  onChange: (v: unknown) => void;
  error?: string;
}

export function FieldRender({ field, value, onChange, error }: Props) {
  // Layout fields render without label/error wrapping
  if (field.type === "heading") {
    return (
      <h3 className="text-xl font-medium tracking-tight text-foreground">
        {field.label || "Heading"}
      </h3>
    );
  }
  if (field.type === "paragraph") {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        {field.label}
      </p>
    );
  }
  if (field.type === "divider") {
    return <hr className="border-t border-border" />;
  }
  if (field.type === "section") {
    return (
      <div className="border-l-2 border-foreground/40 pl-3">
        <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          Section
        </div>
        <div className="text-base font-medium text-foreground">
          {field.label || "Untitled section"}
        </div>
        {field.helperText && (
          <p className="mt-0.5 text-xs text-muted-foreground">{field.helperText}</p>
        )}
      </div>
    );
  }

  const id = `f-${field.id}`;
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-sm font-medium text-foreground"
      >
        {field.label || "Untitled question"}
        {field.required && <span className="text-destructive">*</span>}
      </label>
      <FieldControl field={field} value={value} onChange={onChange} id={id} />
      {field.helperText && !error && (
        <p className="text-xs text-muted-foreground">{field.helperText}</p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function FieldControl({
  field,
  value,
  onChange,
  id,
}: {
  field: FormField;
  value: unknown;
  onChange: (v: unknown) => void;
  id: string;
}) {
  switch (field.type) {
    case "text":
      return <Input id={id} placeholder={field.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "email":
      return <Input id={id} type="email" placeholder={field.placeholder ?? "you@company.com"} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "phone":
      return <Input id={id} type="tel" placeholder={field.placeholder ?? "+1 555 000 0000"} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "link":
      return <Input id={id} type="url" placeholder={field.placeholder ?? "https://"} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return <Input id={id} type="number" min={field.min} max={field.max} placeholder={field.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "textarea":
      return <Textarea id={id} placeholder={field.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} rows={4} />;
    case "date":
      return <Input id={id} type="date" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "time":
      return <Input id={id} type="time" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "checkbox":
      return (
        <div className="flex items-center gap-2">
          <Checkbox id={id} checked={!!value} onCheckedChange={(v) => onChange(!!v)} />
          <label htmlFor={id} className="text-sm text-muted-foreground">
            {field.placeholder ?? "I agree"}
          </label>
        </div>
      );
    case "radio":
      return (
        <RadioGroup value={(value as string) ?? ""} onValueChange={onChange} className="space-y-2">
          {(field.options ?? []).map((o) => (
            <div key={o.id} className="flex items-center gap-2">
              <RadioGroupItem value={o.value} id={`${id}-${o.id}`} />
              <label htmlFor={`${id}-${o.id}`} className="text-sm">{o.label}</label>
            </div>
          ))}
        </RadioGroup>
      );
    case "multi_select": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="space-y-2">
          {(field.options ?? []).map((o) => {
            const checked = arr.includes(o.value);
            return (
              <div key={o.id} className="flex items-center gap-2">
                <Checkbox
                  id={`${id}-${o.id}`}
                  checked={checked}
                  onCheckedChange={(v) => {
                    const next = v
                      ? [...arr, o.value]
                      : arr.filter((x) => x !== o.value);
                    onChange(next);
                  }}
                />
                <label htmlFor={`${id}-${o.id}`} className="text-sm">{o.label}</label>
              </div>
            );
          })}
        </div>
      );
    }
    case "select":
      return (
        <Select value={(value as string) ?? ""} onValueChange={onChange}>
          <SelectTrigger id={id}>
            <SelectValue placeholder={field.placeholder ?? "Select an option"} />
          </SelectTrigger>
          <SelectContent>
            {(field.options ?? []).map((o) => (
              <SelectItem key={o.id} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    case "rating": {
      const v = (value as number) ?? 0;
      const max = Math.min(field.max ?? 5, 10);
      return (
        <div className="flex flex-wrap items-center gap-1">
          {Array.from({ length: max }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onChange(i + 1)}
              className="rounded p-1 transition-transform hover:scale-110"
              aria-label={`Rate ${i + 1}`}
            >
              <Star className={`size-5 ${i < v ? "fill-foreground text-foreground" : "text-muted-foreground/40"}`} />
            </button>
          ))}
        </div>
      );
    }
    case "linear_scale": {
      const min = field.min ?? 1;
      const max = field.max ?? 10;
      const v = (value as number) ?? null;
      const items = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      return (
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            {items.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange(n)}
                className={`flex size-9 items-center justify-center rounded-md text-sm transition-all ${
                  v === n
                    ? "bg-foreground text-background ring-2 ring-foreground/30"
                    : "bg-surface-raised text-muted-foreground ring-1 ring-border hover:text-foreground"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          {(field.minLabel || field.maxLabel) && (
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>{field.minLabel}</span>
              <span>{field.maxLabel}</span>
            </div>
          )}
        </div>
      );
    }
    case "matrix": {
      const rows = field.rows ?? [];
      const cols = field.columns ?? [];
      const val = (value as Record<string, string>) ?? {};
      return (
        <div className="overflow-x-auto rounded-md ring-1 ring-border">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-surface-sunken/40">
                <th className="p-2 text-left text-xs font-medium text-muted-foreground"></th>
                {cols.map((c, i) => (
                  <th key={i} className="p-2 text-center text-xs font-medium text-muted-foreground">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-t border-border">
                  <td className="p-2 text-foreground">{r}</td>
                  {cols.map((c, ci) => (
                    <td key={ci} className="p-2 text-center">
                      <input
                        type="radio"
                        name={`${id}-${ri}`}
                        checked={val[r] === c}
                        onChange={() => onChange({ ...val, [r]: c })}
                        className="size-4 accent-foreground"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "signature":
      return <SignaturePad value={value as string} onChange={onChange} />;
    case "file":
      return <FileControl id={id} value={value} onChange={onChange} />;
    default:
      return null;
  }
}

function FileControl({ id, value, onChange }: { id: string; value: unknown; onChange: (v: unknown) => void; }) {
  const [name, setName] = useState<string | null>(typeof value === "string" ? value : null);
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-border bg-surface-sunken/40 px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
    >
      <Upload className="size-4" />
      <span>{name ? name : "Click to upload a file"}</span>
      <input
        id={id}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) { setName(f.name); onChange(f.name); }
        }}
      />
    </label>
  );
}

function SignaturePad({ value, onChange }: { value: string | undefined; onChange: (v: unknown) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    const rect = cvs.getBoundingClientRect();
    cvs.width = rect.width * 2;
    cvs.height = rect.height * 2;
    ctx.scale(2, 2);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("color") || "#fff";
    ctx.strokeStyle = "currentColor";
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const start = (e: React.PointerEvent) => {
    drawing.current = true;
    last.current = pos(e);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(last.current!.x, last.current!.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const end = () => {
    drawing.current = false;
    if (canvasRef.current) onChange(canvasRef.current.toDataURL("image/png"));
  };
  const clear = () => {
    const cvs = canvasRef.current!;
    const ctx = cvs.getContext("2d")!;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    onChange("");
  };

  return (
    <div className="space-y-2">
      <div className="relative rounded-md border border-dashed border-border bg-surface-sunken/30">
        <canvas
          ref={canvasRef}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          className="block h-32 w-full cursor-crosshair touch-none text-foreground"
          style={{ color: "currentColor" }}
        />
        {!value && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
            Sign here
          </span>
        )}
      </div>
      <button type="button" onClick={clear} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <RotateCcw className="size-3" /> Clear
      </button>
    </div>
  );
}
