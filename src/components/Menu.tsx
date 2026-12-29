import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SITE } from "../data/portfolio";
import { applyTheme, readTheme, type Theme } from "../lib/theme";
import {
    DarkIcon,
    ExperienceIcon,
    HomeIcon,
    LightIcon,
    ProjectsIcon,
    StackIcon,
    SystemIcon,
} from "./icons";

const SECTIONS = [
    { id: "hero", label: "Home", icon: <HomeIcon /> },
    { id: "experience", label: "Experience", icon: <ExperienceIcon /> },
    { id: "projects", label: "Projects", icon: <ProjectsIcon /> },
    { id: "stack", label: "Stack", icon: <StackIcon /> },
];

const THEMES: { id: Theme; label: string; icon: ReactNode }[] = [
    { id: "light", label: "Light", icon: <LightIcon /> },
    { id: "dark", label: "Dark", icon: <DarkIcon /> },
    { id: "system", label: "System", icon: <SystemIcon /> },
];

const ITEM_COUNT = SECTIONS.length + THEMES.length;

function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Menu() {
    const menuRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [shown, setShown] = useState(false);
    const [theme, setTheme] = useState<Theme>(() => readTheme());
    const [selected, setSelected] = useState(0);
    const [status, setStatus] = useState(0);
    const [leaving, setLeaving] = useState<number | null>(null);
    const modKey = /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? "⌘" : "Ctrl";
    const busy = useRef(false);
    const busyTimer = useRef(0);
    const openTimer = useRef(0);
    const closeTimer = useRef(0);
    const openRef = useRef(false);
    const selectedRef = useRef(selected);
    const openFrom = useRef({ height: 0, pad: 0, opacity: 0 });
    const finishOpenRef = useRef<() => void>(() => {});
    const toggleMenuRef = useRef<() => void>(() => {});
    const closeMenuRef = useRef<() => void>(() => {});
    const [motion, setMotion] = useState<"open" | "close" | null>(null);

    useEffect(() => {
        applyTheme(readTheme());
    }, []);

    useEffect(() => {
        let leavingTimer = 0;
        const timer = window.setInterval(() => {
            if (document.hidden || openRef.current) return;
            setStatus((current) => {
                setLeaving(current);
                return (current + 1) % 4;
            });
            window.clearTimeout(leavingTimer);
            leavingTimer = window.setTimeout(() => setLeaving(null), 600);
        }, 4000);
        return () => {
            window.clearInterval(timer);
            window.clearTimeout(leavingTimer);
        };
    }, []);

    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => {
            if (readTheme() === "system") applyTheme("system");
        };
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    const clearPanelVars = () => {
        const panel = panelRef.current;
        if (!panel) return;
        panel.style.removeProperty("--panel-height");
        panel.style.removeProperty("--panel-from");
        panel.style.removeProperty("--panel-pad");
        panel.style.removeProperty("--panel-pad-from");
        panel.style.removeProperty("--panel-opacity-from");
    };

    const finishOpen = () => {
        const panel = panelRef.current;
        if (!panel || !openRef.current) return;
        panel.classList.remove("is-opening");
        clearPanelVars();
        setMotion(null);
    };

    const finishClose = () => {
        const panel = panelRef.current;
        if (openRef.current) return;
        if (panel) panel.hidden = true;
        setShown(false);
        setMotion(null);
        panel?.classList.remove("is-closing", "is-opening");
        clearPanelVars();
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
        clearPanelVars();
        openRef.current = true;
        setOpen(true);
        setShown(true);
        setSelected(window.innerWidth < 480 ? -1 : 0);
        setMotion(prefersReducedMotion() ? null : "open");
    };

    useLayoutEffect(() => {
        if (motion !== "open" || !shown) return;
        const panel = panelRef.current;
        if (!panel || prefersReducedMotion()) return;
        const { height: fromHeight, pad: fromPad, opacity: fromOpacity } = openFrom.current;
        panel.classList.remove("is-opening");
        clearPanelVars();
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
        openTimer.current = window.setTimeout(() => finishOpenRef.current(), 420);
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

    useEffect(() => {
        finishOpenRef.current = finishOpen;
        selectedRef.current = selected;
        toggleMenuRef.current = toggleMenu;
        closeMenuRef.current = closeMenu;
    });

    const scrollToId = (id: string) => {
        const target = document.getElementById(id);
        if (!target) return;
        window.scrollTo({
            top: target.offsetTop - 150,
            behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
        closeMenu();
    };

    const chooseTheme = (next: Theme) => {
        setTheme(next);
        applyTheme(next);
    };

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const isMac = modKey === "⌘";
            if (event.key.toLowerCase() === "k" && (isMac ? event.metaKey : event.ctrlKey)) {
                event.preventDefault();
                toggleMenuRef.current();
                return;
            }
            if (!openRef.current) return;
            const target = event.target as HTMLElement | null;
            const isEditable =
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                target instanceof HTMLSelectElement ||
                Boolean(target?.isContentEditable);
            if (isEditable) return;
            if (event.key === "Escape") {
                event.preventDefault();
                closeMenuRef.current();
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
                const item = items[current < 0 ? 0 : current];
                item?.click();
            }
        };
        const onClick = (event: MouseEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) closeMenuRef.current();
        };
        window.addEventListener("keydown", onKey);
        document.addEventListener("click", onClick);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.removeEventListener("click", onClick);
        };
    }, [modKey]);

    const statusClass = (index: number) =>
        `status-item${status === index ? " is-current" : ""}${leaving === index ? " is-leaving" : ""}`;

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
                                <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true">
                                    <path
                                        fill="currentColor"
                                        fillRule="evenodd"
                                        d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041q.091-.053.255-.153c.217-.133.524-.33.89-.589a19.6 19.6 0 0 0 2.682-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.6 19.6 0 0 0 2.682 2.282 17 17 0 0 0 1.145.742M12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6"
                                        clipRule="evenodd"
                                    />
                                </svg>
                                Dhaka, Bangladesh
                            </span>
                            <span className={statusClass(3)} inert={status !== 3 ? true : undefined}>
                                <a className="status-mail" href={`mailto:${SITE.email}`}>
                                    <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true">
                                        <g fill="currentColor">
                                            <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0z" />
                                            <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0z" />
                                        </g>
                                    </svg>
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
                        <svg className="menu-bars" viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true">
                            <path
                                fill="none"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                            />
                        </svg>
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
                        className={`menu-item${selected === index ? " is-selected" : ""}`}
                        data-menu-item
                        type="button"
                        onMouseEnter={() => setSelected(index)}
                        onClick={() => scrollToId(section.id)}
                    >
                        {section.icon} {section.label}
                    </button>
                ))}
                <hr className="menu-rule" />
                <div className="menu-label">Theme</div>
                <div className="theme-grid">
                    {THEMES.map((item, index) => (
                        <button
                            key={item.id}
                            className={`menu-item${theme === item.id ? " is-active" : ""}${selected === index + 4 ? " is-selected" : ""}`}
                            data-menu-item
                            type="button"
                            onMouseEnter={() => setSelected(index + 4)}
                            onClick={() => chooseTheme(item.id)}
                        >
                            {item.icon} {item.label}
                        </button>
                    ))}
                </div>
                <div className="menu-safe"></div>
            </div>
        </nav>
    );
}
