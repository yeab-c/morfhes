import { motion } from "framer-motion";

const BuilderPreview = () => {
  const groups: { name: string; items: string[] }[] = [
    { name: "Basic", items: ["Short text", "Email", "Phone"] },
    { name: "Choice", items: ["Multiple choice", "Multi-select"] },
    { name: "Advanced", items: ["Linear scale", "Signature"] },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="w-full max-w-6xl"
    >
      <div className="relative overflow-hidden rounded-[16px] bg-surface-sunken p-1 shadow-2xl ring-1 ring-border">
        <div className="flex h-120 overflow-hidden rounded-2xl bg-background md:h-155">
          {/* Left: grouped components */}
          <aside className="hidden w-60 flex-col border-r border-border bg-surface-sunken/40 md:flex">
            <div className="flex items-center justify-between border-b border-border p-4">
              <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                Components
              </span>
            </div>
            <div className="scrollbar-thin space-y-4 overflow-y-auto p-3">
              {groups.map((g, gi) => (
                <div key={g.name}>
                  <div className="mb-1.5 px-1.5 text-[10px] font-medium uppercase tracking-widest text-muted-foreground/70">
                    {g.name}
                  </div>
                  <div className="space-y-1">
                    {g.items.map((n, i) => (
                      <motion.div
                        key={n}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + gi * 0.1 + i * 0.04 }}
                        className="flex cursor-grab items-center gap-2 rounded-md bg-surface-raised px-2.5 py-2 ring-1 ring-border"
                      >
                        <span className="size-3 rounded-sm bg-muted-foreground/30" />
                        <span className="text-sm text-muted-foreground">{n}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Canvas */}
          <main className="flex flex-1 flex-col items-center overflow-y-auto bg-background p-4 md:p-8">
            <div className="w-full max-w-md space-y-4 md:space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="border-l-2 border-foreground/40 pl-3"
              >
                <div className="text-[9px] font-medium uppercase tracking-widest text-muted-foreground">Section</div>
                <div className="text-sm font-medium text-foreground">About you</div>
              </motion.div>
              {[
                { label: "Full Name", h: "h-9" },
                { label: "Work Email", h: "h-9", active: true },
              ].map((row, i) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + i * 0.08 }}
                  className={`relative rounded-xl p-4 ${
                    row.active ? "bg-surface-sunken/50 ring-2 ring-foreground/20" : "bg-surface-sunken/40 ring-1 ring-border"
                  }`}
                >
                  {row.active && <div className="absolute -top-2 -right-2 size-4 rounded-full bg-foreground" />}
                  <div className="mb-1.5 text-xs font-medium">{row.label}</div>
                  <div className={`${row.h} w-full rounded-md border border-border bg-surface-raised/50`} />
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.95 }}
                className="rounded-xl bg-surface-sunken/40 p-4 ring-1 ring-border"
              >
                <div className="mb-2 text-xs font-medium">How likely are you to recommend us?</div>
                <div className="flex gap-1.5">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex size-7 items-center justify-center rounded text-[10px] ring-1 ring-border ${
                        i === 7 ? "bg-foreground text-background" : "bg-surface-raised text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </main>

          {/* Live preview — device mock */}
          <aside className="hidden w-80 border-l border-border bg-surface-sunken/40 p-6 lg:block">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                Live Preview
              </span>
              <div className="inline-flex rounded-md bg-background p-0.5 ring-1 ring-border">
                <span className="rounded bg-surface-raised px-2 py-0.5 text-[10px] text-foreground">Mobile</span>
              </div>
            </div>
            <div className="mx-auto h-110 w-50 ove50rflow-hidden rounded-[28px] border-8 border-foreground/15 bg-background shadow-2xl">
              <div className="space-y-3 p-4">
                <div className="h-3 w-2/3 rounded-full bg-foreground/80" />
                <div className="h-2 w-1/2 rounded-full bg-foreground/10" />
                <div className="space-y-2 pt-2">
                  <div className="h-1.5 w-full rounded-full bg-foreground/5" />
                  <div className="h-7 w-full rounded-md bg-surface-raised ring-1 ring-border" />
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 w-2/3 rounded-full bg-foreground/5" />
                  <div className="h-7 w-full rounded-md bg-surface-raised ring-1 ring-border" />
                </div>
                <motion.div
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                  className="h-7 w-full rounded-md bg-foreground"
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </motion.div>
  );
}

export default BuilderPreview