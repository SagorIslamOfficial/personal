import { useState, type CSSProperties } from "react";
import { PROJECTS, VISIBLE_PROJECTS, type Project } from "../data/portfolio";
import { DemoMark, GithubMark, ProjectsIcon } from "./icons";

function ProjectCard({ project, index }: { project: Project; index: number }) {
    const [active, setActive] = useState(0);
    const src = project.images[active] || project.images[0];

    return (
        <li className="project-item" style={{ "--i": index } as CSSProperties}>
            <article className="project-card">
                <div className="project-media">
                    <img
                        className="project-image is-active"
                        src={src}
                        alt={`${project.title} preview ${active + 1}`}
                        width={960}
                        height={378}
                        loading={index < VISIBLE_PROJECTS ? "eager" : "lazy"}
                        decoding="async"
                    />
                </div>
                <div className="project-body">
                    <div className="project-head">
                        <h3>{project.title}</h3>
                        <div className="project-dots" role="tablist" aria-label={`${project.title} previews`}>
                            {project.images.map((src, imageIndex) => (
                                <button
                                    key={src + imageIndex}
                                    type="button"
                                    className={active === imageIndex ? "is-active" : undefined}
                                    aria-label={`Show preview ${imageIndex + 1}`}
                                    onClick={() => setActive(imageIndex)}
                                />
                            ))}
                        </div>
                    </div>
                    <p>{project.description}</p>
                    <ul className="project-stack">
                        {project.stack.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>
                <div className="project-actions">
                    <a href={project.code} target="_blank" rel="noopener noreferrer">
                        Code
                        <GithubMark />
                    </a>
                    {project.demo ? (
                        <a className="project-demo" href={project.demo} target="_blank" rel="noopener noreferrer">
                            Live Demo
                            <DemoMark />
                        </a>
                    ) : (
                        <span className="project-demo">
                            Live Demo
                            <DemoMark />
                        </span>
                    )}
                </div>
            </article>
        </li>
    );
}

export default function Projects() {
    const [open, setOpen] = useState(false);
    const visible = PROJECTS.slice(0, VISIBLE_PROJECTS);
    const extra = PROJECTS.slice(VISIBLE_PROJECTS);

    return (
        <section id="projects" className="section">
            <div className="section-title">
                <ProjectsIcon />
                <h2>Projects</h2>
            </div>
            <ul className="project-grid">
                {visible.map((project, index) => (
                    <ProjectCard key={project.title} project={project} index={index} />
                ))}
                {open &&
                    extra.map((project, index) => (
                        <ProjectCard key={project.title} project={project} index={index} />
                    ))}
            </ul>
            <button
                className="see-more"
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
            >
                {open ? "See less" : "See more"}
            </button>
        </section>
    );
}
