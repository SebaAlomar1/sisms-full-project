import { Moon, Sun } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { toggleTheme } from "../../store/uiSlice";
import { iconBtn } from "../../theme/layoutClasses";

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((s) => s.ui.theme);
  const isDark = mode === "dark";

  return (
    <button
      type="button"
      className={iconBtn}
      onClick={() => dispatch(toggleTheme())}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {isDark ? <Sun className="h-4 w-4" aria-hidden strokeWidth={2} /> : <Moon className="h-4 w-4" aria-hidden strokeWidth={2} />}
    </button>
  );
}
