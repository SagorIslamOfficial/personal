export type Theme = "light" | "dark" | "system";

export function readTheme(): Theme {
    try {
        const stored = localStorage.getItem("theme");
        return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    } catch {
        return "system";
    }
}

export function applyTheme(theme: Theme) {
    try {
        if (theme === "system") localStorage.removeItem("theme");
        else localStorage.setItem("theme", theme);
    } catch {
        // Ignore storage errors in restricted contexts
    }
    const dark =
        theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.querySelectorAll('meta[name="theme-color"]').forEach((tag) => {
        const media = tag.getAttribute("media");
        const isDark = theme === "system" && media ? media.includes("dark") : dark;
        tag.setAttribute("content", isDark ? "#1a1918" : "#fafaf9");
    });
}
