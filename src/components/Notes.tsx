import { lazy, Suspense, useEffect, useState } from "react";
import { NOTES } from "../data/portfolio";
import { ExternalLink } from "./ExternalLink";
import { DemoMark, NotesIcon } from "./icons";
import { Section } from "./Section";

const NoteModal = lazy(() => import("./NoteModal"));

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
            {activeNote ? (
                <Suspense fallback={null}>
                    <NoteModal note={activeNote} onClose={() => setActiveIndex(null)} />
                </Suspense>
            ) : null}
        </Section>
    );
}
