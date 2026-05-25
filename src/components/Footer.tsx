

const Footer = () => {
  return (
    <footer className="border-t border-border px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex items-center gap-6">
          <span className="text-sm font-semibold uppercase tracking-[0.18em]">
            Morfhes
          </span>
          <p className="text-xs text-muted-foreground">
            © 2026 Morfhes. All rights reserved.
          </p>
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="text-xs text-muted-foreground hover:text-foreground">
            Privacy
          </a>
          <a href="#" className="text-xs text-muted-foreground hover:text-foreground">
            Terms
          </a>
          <a href="#" className="text-xs text-muted-foreground hover:text-foreground">
            Security
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer