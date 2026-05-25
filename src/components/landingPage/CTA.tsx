import { Link } from "react-router"
import { ArrowRight } from "lucide-react"

const CTA = () => {
  return (
    <section className="px-6 py-32">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <h2 className="mb-6 text-balance text-3xl font-medium md:text-5xl">
          Ship your next form in minutes.
        </h2>
        <p className="mb-10 max-w-prose text-muted-foreground">
          No signup needed for the demo. Your work is saved locally, so you can start now and continue later from where you stopped.
        </p>
        <Link
          to="/dashboard"
          className="group inline-flex items-center gap-2 rounded-md bg-foreground px-6 py-3 text-sm font-medium text-background ring-1 ring-foreground/30 transition-transform hover:scale-[1.02]"
        >
          Open the builder
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  )
}

export default CTA