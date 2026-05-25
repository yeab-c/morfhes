import { BarChart3, Layers, Workflow } from "lucide-react";
import { motion } from "framer-motion";


const Features = () => {
  const items = [
    {
      icon: Layers,
      title: "Spatial workspace",
      copy: "Three coordinated panels for components, canvas, and live preview that help you work smoothly.",
    },
    {
      icon: Workflow,
      title: "Smart validation",
      copy: "Regex, character limits, type constraints, and required toggles with immediate visual feedback.",
    },
    {
      icon: BarChart3,
      title: "Built-in analytics",
      copy: "Submissions, completion rates, and per-field insights, presented as cleanly as your forms.",
    },
  ];
  return (
    <section id="features" className="px-6 py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 max-w-2xl">
          <span className="mb-4 block text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Workspace
          </span>
          <h2 className="text-balance text-3xl font-medium leading-tight md:text-4xl">
            Precision control for every data point.
          </h2>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {items.map((it, i) => (
            <motion.div
              key={it.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl bg-surface-sunken/40 p-8 ring-1 ring-border transition-colors hover:ring-foreground/20"
            >
              <div className="mb-6 inline-flex size-9 items-center justify-center rounded-md bg-surface-raised ring-1 ring-border">
                <it.icon className="size-4 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-base font-medium">{it.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {it.copy}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Features