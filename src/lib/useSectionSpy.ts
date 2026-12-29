import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./motion";

const ACTIVE_OFFSET_PX = 180;

function readHashSection(sectionIds: readonly string[]): string {
    const hash = window.location.hash.slice(1);
    return sectionIds.includes(hash) ? hash : sectionIds[0];
}

function sectionUrl(id: string, homeId: string): string {
    const base = `${window.location.pathname}${window.location.search}`;
    return id === homeId ? base : `${base}#${id}`;
}

function syncUrl(id: string, homeId: string, mode: "push" | "replace") {
    const next = sectionUrl(id, homeId);
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next === current) return;
    if (mode === "push") window.history.pushState(null, "", next);
    else window.history.replaceState(null, "", next);
}

function detectActiveSection(sectionIds: readonly string[]): string {
    const homeId = sectionIds[0];
    if (window.scrollY < 40) return homeId;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        return sectionIds[sectionIds.length - 1];
    }
    let current = homeId;
    for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) {
            current = id;
        }
    }
    return current;
}

function scrollToSectionElement(id: string, homeId: string, behavior: ScrollBehavior) {
    if (id === homeId) {
        window.scrollTo({ top: 0, behavior });
        return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    window.scrollTo({ top: Math.max(target.offsetTop - 150, 0), behavior });
}

export function useSectionSpy(sectionIds: readonly string[]) {
    const homeId = sectionIds[0];
    const [activeSection, setActiveSection] = useState<string>(() => readHashSection(sectionIds));
    const activeSectionRef = useRef(activeSection);
    const scrollLockUntil = useRef(0);

    useEffect(() => {
        activeSectionRef.current = activeSection;
    }, [activeSection]);

    useEffect(() => {
        const initial = readHashSection(sectionIds);
        if (initial !== homeId) {
            scrollLockUntil.current = Date.now() + 200;
            scrollToSectionElement(initial, homeId, "auto");
        }

        let raf = 0;
        const update = () => {
            raf = 0;
            if (Date.now() < scrollLockUntil.current) return;
            const next = detectActiveSection(sectionIds);
            if (next !== activeSectionRef.current) {
                activeSectionRef.current = next;
                setActiveSection(next);
            }
            syncUrl(next, homeId, "replace");
        };

        const onScroll = () => {
            if (raf) return;
            raf = window.requestAnimationFrame(update);
        };

        const onPopState = () => {
            const next = readHashSection(sectionIds);
            if (next === activeSectionRef.current && Date.now() < scrollLockUntil.current) return;
            const behavior = prefersReducedMotion() ? "auto" : "smooth";
            scrollLockUntil.current = Date.now() + (behavior === "auto" ? 0 : 750);
            activeSectionRef.current = next;
            setActiveSection(next);
            scrollToSectionElement(next, homeId, behavior);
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
    }, [homeId, sectionIds]);

    const navigateTo = (id: string) => {
        const behavior = prefersReducedMotion() ? "auto" : "smooth";
        scrollLockUntil.current = Date.now() + (behavior === "auto" ? 0 : 750);
        activeSectionRef.current = id;
        setActiveSection(id);
        syncUrl(id, homeId, "push");
        scrollToSectionElement(id, homeId, behavior);
    };

    return { activeSection, activeSectionRef, navigateTo };
}
