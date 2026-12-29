import { useState } from "react";
import { PROJECTS, VISIBLE_PROJECTS, type Project } from "../data/portfolio";
import { useExpandableList } from "../lib/useExpandableList";
import { ExternalLink } from "./ExternalLink";
import { ArrowIcon, DemoMark, GithubMark, ProjectsIcon } from "./icons";
import { Section } from "./Section";
import { SeeMoreButton } from "./SeeMoreButton";

function wrapIndex(index: number, total: number) {
    return ((index % total) + total) % total;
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

function ProjectCard({ project }: { project: Project }) {
    const [active, setActive] = useState(0);
    const total = project.images.length;
    const src = project.images[active] || project.images[0];
    const label = project.imageLabels[active] || `Preview ${active + 1}`;

    const step = (delta: number) => setActive((current) => wrapIndex(current + delta, total));

    return (
        <li className="project-item">
            <article className="project-card">
                <div className="project-media">
                    <img
                        className="project-image"
                        src={src}
                        alt={`${project.title}: ${label}`}
                        width={800}
                        height={450}
                        loading="lazy"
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
                    ) : null}
                </div>
            </article>
        </li>
    );
}

export default function Projects() {
    const { sectionRef, visible, hasMore, canCollapse, toggle } = useExpandableList(PROJECTS, VISIBLE_PROJECTS);

    return (
        <Section id="projects" title="Projects" icon={<ProjectsIcon />} ref={sectionRef}>
            <ul className="project-grid">
                {visible.map((project) => (
                    <ProjectCard key={project.title} project={project} />
                ))}
            </ul>
            {PROJECTS.length > VISIBLE_PROJECTS ? (
                <SeeMoreButton
                    expanded={canCollapse}
                    label={hasMore ? "See more" : "See less"}
                    onClick={toggle}
                />
            ) : null}
        </Section>
    );
}
