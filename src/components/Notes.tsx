import { useEffect, useRef, useState } from "react";
import { NOTES, type Note } from "../data/portfolio";
import { ExternalLink } from "./ExternalLink";
import { CloseIcon, DemoMark, NotesIcon } from "./icons";
import { Section } from "./Section";

function NoteModal({ note, onClose }: { note: Note; onClose: () => void }) {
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

export default function Notes() {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const activeNote = activeIndex !== null ? NOTES[activeIndex] : null;

    useEffect(() => {
        const onOpenNote = (event: Event) => {
            const index = (event as CustomEvent<number>).detail;
            if (typeof index === "number" && index >= 0 && index < NOTES.length) {
                setActiveIndex(index);
            }
        };
        window.addEventListener("portfolio:open-note", onOpenNote);
        return () => window.removeEventListener("portfolio:open-note", onOpenNote);
    }, []);

    return (
        <Section id="notes" title="Notes" icon={<NotesIcon />}>
            <ul className="jobs notes">
                {NOTES.map((note, index) => (
                    <li key={note.slug}>
                        <div>
                            <p className="period">
                                {note.date} · {note.readTime}
                            </p>
                            <h3>
                                <button
                                    type="button"
                                    className="project-title-btn note-title-btn"
                                    onClick={() => setActiveIndex(index)}
                                >
                                    {note.title}
                                </button>
                            </h3>
                        </div>
                        <p className="note-summary">{note.summary}</p>
                        <div className="note-actions">
                            <button
                                type="button"
                                className="see-more project-details-btn"
                                onClick={() => setActiveIndex(index)}
                            >
                                Read note
                            </button>
                            {note.link ? (
                                <ExternalLink className="project-demo note-ref-link" href={note.link.href}>
                                    {note.link.label}
                                    <DemoMark />
                                </ExternalLink>
                            ) : null}
                        </div>
                    </li>
                ))}
            </ul>
            {activeNote ? <NoteModal note={activeNote} onClose={() => setActiveIndex(null)} /> : null}
        </Section>
    );
}
