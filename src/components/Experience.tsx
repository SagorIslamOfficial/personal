import { Fragment, useState } from "react";
import { JOBS, VISIBLE_JOBS, type Job, type TextPart } from "../data/portfolio";
import { useExpandableList } from "../lib/useExpandableList";
import { ExternalLink } from "./ExternalLink";
import { ExperienceIcon } from "./icons";
import { Section } from "./Section";
import { SeeMoreButton } from "./SeeMoreButton";
import { TechChips } from "./TechChips";

function BulletParts({ parts }: { parts: TextPart[] }) {
    return (
        <>
            {parts.map((part, index) =>
                typeof part === "string" ? (
                    <Fragment key={index}>{part}</Fragment>
                ) : (
                    <ExternalLink key={`${part.href}-${index}`} className="bullet-link" href={part.href}>
                        {part.text}
                    </ExternalLink>
                ),
            )}
        </>
    );
}

function partsKey(parts: TextPart[]): string {
    return parts.map((part) => (typeof part === "string" ? part : part.text)).join("");
}

function BulletContent({ label, parts }: { label?: string; parts: TextPart[] }) {
    return (
        <>
            {label ? <strong className="bullet-label">{label}</strong> : null}
            {label ? " " : null}
            <span>
                <BulletParts parts={parts} />
            </span>
        </>
    );
}

function JobCard({ job }: { job: Job }) {
    const [expanded, setExpanded] = useState(false);
    const chips = expanded ? [...job.stack, ...job.extraStack] : job.stack;
    const hasMore = job.extraStack.length > 0;

    return (
        <li>
            <div>
                <p className="period">{job.period}</p>
                <h3>
                    {job.company ? (
                        <>
                            <span>{job.role}</span>
                            <ExternalLink className="company-link" href={job.companyUrl}>
                                <img src={job.logo} alt="" width={24} height={24} loading="lazy" decoding="async" />
                                <span>{job.company}</span>
                            </ExternalLink>
                        </>
                    ) : (
                        job.role
                    )}
                </h3>
            </div>
            <ul className="bullets">
                {job.bullets.map((bullet) => (
                    <li
                        key={`${bullet.label || ""}-${partsKey(bullet.parts)}`}
                        tabIndex={bullet.tip ? 0 : undefined}
                        data-tip={bullet.tip}
                    >
                        <BulletContent label={bullet.label} parts={bullet.parts} />
                        {bullet.subBullets && bullet.subBullets.length > 0 ? (
                            <ul className="sub-bullets">
                                {bullet.subBullets.map((sub) => (
                                    <li key={`${sub.label || ""}-${partsKey(sub.parts)}`}>
                                        <BulletContent label={sub.label} parts={sub.parts} />
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </li>
                ))}
            </ul>
            <TechChips items={chips}>
                {hasMore ? (
                    <li className="chip-toggle-item">
                        <SeeMoreButton expanded={expanded} onClick={() => setExpanded((open) => !open)} />
                    </li>
                ) : null}
            </TechChips>
        </li>
    );
}

export default function Experience() {
    const { extra, canCollapse, toggle } = useExpandableList(JOBS, VISIBLE_JOBS, {
        scrollOnCollapse: false,
    });

    return (
        <Section id="experience" title="Experience" icon={<ExperienceIcon />}>
            <div className="experience-list">
                <ul className="jobs">
                    {JOBS.slice(0, VISIBLE_JOBS).map((job) => (
                        <JobCard key={job.period} job={job} />
                    ))}
                </ul>
                {canCollapse ? (
                    <ul className="jobs">
                        {extra.map((job) => (
                            <JobCard key={job.period} job={job} />
                        ))}
                    </ul>
                ) : null}
                <SeeMoreButton expanded={canCollapse} onClick={toggle} />
            </div>
        </Section>
    );
}
