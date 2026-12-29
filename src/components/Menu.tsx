import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SITE } from "../data/portfolio";
import { applyTheme, readTheme, type Theme } from "../lib/theme";
import {
    DarkIcon,
    ExperienceIcon,
    HomeIcon,
    LightIcon,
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
];

const THEMES: { id: Theme; label: string; shortcut: string; icon: ReactNode }[] = [
    { id: "light", label: "Light", shortcut: "L", icon: <LightIcon /> },
    { id: "dark", label: "Dark", shortcut: "D", icon: <DarkIcon /> },
    { id: "system", label: "System", shortcut: "S", icon: <SystemIcon /> },
];

const ITEM_COUNT = SECTIONS.length + THEMES.length;
const ACTIVE_OFFSET_PX = 180;

function readHashSection(): string {
    const hash = window.location.hash.slice(1);
    return SECTIONS.some((section) => section.id === hash) ? hash : "hero";
}

function sectionUrl(id: string): string {
    const base = `${window.location.pathname}${window.location.search}`;
    return id === "hero" ? base : `${base}#${id}`;
}

function syncUrl(id: string, mode: "push" | "replace") {
    const next = sectionUrl(id);
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next === current) return;
    if (mode === "push") window.history.pushState(null, "", next);
    else window.history.replaceState(null, "", next);
}

function detectActiveSection(): string {
    if (window.scrollY < 40) return "hero";
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        return SECTIONS[SECTIONS.length - 1].id;
    }
    let current = "hero";
    for (const section of SECTIONS) {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) {
            current = section.id;
        }
    }
    return current;
}

function scrollToSectionElement(id: string, behavior: ScrollBehavior) {
    if (id === "hero") {
        window.scrollTo({ top: 0, behavior });
        return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    window.scrollTo({ top: Math.max(target.offsetTop - 150, 0), behavior });
}

function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Menu() {
    const menuRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [shown, setShown] = useState(false);
    const [theme, setTheme] = useState<Theme>(() => readTheme());
    const [activeSection, setActiveSection] = useState<string>(() => readHashSection());
    const [selected, setSelected] = useState(0);
    const [status, setStatus] = useState(0);
    const [leaving, setLeaving] = useState<number | null>(null);
    const modKey = /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? "⌘" : "Ctrl";
    const busy = useRef(false);
    const busyTimer = useRef(0);
    const openTimer = useRef(0);
    const closeTimer = useRef(0);
    const scrollLockUntil = useRef(0);
    const openRef = useRef(false);
    const activeSectionRef = useRef(activeSection);
    const selectedRef = useRef(selected);
    const openFrom = useRef({ height: 0, pad: 0, opacity: 0 });
    const finishOpenRef = useRef<() => void>(() => {});
    const toggleMenuRef = useRef<() => void>(() => {});
    const closeMenuRef = useRef<() => void>(() => {});
    const scrollToIdRef = useRef<(id: string) => void>(() => {});
    const chooseThemeRef = useRef<(next: Theme) => void>(() => {});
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

    useEffect(() => {
        const initial = readHashSection();
        if (initial !== "hero") {
            scrollLockUntil.current = Date.now() + 200;
            scrollToSectionElement(initial, "auto");
        }

        let raf = 0;
        const update = () => {
            raf = 0;
            if (Date.now() < scrollLockUntil.current) return;
            const next = detectActiveSection();
            if (next !== activeSectionRef.current) {
                activeSectionRef.current = next;
                setActiveSection(next);
            }
            syncUrl(next, "replace");
        };

        const onScroll = () => {
            if (raf) return;
            raf = window.requestAnimationFrame(update);
        };

        const onPopState = () => {
            const next = readHashSection();
            scrollLockUntil.current = Date.now() + (prefersReducedMotion() ? 0 : 750);
            activeSectionRef.current = next;
            setActiveSection(next);
            scrollToSectionElement(next, prefersReducedMotion() ? "auto" : "smooth");
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        window.addEventListener("popstate", onPopState);
        window.addEventListener("hashchange", onPopState);
        return () => {
            if (raf) window.cancelAnimationFrame(raf);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            window.removeEventListener("popstate", onPopState);
            window.removeEventListener("hashchange", onPopState);
        };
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

    const scrollToId = (id: string) => {
        const behavior = prefersReducedMotion() ? "auto" : "smooth";
        scrollLockUntil.current = Date.now() + (behavior === "auto" ? 0 : 750);
        activeSectionRef.current = id;
        setActiveSection(id);
        syncUrl(id, "push");
        scrollToSectionElement(id, behavior);
        closeMenu();
    };

    const chooseTheme = (next: Theme) => {
        setTheme(next);
        applyTheme(next);
    };

    useEffect(() => {
        finishOpenRef.current = finishOpen;
        activeSectionRef.current = activeSection;
        selectedRef.current = selected;
        toggleMenuRef.current = toggleMenu;
        closeMenuRef.current = closeMenu;
        scrollToIdRef.current = scrollToId;
        chooseThemeRef.current = chooseTheme;
    });

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const isMac = modKey === "⌘";
            if (event.key.toLowerCase() === "k" && (isMac ? event.metaKey : event.ctrlKey)) {
                event.preventDefault();
                toggleMenuRef.current();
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
                    scrollToIdRef.current(section.id);
                    return;
                }
                const matchedTheme = THEMES.find((item) => item.shortcut.toLowerCase() === key);
                if (matchedTheme) {
                    event.preventDefault();
                    chooseThemeRef.current(matchedTheme.id);
                    return;
                }
            }

            if (!openRef.current) return;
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
