import { useRef, useState } from "react";
import { prefersReducedMotion } from "./motion";

export function useExpandableList<T>(
    items: readonly T[],
    pageSize: number,
    options?: { scrollOnCollapse?: boolean },
) {
    const scrollOnCollapse = options?.scrollOnCollapse ?? true;
    const sectionRef = useRef<HTMLElement>(null);
    const [shown, setShown] = useState(pageSize);

    const visible = items.slice(0, shown);
    const extra = items.slice(pageSize);
    const hasMore = shown < items.length;
    const canCollapse = shown > pageSize;

    const toggle = () => {
        if (hasMore) {
            setShown((current) => Math.min(current + pageSize, items.length));
            return;
        }
        setShown(pageSize);
        if (scrollOnCollapse) {
            sectionRef.current?.scrollIntoView({
                behavior: prefersReducedMotion() ? "auto" : "smooth",
                block: "start",
            });
        }
    };

    return {
        sectionRef,
        visible,
        extra,
        hasMore,
        canCollapse,
        toggle,
    };
}
