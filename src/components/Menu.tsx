import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { NOTES, PROJECTS, SITE, STACK, type StackName } from "../data/portfolio";
import { prefersReducedMotion } from "../lib/motion";
import { applyTheme, readTheme, type Theme } from "../lib/theme";
import { useMenuStatus } from "../lib/useMenuStatus";
import { useSectionSpy } from "../lib/useSectionSpy";
import {
    ClockIcon,
    DarkIcon,
    ExperienceIcon,
    HomeIcon,
    LightIcon,
    LocationIcon,
    MailIcon,
    MenuBarsIcon,
    NotesIcon,
    OpenSourceIcon,
    ProjectsIcon,
    SearchIcon,
    StackIcon,
    SystemIcon,
} from "./icons";

const SECTIONS = [
    { id: "hero", label: "Home", shortcut: "1", icon: <HomeIcon /> },
    { id: "experience", label: "Experience", shortcut: "2", icon: <ExperienceIcon /> },
    { id: "open-source", label: "Open Source", shortcut: "3", icon: <OpenSourceIcon /> },
    { id: "projects", label: "Projects", shortcut: "4", icon: <ProjectsIcon /> },
    { id: "stack", label: "Stack", shortcut: "5", icon: <StackIcon /> },
    { id: "notes", label: "Notes", shortcut: "6", icon: <NotesIcon /> },
] as const;

const SECTION_IDS = SECTIONS.map((section) => section.id);

const THEMES: { id: Theme; label: string; shortcut: string; icon: ReactNode }[] = [
    { id: "light", label: "Light", shortcut: "L", icon: <LightIcon /> },
    { id: "dark", label: "Dark", shortcut: "D", icon: <DarkIcon /> },
    { id: "system", label: "System", shortcut: "S", icon: <SystemIcon /> },
];

const PANEL_VARS = [
    "--panel-height",
    "--panel-from",
    "--panel-pad",
    "--panel-pad-from",
    "--panel-opacity-from",
] as const;

function clearPanelVars(panel: HTMLDivElement | null) {
    if (!panel) return;
    for (const name of PANEL_VARS) panel.style.removeProperty(name);
}

type SearchResult =
    | { key: string; group: "Sections"; label: string; meta: string; icon: ReactNode; kind: "section"; id: string }
    | { key: string; group: "Projects"; label: string; meta: string; icon: ReactNode; kind: "project"; index: number }
    | { key: string; group: "Notes"; label: string; meta: string; icon: ReactNode; kind: "note"; index: number }
    | { key: string; group: "Stack"; label: string; meta: string; icon: ReactNode; kind: "stack"; name: StackName };

function formatDhakaTime(): string {
    return new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Dhaka",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(new Date());
}

