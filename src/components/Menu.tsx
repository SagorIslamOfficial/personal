import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SITE } from "../data/portfolio";
import { prefersReducedMotion } from "../lib/motion";
import { applyTheme, readTheme, type Theme } from "../lib/theme";
import { useMenuStatus } from "../lib/useMenuStatus";
import { useSectionSpy } from "../lib/useSectionSpy";
import {
    DarkIcon,
    ExperienceIcon,
    HomeIcon,
    LightIcon,
    LocationIcon,
    MailIcon,
    MenuBarsIcon,
    OpenSourceIcon,
    ProjectsIcon,
    StackIcon,
    SystemIcon,
} from "./icons";

const SECTIONS = [
    { id: "hero", label: "Home", shortcut: "1", icon: <HomeIcon /> },
    { id: "experience", label: "Experience", shortcut: "2", icon: <ExperienceIcon /> },
    { id: "open-source", label: "Open Source", shortcut: "3", icon: <OpenSourceIcon /> },
    { id: "projects", label: "Projects", shortcut: "4", icon: <ProjectsIcon /> },
    { id: "stack", label: "Stack", shortcut: "5", icon: <StackIcon /> },
] as const;

const SECTION_IDS = SECTIONS.map((section) => section.id);

const THEMES: { id: Theme; label: string; shortcut: string; icon: ReactNode }[] = [
    { id: "light", label: "Light", shortcut: "L", icon: <LightIcon /> },
    { id: "dark", label: "Dark", shortcut: "D", icon: <DarkIcon /> },
    { id: "system", label: "System", shortcut: "S", icon: <SystemIcon /> },
];

const ITEM_COUNT = SECTIONS.length + THEMES.length;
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

export default function Menu() {
    const menuRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const openRef = useRef(false);
    const [open, setOpen] = useState(false);
    const [shown, setShown] = useState(false);
    const [theme, setTheme] = useState<Theme>(() => readTheme());
    const [selected, setSelected] = useState(0);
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
        toggleMenu: () => void;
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
    const { status, statusClass } = useMenuStatus(4, openRef);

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
    };

    const finishClose = () => {
        const panel = panelRef.current;
        if (openRef.current) return;
        if (panel) panel.hidden = true;
        setShown(false);
        setMotion(null);
        panel?.classList.remove("is-closing", "is-opening");
        clearPanelVars(panel);
    };

    const closeMenu = () => {
        const panel = panelRef.current;
        if (!openRef.current) return;
        openRef.current = false;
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

    const openMenu = () => {
        const panel = panelRef.current;
        if (openRef.current) return;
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
        setSelected(window.innerWidth < 480 ? -1 : activeIndex);
        setMotion(prefersReducedMotion() ? null : "open");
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

    const toggleMenu = () => {
        busy.current = true;
        if (openRef.current) closeMenu();
        else openMenu();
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

    useEffect(() => {
        selectedRef.current = selected;
        actionsRef.current = { finishOpen, toggleMenu, closeMenu, scrollToId, chooseTheme };
    });

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const isMac = modKey === "⌘";
            if (event.key.toLowerCase() === "k" && (isMac ? event.metaKey : event.ctrlKey)) {
                event.preventDefault();
                actionsRef.current.toggleMenu();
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
            if (event.key === "ArrowDown" || event.key === "j") {
                event.preventDefault();
                setSelected((current) => (current + 1 + ITEM_COUNT) % ITEM_COUNT);
            }
            if (event.key === "ArrowUp" || (event.key === "k" && !event.metaKey && !event.ctrlKey)) {
                event.preventDefault();
                setSelected((current) => (current - 1 + ITEM_COUNT) % ITEM_COUNT);
            }
            if (event.key === "Enter") {
                event.preventDefault();
                const items = [...(panelRef.current?.querySelectorAll<HTMLElement>("[data-menu-item]") || [])];
                const current = selectedRef.current;
                items[current < 0 ? 0 : current]?.click();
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

    return (
        <nav
            ref={menuRef}
            className={`menu${open ? " is-open" : ""}`}
            aria-label="Primary"
            onMouseEnter={() => {
                if (!busy.current && window.matchMedia("(pointer: fine)").matches) openMenu();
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
                    toggleMenu();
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
                        onClick={toggleMenu}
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
                            className={`menu-item${theme === item.id ? " is-active" : ""}${selected === index + SECTIONS.length ? " is-selected" : ""}`}
                            data-menu-item
                            type="button"
                            aria-pressed={theme === item.id}
                            onMouseEnter={() => setSelected(index + SECTIONS.length)}
                            onClick={() => chooseTheme(item.id)}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                            <kbd className="menu-item-kbd">{item.shortcut}</kbd>
                        </button>
                    ))}
                </div>
                <div className="menu-safe"></div>
            </div>
        </nav>
    );
}
