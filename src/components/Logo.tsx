import { useTheme } from "../context/theme-provider"


const Logo = () => {
  const {theme} = useTheme()
  return (
    <div className="flex items-center gap-1.5">
        <img
        src={theme === "dark" ? "/logo.svg" : "/logo2.svg"}
        alt="Morfhes Logo"
        className="h-5 w-5 object-contain rounded-sm"
        />
        <span className="text-sm font-semibold uppercase tracking-[0.18em]">
            Morfhes
        </span>
    </div>
  )
}

export default Logo