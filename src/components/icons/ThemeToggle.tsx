import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/theme-provider";

const ThemeToggle = () => {
    const { theme, setTheme } = useTheme();
  return (
    <button 
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label="Toggle theme"
        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  )
}

export default ThemeToggle