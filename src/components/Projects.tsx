import { lazy, Suspense, useEffect, useState } from "react";
import { PROJECTS, VISIBLE_PROJECTS, type Project } from "../data/portfolio";
import { prefersReducedMotion } from "../lib/motion";
import { useExpandableList } from "../lib/useExpandableList";
import { ExternalLink } from "./ExternalLink";
import { GalleryNotch } from "./GalleryNotch";
import { CloseIcon, DemoMark, GithubMark, ProjectsIcon } from "./icons";
import { Section } from "./Section";
import { SeeMoreButton } from "./SeeMoreButton";
import { wrapIndex } from "../lib/wrapIndex";

const ProjectModal = lazy(() =>
    import("./ProjectModal").then((mod) => ({ default: mod.ProjectModal })),
);

function ProjectCard({
    project,
    onOpen,
}: {
    project: Project;
    onOpen: () => void;
}) {
    const [active, setActive] = useState(0);
    const total = project.images.length;
    const src = project.images[active] || project.images[0];
    const label = project.imageLabels[active] || `Preview ${active + 1}`;

    const step = (delta: number) => setActive((current) => wrapIndex(current + delta, total));

    return (
        <li className="project-item">
            <article className="project-card">
                <div className="project-media">
                    <button
                        type="button"
                        className="project-image-btn"
                        aria-label={`Open ${project.title} case study`}
                        onClick={onOpen}
                    >
                        <img
                            className="project-image"
                            src={src}
                            alt={`${project.title}: ${label}`}
                            width={800}
                            height={450}
                            loading="lazy"
                            decoding="async"
                        />
                    </button>
                    <GalleryNotch index={active} total={total} label={label} onStep={step} />
                </div>
                <div className="project-body">
                    <h3>
                        <button type="button" className="project-title-btn" onClick={onOpen}>
                            {project.title}
                        </button>
                    </h3>
                    <p>{project.description}</p>
                    <ul className="project-stack">
                        {project.stack.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                    <div className="project-foot">
                        <button
                            type="button"
                            className="see-more project-details-btn"
                            onClick={onOpen}
                        >
                            Details
                        </button>
                        {project.code?.trim() || project.demo?.trim() ? (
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
                        ) : null}
                    </div>
                </div>
            </article>
        </li>
    );
}

export default function Projects() {
    const { sectionRef, visible, hasMore, canCollapse, toggle } = useExpandableList(PROJECTS, VISIBLE_PROJECTS);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [filterStack, setFilterStack] = useState<string | null>(null);
    const selectedProject = selectedIndex !== null ? PROJECTS[selectedIndex] : null;

    useEffect(() => {
        const onOpenProject = (event: Event) => {
            const index = (event as CustomEvent<number>).detail;
            if (typeof index === "number" && index >= 0 && index < PROJECTS.length) {
                setSelectedIndex(index);
            }
        };
        const onFilterProjects = (event: Event) => {
            const stack = (event as CustomEvent<string | null>).detail;
            setFilterStack(stack || null);
            if (stack) {
                const section = sectionRef.current;
                if (section) {
                    const behavior = prefersReducedMotion() ? "auto" : "smooth";
                    window.scrollTo({ top: Math.max(section.offsetTop - 150, 0), behavior });
                }
            }
        };
        window.addEventListener("portfolio:open-project", onOpenProject);
        window.addEventListener("portfolio:filter-projects", onFilterProjects);
        return () => {
            window.removeEventListener("portfolio:open-project", onOpenProject);
            window.removeEventListener("portfolio:filter-projects", onFilterProjects);
        };
    }, [sectionRef]);

    const displayed = filterStack
        ? PROJECTS.filter((project) =>
              project.stack.some((label) => label.toLowerCase() === filterStack.toLowerCase()),
          )
        : visible;

    const stepProject = (delta: number) => {
        setSelectedIndex((current) => (current === null ? null : wrapIndex(current + delta, PROJECTS.length)));
    };

    return (
        <Section
            id="projects"
            title="Projects"
            icon={<ProjectsIcon />}
            ref={sectionRef}
            actions={
                filterStack ? (
                    <button
                        type="button"
                        className="project-filter-pill"
                        aria-label={`Clear ${filterStack} project filter`}
                        onClick={() => setFilterStack(null)}
                    >
                        <span>
                            {filterStack} ({displayed.length})
                        </span>
                        <CloseIcon />
                    </button>
                ) : undefined
            }
        >
            <ul className="project-grid">
                {displayed.map((project) => {
                    const projectIndex = PROJECTS.indexOf(project);
                    return (
                        <ProjectCard
                            key={project.title}
                            project={project}
                            onOpen={() => setSelectedIndex(projectIndex)}
                        />
                    );
                })}
            </ul>
            {!filterStack && PROJECTS.length > VISIBLE_PROJECTS ? (
                <SeeMoreButton
                    expanded={canCollapse}
                    label={hasMore ? "See more" : "See less"}
                    onClick={toggle}
                />
            ) : null}
            {selectedProject && selectedIndex !== null ? (
                <Suspense fallback={null}>
                    <ProjectModal
                        project={selectedProject}
                        projectIndex={selectedIndex}
                        totalProjects={PROJECTS.length}
                        onClose={() => setSelectedIndex(null)}
                        onStepProject={stepProject}
                    />
                </Suspense>
            ) : null}
        </Section>
    );
}
