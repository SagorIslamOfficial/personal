import { useEffect, useState, type RefObject } from "react";

export function useMenuStatus(count: number, pausedRef: RefObject<boolean>) {
    const [status, setStatus] = useState(0);
    const [leaving, setLeaving] = useState<number | null>(null);

    useEffect(() => {
        let leavingTimer = 0;
        const timer = window.setInterval(() => {
            if (document.hidden || pausedRef.current) return;
            setStatus((current) => {
                setLeaving(current);
                return (current + 1) % count;
            });
            window.clearTimeout(leavingTimer);
            leavingTimer = window.setTimeout(() => setLeaving(null), 600);
        }, 4000);
        return () => {
            window.clearInterval(timer);
            window.clearTimeout(leavingTimer);
        };
    }, [count, pausedRef]);

    const statusClass = (index: number) =>
        `status-item${status === index ? " is-current" : ""}${leaving === index ? " is-leaving" : ""}`;

    return { status, statusClass };
}
