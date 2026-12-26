export type Theme = "light" | "dark" | "system";

export function readTheme(): Theme {
    const stored = localStorage.getItem("theme");
    return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
}

export function applyTheme(theme: Theme) {
    if (theme === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", theme);
    const dark =
        theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
}
