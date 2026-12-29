import { useEffect, useRef } from "react";
import type { Note } from "../data/portfolio";
import { ExternalLink } from "./ExternalLink";
import { CloseIcon, DemoMark } from "./icons";

export default function NoteModal({ note, onClose }: { note: Note; onClose: () => void }) {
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
            className="project-modal note-modal"
            aria-labelledby="note-modal-title"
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
                        <p className="period">
                            {note.date} · {note.readTime}
                        </p>
                        <h2 id="note-modal-title">{note.title}</h2>
                    </div>
                    <button
                        type="button"
                        className="contact-close"
                        aria-label="Close note"
                        onClick={onClose}
                    >
                        <CloseIcon />
                    </button>
                </div>

                <div className="project-modal-body">
                    {note.paragraphs.map((paragraph) => (
                        <p className="project-modal-summary" key={paragraph}>
                            {paragraph}
                        </p>
                    ))}
                    {note.takeaways.length > 0 ? (
                        <div className="project-modal-section">
                            <h3>Key takeaways</h3>
                            <ul className="bullets">
                                {note.takeaways.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                </div>

                {note.link ? (
                    <div className="project-modal-foot note-modal-foot">
                        <div className="project-actions">
                            <ExternalLink className="project-demo" href={note.link.href}>
                                {note.link.label}
                                <DemoMark />
                            </ExternalLink>
                        </div>
                    </div>
                ) : null}
            </div>
        </dialog>
    );
}
