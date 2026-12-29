import { lazy, Suspense, useEffect, useState } from "react";

const ShortcutsDialog = lazy(() => import("./ShortcutsDialog"));

export function ShortcutsModal() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "?" || event.metaKey || event.ctrlKey || event.altKey) return;
            const target = event.target as HTMLElement | null;
            const isEditable =
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                target instanceof HTMLSelectElement ||
                Boolean(target?.isContentEditable);
            if (isEditable) return;
            event.preventDefault();
            setOpen((current) => !current);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    if (!open) return null;
    return (
        <Suspense fallback={null}>
            <ShortcutsDialog onClose={() => setOpen(false)} />
        </Suspense>
    );
}
