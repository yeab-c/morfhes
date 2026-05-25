import { motion } from "framer-motion"
import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import BuilderPreview from "./BuilderPreview"

const Hero = () => {
  return (
    <section className="relative overflow-hidden px-6 pt-24 pb-16">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40 [radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mb-8 max-w-[22ch] taxt-balance text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl"
        >
          Form construction with spatial intent.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="mb-10 max-w-[56ch] text-pretty text-base text-muted-foreground md:text-lg"
        >
          An interface for data collection that feels like a design tool. Build
          complex logic flows through a refined, multi-panel workspace.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-20 flex items-center gap-3"
        >
          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-sm font-medium text-background ring-1 ring-foreground/30 transition-transform hover:scale-[1.02]"
          >
            Start building
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#features"
            className="rounded-md bg-surface-raised px-5 py-2.5 text-sm font-medium text-foreground ring-1 ring-border transition-colors hover:bg-muted"
          >
            See the builder
          </a>
        </motion.div>

        <BuilderPreview />
      </div>
    </section>
  )
}

export default Hero