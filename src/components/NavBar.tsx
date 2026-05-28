import ThemeToggle from "../components/icons/ThemeToggle";
import Logo from "./Logo";
import { Link } from "react-router-dom";

const NavBar = () => {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
            {/* Left side of the navbar(Logo, Features, Showcase, Dashboard) */}
            <div className="flex items-center gap-8">
                <Logo />
                <div className="hidden items-center gap-6 md:flex">
                    <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                        Features
                    </a>
                    <a href="#showcase" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                        Showcase
                    </a>
                    <Link to="/dashboard" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                        Dashboard
                    </Link>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <ThemeToggle />
                <a href="#" className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline">
                    Sign in
                </a>
                <a href="#" className="hidden rounded-md bg-foreground px-3.5 py-1.5 text-sm font-medium text-background ring-1 ring-foreground/20 transition-transform hover:scale-[1.02]">
                    Create Form
                </a>
            </div>
        </div>
    </nav>
  )
}

export default NavBar