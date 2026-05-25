import { Layers } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Showcase = () => {
    const samples = [
      { title: "Q4 Product Feedback", meta: "1,204 responses · Live" },
      { title: "Event Registration", meta: "85 responses · Draft" },
      { title: "Lead Gen Survey", meta: "412 responses · Live" },
    ];
  return (
    <section
      id="showcase"
      className="border-t border-border bg-surface-sunken/30 px-6 py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex items-end justify-between">
          <h2 className="text-2xl font-medium">Built for any intake.</h2>
          <Link
            to="/dashboard"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Open dashboard →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {samples.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="group rounded-2xl bg-background p-1 ring-1 ring-border"
            >
              <div className="rounded-[14px] border border-transparent bg-surface-sunken/60 p-6 transition-colors group-hover:border-border">
                <div className="mb-4 inline-flex size-10 items-center justify-center rounded-lg bg-surface-raised ring-1 ring-border">
                  <Layers className="size-4 text-muted-foreground" />
                </div>
                <h3 className="mb-1 text-sm font-medium">{s.title}</h3>
                <p className="text-xs text-muted-foreground">{s.meta}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Showcase