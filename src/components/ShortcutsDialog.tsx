import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";

const SHORTCUT_GROUPS = [
    {
        title: "Navigation",
        items: [
            { keys: ["⌘", "K"], label: "Open menu & search" },
            { keys: ["1–6"], label: "Jump to section" },
            { keys: ["↑", "↓"], label: "Navigate menu (or j / k)" },
            { keys: ["Enter"], label: "Activate selected item" },
        ],
    },
    {
        title: "Appearance & Modals",
        items: [
            { keys: ["L", "D", "S"], label: "Light, Dark, or System theme" },
            { keys: ["←", "→"], label: "Step project modal screenshots" },
            { keys: ["Esc"], label: "Close menu, modal, or pinned tech" },
            { keys: ["?"], label: "Toggle keyboard shortcuts" },
        ],
    },
] as const;

export default function ShortcutsDialog({ onClose }: { onClose: () => void }) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        if (!dialog.open) dialog.showModal();
        return () => {
            document.body.style.overflow = previousOverflow;
            if (dialog.open) dialog.close();
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="project-modal shortcuts-modal"
            aria-labelledby="shortcuts-modal-title"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (event.target === dialogRef.current) onClose();
            }}
        >
            <div className="project-modal-inner">
                <div className="project-modal-head">
                    <div>
                        <h2 id="shortcuts-modal-title">Keyboard shortcuts</h2>
                        <p className="period">Press ? anytime to toggle</p>
                    </div>
                    <button
                        type="button"
                        className="contact-close"
                        aria-label="Close shortcuts"
                        onClick={onClose}
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className="shortcuts-groups">
                    {SHORTCUT_GROUPS.map((group) => (
                        <div className="shortcuts-group" key={group.title}>
                            <h3>{group.title}</h3>
                            <dl>
                                {group.items.map((item) => (
                                    <div key={item.label}>
                                        <dt>{item.label}</dt>
                                        <dd>
                                            {item.keys.map((key) => (
                                                <kbd key={key}>{key}</kbd>
                                            ))}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    ))}
                </div>
            </div>
        </dialog>
    );
}
