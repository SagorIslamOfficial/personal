import { useEffect, useRef, useState } from "react";
import type { Project } from "../data/portfolio";
import { ExternalLink } from "./ExternalLink";
import { GalleryNotch } from "./GalleryNotch";
import { ArrowIcon, CloseIcon, DemoMark, GithubMark } from "./icons";
import { wrapIndex } from "../lib/wrapIndex";

export function ProjectModal({
    project,
    projectIndex,
    totalProjects,
    onClose,
    onStepProject,
}: {
    project: Project;
    projectIndex: number;
    totalProjects: number;
    onClose: () => void;
    onStepProject: (delta: number) => void;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [gallery, setGallery] = useState({ title: project.title, index: 0 });
    const activeImage = gallery.title === project.title ? gallery.index : 0;
    const totalImages = project.images.length;
    const src = project.images[activeImage] || project.images[0];
    const label = project.imageLabels[activeImage] || `Preview ${activeImage + 1}`;
    const stepImage = (delta: number) =>
        setGallery((current) => {
            const base = current.title === project.title ? current.index : 0;
            return { title: project.title, index: wrapIndex(base + delta, totalImages) };
        });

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

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "ArrowLeft") {
                event.preventDefault();
                setGallery((current) => {
                    const base = current.title === project.title ? current.index : 0;
                    return { title: project.title, index: wrapIndex(base - 1, totalImages) };
                });
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                setGallery((current) => {
                    const base = current.title === project.title ? current.index : 0;
                    return { title: project.title, index: wrapIndex(base + 1, totalImages) };
                });
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [project.title, totalImages]);

    const { caseStudy } = project;

    return (
        <dialog
            ref={dialogRef}
            className="project-modal"
            aria-labelledby="project-modal-title"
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
                        <h2 id="project-modal-title">{project.title}</h2>
                        {caseStudy?.role ? <p className="period">{caseStudy.role}</p> : null}
                    </div>
                    <button
                        type="button"
                        className="contact-close"
                        aria-label="Close case study"
                        onClick={onClose}
                    >
                        <CloseIcon />
                    </button>
                </div>

                <div className="project-modal-media">
                    <img
                        className="project-image"
                        src={src}
                        alt={`${project.title}: ${label}`}
                        width={800}
                        height={450}
                        decoding="async"
                    />
                    <GalleryNotch index={activeImage} total={totalImages} label={label} onStep={stepImage} />
                </div>

                <div className="project-modal-body">
                    <p className="project-modal-summary">{caseStudy?.summary || project.description}</p>

                    {caseStudy?.highlights.length ? (
                        <div className="project-modal-section">
                            <h3>Highlights</h3>
                            <ul className="bullets">
                                {caseStudy.highlights.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    <ul className="project-stack">
                        {project.stack.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>

                <div className="project-modal-foot">
                    {totalProjects > 1 ? (
                        <div className="project-modal-nav" aria-label="Browse projects">
                            <button
                                type="button"
                                aria-label="Previous project"
                                onClick={() => onStepProject(-1)}
                            >
                                <ArrowIcon dir="prev" />
                                Prev
                            </button>
                            <span className="period">
                                {projectIndex + 1} / {totalProjects}
                            </span>
                            <button
                                type="button"
                                aria-label="Next project"
                                onClick={() => onStepProject(1)}
                            >
                                Next
                                <ArrowIcon dir="next" />
                            </button>
                        </div>
                    ) : null}
                    <div className="project-actions">
                        {project.code?.trim() ? (
                            <ExternalLink href={project.code}>
                                Code
                                <GithubMark />
                            </ExternalLink>
                        ) : null}
                        {project.demo?.trim() ? (
                            <ExternalLink className="project-demo" href={project.demo}>
                                Live Demo
                                <DemoMark />
                            </ExternalLink>
                        ) : null}
                    </div>
                </div>
            </div>
        </dialog>
    );
}
