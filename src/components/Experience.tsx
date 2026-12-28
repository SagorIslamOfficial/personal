import { useState } from "react";
import { JOBS, VISIBLE_BULLETS, VISIBLE_JOBS, type Job } from "../data/portfolio";
import { ExperienceIcon } from "./icons";

function JobCard({ job }: { job: Job }) {
    const [expanded, setExpanded] = useState(false);
    const chips = expanded ? [...job.stack, ...job.extraStack] : job.stack;
    const bullets = expanded ? job.bullets : job.bullets.slice(0, VISIBLE_BULLETS);
    const hasMore = job.bullets.length > VISIBLE_BULLETS || job.extraStack.length > 0;

    return (
        <li>
            <div>
                <p className="period">{job.period}</p>
                <h3>
                    {job.company ? (
                        <>
                            <span>{job.role}</span>
                            <a className="company-link" href={job.companyUrl} target="_blank" rel="noopener noreferrer">
                                <img src={job.logo} alt="" width={24} height={24} loading="lazy" decoding="async" />
                                <span>{job.company}</span>
                            </a>
                        </>
                    ) : (
                        job.role
                    )}
                </h3>
            </div>
            <ul className="bullets">
                {bullets.map((bullet) => (
                    <li key={bullet.text} tabIndex={0} data-tip={bullet.tip}>
                        {bullet.text}
                    </li>
                ))}
            </ul>
            <ul className="chips">
                {chips.map((item) => (
                    <li key={item.name}>
                        <a href={item.href} target="_blank" rel="noopener noreferrer">
                            <img src={item.icon} alt="" width={12} height={12} loading="lazy" decoding="async" /> {item.name}
                        </a>
                    </li>
                ))}
                {hasMore && (
                    <li className="chip-toggle-item">
                        <button
                            className="see-more"
                            type="button"
                            aria-expanded={expanded}
                            onClick={() => setExpanded((open) => !open)}
                        >
                            {expanded ? "See less" : "See more"}
                        </button>
                    </li>
                )}
            </ul>
        </li>
    );
}

export default function Experience() {
    const [open, setOpen] = useState(false);
    const visible = JOBS.slice(0, VISIBLE_JOBS);
    const extra = JOBS.slice(VISIBLE_JOBS);

    return (
        <section id="experience" className="section">
            <div className="section-title">
                <ExperienceIcon />
                <h2>Experience</h2>
            </div>
            <div className="experience-list">
                <ul className="jobs">
                    {visible.map((job) => (
                        <JobCard key={job.period} job={job} />
                    ))}
                </ul>
                {open ? (
                    <ul className="jobs">
                        {extra.map((job) => (
                            <JobCard key={job.period} job={job} />
                        ))}
                    </ul>
                ) : null}
                <button
                    className="see-more"
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpen((current) => !current)}
                >
                    {open ? "See less" : "See more"}
                </button>
            </div>
        </section>
    );
}
