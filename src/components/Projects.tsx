import { useRef, useState, type CSSProperties } from "react";
import { PROJECTS, VISIBLE_PROJECTS, type Project } from "../data/portfolio";
import { DemoMark, GithubMark, ProjectsIcon } from "./icons";

function wrapIndex(index: number, total: number) {
    return ((index % total) + total) % total;
}

function ArrowIcon({ dir }: { dir: "prev" | "next" }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d={dir === "prev" ? "M15 6 9 12l6 6" : "M9 6l6 6-6 6"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function GalleryNotch({
    index,
    total,
    label,
    onStep,
}: {
    index: number;
    total: number;
    label: string;
    onStep: (delta: number) => void;
}) {
    return (
        <div className="project-notch">
            <span>
                {index + 1} / {total} · {label}
            </span>
            <div className="project-notch-arrows">
                <button type="button" aria-label="Previous preview" onClick={() => onStep(-1)}>
                    <ArrowIcon dir="prev" />
                </button>
                <button type="button" aria-label="Next preview" onClick={() => onStep(1)}>
                    <ArrowIcon dir="next" />
                </button>
            </div>
        </div>
    );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
    const [active, setActive] = useState(0);
    const total = project.images.length;
    const src = project.images[active] || project.images[0];
    const label = project.imageLabels[active] || `Preview ${active + 1}`;

    const step = (delta: number) => setActive((current) => wrapIndex(current + delta, total));

    return (
        <li className="project-item" style={{ "--i": index } as CSSProperties}>
            <article className="project-card">
                <div className="project-media">
                    <img
                        className="project-image"
                        src={src}
                        alt={`${project.title}: ${label}`}
                        width={960}
                        height={540}
                        loading={index < VISIBLE_PROJECTS ? "eager" : "lazy"}
                        decoding="async"
                    />
                    <GalleryNotch index={active} total={total} label={label} onStep={step} />
                </div>
                <div className="project-body">
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <ul className="project-stack">
                        {project.stack.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                    {project.code?.trim() || project.demo?.trim() ? (
                        <div className="project-foot">
                            <div className="project-actions">
                                {project.code?.trim() ? (
                                    <a href={project.code} target="_blank" rel="noopener noreferrer">
                                        Code
                                        <GithubMark />
                                    </a>
                                ) : null}
                                {project.demo?.trim() ? (
                                    <a
                                        className="project-demo"
                                        href={project.demo}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Live Demo
                                        <DemoMark />
                                    </a>
                                ) : null}
                            </div>
                        </div>
                    ) : null}
                </div>
            </article>
        </li>
    );
}

export default function Projects() {
    const sectionRef = useRef<HTMLElement>(null);
    const [shown, setShown] = useState(VISIBLE_PROJECTS);
    const visible = PROJECTS.slice(0, shown);
    const hasMore = shown < PROJECTS.length;
    const canCollapse = shown > VISIBLE_PROJECTS;

    const showMore = () => {
        setShown((current) => Math.min(current + VISIBLE_PROJECTS, PROJECTS.length));
    };

    const showLess = () => {
        setShown(VISIBLE_PROJECTS);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        sectionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    };

    return (
        <section id="projects" className="section" ref={sectionRef}>
            <div className="section-title">
                <ProjectsIcon />
                <h2>Projects</h2>
            </div>
            <ul className="project-grid">
                {visible.map((project, index) => (
                    <ProjectCard key={project.title} project={project} index={index} />
                ))}
            </ul>
            {PROJECTS.length > VISIBLE_PROJECTS ? (
                <button
                    className="see-more"
                    type="button"
                    aria-expanded={canCollapse}
                    onClick={hasMore ? showMore : showLess}
                >
                    {hasMore ? "See more" : "See less"}
                </button>
            ) : null}
        </section>
    );
}