export default function Menu() {
    const menuRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const openRef = useRef(false);
    const focusSearchOnOpen = useRef(false);
    const [open, setOpen] = useState(false);
    const [shown, setShown] = useState(false);
    const [theme, setTheme] = useState<Theme>(() => readTheme());
    const [selected, setSelected] = useState(0);
    const [query, setQuery] = useState("");
    const [dhakaTime, setDhakaTime] = useState(formatDhakaTime);
    const [motion, setMotion] = useState<"open" | "close" | null>(null);
    const modKey = /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? "⌘" : "Ctrl";
    const busy = useRef(false);
    const busyTimer = useRef(0);
    const openTimer = useRef(0);
    const closeTimer = useRef(0);
    const selectedRef = useRef(selected);
    const openFrom = useRef({ height: 0, pad: 0, opacity: 0 });
    const actionsRef = useRef<{
        finishOpen: () => void;
        toggleMenu: (focusSearch?: boolean) => void;
        closeMenu: () => void;
        scrollToId: (id: string) => void;
        chooseTheme: (next: Theme) => void;
    }>({
        finishOpen: () => {},
        toggleMenu: () => {},
        closeMenu: () => {},
        scrollToId: () => {},
        chooseTheme: () => {},
    });

    const { activeSection, activeSectionRef, navigateTo } = useSectionSpy(SECTION_IDS);
    const { status, statusClass } = useMenuStatus(5, openRef);

    useEffect(() => {
        const timer = window.setInterval(() => setDhakaTime(formatDhakaTime()), 30_000);
        return () => window.clearInterval(timer);
    }, []);
    const trimmedQuery = query.trim().toLowerCase();
    const isSearching = trimmedQuery.length > 0;

    useEffect(() => {
        applyTheme(readTheme());
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => {
            if (readTheme() === "system") applyTheme("system");
        };
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    const finishOpen = () => {
        const panel = panelRef.current;
        if (!panel || !openRef.current) return;
        panel.classList.remove("is-opening");
        clearPanelVars(panel);
        setMotion(null);
        if (focusSearchOnOpen.current) {
            focusSearchOnOpen.current = false;
            searchRef.current?.focus();
        }
    };

    const finishClose = () => {
        const panel = panelRef.current;
        if (openRef.current) return;
        if (panel) panel.hidden = true;
        setShown(false);
        setMotion(null);
        setQuery("");
        panel?.classList.remove("is-closing", "is-opening");
        clearPanelVars(panel);
    };

    const closeMenu = () => {
        const panel = panelRef.current;
        if (!openRef.current) return;
        openRef.current = false;
        focusSearchOnOpen.current = false;
        setOpen(false);
        if (!panel || panel.hidden) return;
        panel.classList.remove("is-opening");
        window.clearTimeout(openTimer.current);
        window.clearTimeout(closeTimer.current);
        if (prefersReducedMotion()) {
            finishClose();
            return;
        }
        const height = panel.getBoundingClientRect().height;
        const paddingBottom = Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0;
        panel.style.setProperty("--panel-height", `${height}px`);
        panel.style.setProperty("--panel-pad", `${paddingBottom}px`);
        panel.classList.add("is-closing");
        setMotion("close");
        closeTimer.current = window.setTimeout(finishClose, 450);
    };

    const openMenu = (focusSearch = false) => {
        const panel = panelRef.current;
        if (openRef.current) {
            if (focusSearch) searchRef.current?.focus();
            return;
        }
        focusSearchOnOpen.current = focusSearch;
        openFrom.current = {
            height: !panel || panel.hidden ? 0 : panel.getBoundingClientRect().height,
            pad: !panel || panel.hidden ? 0 : Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0,
            opacity: !panel || panel.hidden ? 0 : Number.parseFloat(getComputedStyle(panel).opacity) || 0,
        };
        window.clearTimeout(closeTimer.current);
        window.clearTimeout(openTimer.current);
        panel?.classList.remove("is-closing", "is-opening");
        clearPanelVars(panel);
        openRef.current = true;
        setOpen(true);
        setShown(true);
        const activeIndex = Math.max(
            SECTIONS.findIndex((section) => section.id === activeSectionRef.current),
            0,
        );
        setSelected(focusSearch ? 0 : window.innerWidth < 480 ? -1 : activeIndex);
        if (prefersReducedMotion()) {
            setMotion(null);
            if (focusSearch) window.setTimeout(() => searchRef.current?.focus(), 0);
        } else {
            setMotion("open");
        }
    };

    useLayoutEffect(() => {
        if (motion !== "open" || !shown) return;
        const panel = panelRef.current;
        if (!panel || prefersReducedMotion()) return;
        const { height: fromHeight, pad: fromPad, opacity: fromOpacity } = openFrom.current;
        panel.classList.remove("is-opening");
        clearPanelVars(panel);
        const height = panel.getBoundingClientRect().height;
        if (!height) return;
        const paddingBottom = Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0;
        panel.style.setProperty("--panel-from", `${Math.min(fromHeight, height)}px`);
        panel.style.setProperty("--panel-height", `${height}px`);
        panel.style.setProperty("--panel-pad-from", `${fromHeight > 0 ? fromPad : 0}px`);
        panel.style.setProperty("--panel-pad", `${paddingBottom}px`);
        panel.style.setProperty("--panel-opacity-from", String(fromHeight > 0 ? fromOpacity : 0));
        void panel.offsetHeight;
        panel.classList.add("is-opening");
        openTimer.current = window.setTimeout(() => actionsRef.current.finishOpen(), 420);
        return () => window.clearTimeout(openTimer.current);
    }, [motion, shown]);

    useEffect(() => {
        return () => {
            window.clearTimeout(busyTimer.current);
            window.clearTimeout(openTimer.current);
            window.clearTimeout(closeTimer.current);
        };
    }, []);

    const toggleMenu = (focusSearch = false) => {
        busy.current = true;
        if (openRef.current) closeMenu();
        else openMenu(focusSearch);
        window.clearTimeout(busyTimer.current);
        busyTimer.current = window.setTimeout(() => {
            busy.current = false;
        }, 400);
    };

    const scrollToId = (id: string) => {
        navigateTo(id);
        closeMenu();
    };

    const chooseTheme = (next: Theme) => {
        setTheme(next);
        applyTheme(next);
    };

    const openProjectAction = (index: number) => {
        navigateTo("projects");
        window.dispatchEvent(new CustomEvent<number>("portfolio:open-project", { detail: index }));
        closeMenu();
    };

    const pinStackAction = (name: StackName) => {
        navigateTo("stack");
        window.dispatchEvent(new CustomEvent<StackName>("portfolio:pin-stack", { detail: name }));
        closeMenu();
    };

    const openNoteAction = (index: number) => {
        navigateTo("notes");
        window.dispatchEvent(new CustomEvent<number>("portfolio:open-note", { detail: index }));
        closeMenu();
    };

    const runSearchResult = (result: SearchResult) => {
        if (result.kind === "section") scrollToId(result.id);
        else if (result.kind === "project") openProjectAction(result.index);
        else if (result.kind === "note") openNoteAction(result.index);
        else pinStackAction(result.name);
    };

    const searchResults = useMemo<SearchResult[]>(() => {
        if (!trimmedQuery) return [];
        const matches: SearchResult[] = [];
        for (const section of SECTIONS) {
            if (section.label.toLowerCase().includes(trimmedQuery)) {
                matches.push({
                    key: `sec-${section.id}`,
                    group: "Sections",
                    label: section.label,
                    meta: section.shortcut,
                    icon: section.icon,
                    kind: "section",
                    id: section.id,
                });
            }
        }
        PROJECTS.forEach((project, index) => {
            const hay = `${project.title} ${project.description} ${project.stack.join(" ")}`.toLowerCase();
            if (hay.includes(trimmedQuery)) {
                matches.push({
                    key: `proj-${project.title}`,
                    group: "Projects",
                    label: project.title,
                    meta: "Case study",
                    icon: <ProjectsIcon />,
                    kind: "project",
                    index,
                });
            }
        });
        NOTES.forEach((note, index) => {
            const hay = `${note.title} ${note.summary}`.toLowerCase();
            if (hay.includes(trimmedQuery)) {
                matches.push({
                    key: `note-${note.slug}`,
                    group: "Notes",
                    label: note.title,
                    meta: "Note",
                    icon: <NotesIcon />,
                    kind: "note",
                    index,
                });
            }
        });
        for (const tech of STACK) {
            if (tech.name.toLowerCase().includes(trimmedQuery)) {
                matches.push({
                    key: `stack-${tech.name}`,
                    group: "Stack",
                    label: tech.name,
                    meta: "Pin",
                    icon: <img src={tech.icon} alt="" width={14} height={14} loading="lazy" decoding="async" />,
                    kind: "stack",
                    name: tech.name,
                });
            }
        }
        return matches.slice(0, 10);
    }, [trimmedQuery]);

    const itemCount = isSearching ? searchResults.length : SECTIONS.length + THEMES.length;

    useEffect(() => {
        selectedRef.current = selected;
        actionsRef.current = { finishOpen, toggleMenu, closeMenu, scrollToId, chooseTheme };
    });

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const isMac = modKey === "⌘";
            if (event.key.toLowerCase() === "k" && (isMac ? event.metaKey : event.ctrlKey)) {
                event.preventDefault();
                actionsRef.current.toggleMenu(true);
                return;
            }
            const target = event.target as HTMLElement | null;
            const isEditable =
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                target instanceof HTMLSelectElement ||
                Boolean(target?.isContentEditable);
            if (isEditable) return;

            if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
                const key = event.key.toLowerCase();
                const section = SECTIONS.find((item) => item.shortcut.toLowerCase() === key);
                if (section) {
                    event.preventDefault();
                    actionsRef.current.scrollToId(section.id);
                    return;
                }
                const matchedTheme = THEMES.find((item) => item.shortcut.toLowerCase() === key);
                if (matchedTheme) {
                    event.preventDefault();
                    actionsRef.current.chooseTheme(matchedTheme.id);
                    return;
                }
            }

            if (!openRef.current) return;
            if (event.key === "Escape") {
                event.preventDefault();
                actionsRef.current.closeMenu();
            }
            const items = [...(panelRef.current?.querySelectorAll<HTMLElement>("[data-menu-item]") || [])];
            if (!items.length) return;
            if (event.key === "ArrowDown" || event.key === "j") {
                event.preventDefault();
                setSelected((current) => (current + 1 + items.length) % items.length);
            }
            if (event.key === "ArrowUp" || (event.key === "k" && !event.metaKey && !event.ctrlKey)) {
                event.preventDefault();
                setSelected((current) => (current - 1 + items.length) % items.length);
            }
            if (event.key === "Enter") {
                event.preventDefault();
                const current = selectedRef.current;
                items[current < 0 || current >= items.length ? 0 : current]?.click();
            }
        };
        const onClick = (event: MouseEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) actionsRef.current.closeMenu();
        };
        window.addEventListener("keydown", onKey);
        document.addEventListener("click", onClick);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.removeEventListener("click", onClick);
        };
    }, [modKey]);

    const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Escape") {
            event.preventDefault();
            if (query) setQuery("");
            else closeMenu();
            return;
        }
        if (itemCount === 0) return;
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setSelected((current) => (current + 1 + itemCount) % itemCount);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setSelected((current) => (current - 1 + itemCount) % itemCount);
        } else if (event.key === "Enter") {
            event.preventDefault();
            const items = [...(panelRef.current?.querySelectorAll<HTMLElement>("[data-menu-item]") || [])];
            items[selected < 0 || selected >= items.length ? 0 : selected]?.click();
        }
    };

    const themeOffset = SECTIONS.length;

    return (
        <nav
            ref={menuRef}
            className={`menu${open ? " is-open" : ""}`}
            aria-label="Primary"
            onMouseEnter={() => {
                if (!busy.current && window.matchMedia("(pointer: fine)").matches) openMenu(false);
            }}
            onMouseLeave={() => {
                if (!busy.current && window.matchMedia("(pointer: fine)").matches) closeMenu();
            }}
        >
            <div
                className="menu-bar"
                onClick={(event) => {
                    if ((event.target as Element).closest("a, button")) return;
                    if (window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 640) return;
                    toggleMenu(false);
                }}
            >
                <img className="avatar" src={SITE.photo} alt={SITE.name} width={40} height={40} decoding="async" />
                <div className="menu-status">
                    <div className="menu-identity">
                        <span className="menu-name">{SITE.name}</span>
                        <span className="status-line">
                            <span className="status-sizer" aria-hidden="true">
                                _
                            </span>
                            <span className={statusClass(0)}>Full Stack Developer</span>
                            <span className={statusClass(1)} inert={status !== 1 ? true : undefined}>
                                <span className="ping" aria-hidden="true">
                                    <span></span>
                                    <span></span>
                                </span>
                                Available for work
                            </span>
                            <span className={statusClass(2)} inert={status !== 2 ? true : undefined}>
                                <LocationIcon />
                                Dhaka, Bangladesh
                            </span>
                            <span className={statusClass(3)} inert={status !== 3 ? true : undefined}>
                                <ClockIcon />
                                {dhakaTime} · UTC+6
                            </span>
                            <span className={statusClass(4)} inert={status !== 4 ? true : undefined}>
                                <a className="status-mail" href={`mailto:${SITE.email}`}>
                                    <MailIcon />
                                    {SITE.email}
                                </a>
                            </span>
                        </span>
                    </div>
                    <button
                        className="menu-toggle-btn"
                        type="button"
                        aria-label="Toggle menu"
                        aria-expanded={open}
                        aria-controls="menu-panel"
                        onClick={() => toggleMenu(false)}
                    >
                        <MenuBarsIcon />
                        <kbd className="menu-kbd">
                            <span className="mod-key">{modKey}</span>K
                        </kbd>
                    </button>
                </div>
            </div>
            <div
                id="menu-panel"
                ref={panelRef}
                className="menu-panel"
                hidden={!shown}
                onAnimationEnd={(event) => {
                    if (event.target !== panelRef.current) return;
                    if (event.animationName === "panel-out") finishClose();
                    if (event.animationName === "panel-in") finishOpen();
                }}
            >
                <hr className="menu-rule" />
                <div className="menu-search-wrap">
                    <SearchIcon />
                    <input
                        ref={searchRef}
                        className="menu-search"
                        type="search"
                        value={query}
                        placeholder="Search sections, projects, stack…"
                        aria-label="Search command palette"
                        onChange={(event) => {
                            setQuery(event.currentTarget.value);
                            setSelected(0);
                        }}
                        onKeyDown={handleSearchKeyDown}
                    />
                </div>
                {isSearching ? (
                    searchResults.length > 0 ? (
                        <div className="menu-results">
                            {searchResults.map((result, index) => (
                                <button
                                    key={result.key}
                                    className={`menu-item${selected === index ? " is-selected" : ""}`}
                                    data-menu-item
                                    type="button"
                                    onMouseEnter={() => setSelected(index)}
                                    onClick={() => runSearchResult(result)}
                                >
                                    {result.icon}
                                    <span>{result.label}</span>
                                    <span className="menu-item-meta">{result.meta || result.group}</span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="menu-empty">No matches for “{query.trim()}”</p>
                    )
                ) : (
                    <>
                        <div className="menu-label">Sections</div>
                        {SECTIONS.map((section, index) => (
                            <button
                                key={section.id}
                                className={`menu-item${activeSection === section.id ? " is-active" : ""}${selected === index ? " is-selected" : ""}`}
                                data-menu-item
                                type="button"
                                aria-current={activeSection === section.id ? "location" : undefined}
                                onMouseEnter={() => setSelected(index)}
                                onClick={() => scrollToId(section.id)}
                            >
                                {section.icon}
                                <span>{section.label}</span>
                                <kbd className="menu-item-kbd">{section.shortcut}</kbd>
                            </button>
                        ))}
                        <hr className="menu-rule" />
                        <div className="menu-label">Theme</div>
                        <div className="theme-grid">
                            {THEMES.map((item, index) => (
                                <button
                                    key={item.id}
                                    className={`menu-item${theme === item.id ? " is-active" : ""}${selected === themeOffset + index ? " is-selected" : ""}`}
                                    data-menu-item
                                    type="button"
                                    aria-pressed={theme === item.id}
                                    onMouseEnter={() => setSelected(themeOffset + index)}
                                    onClick={() => chooseTheme(item.id)}
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                    <kbd className="menu-item-kbd">{item.shortcut}</kbd>
                                </button>
                            ))}
                        </div>
                    </>
                )}
                <div className="menu-safe"></div>
            </div>
        </nav>
    );
}
