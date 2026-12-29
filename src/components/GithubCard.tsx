import { memo, useMemo, useState } from "react";
import { SITE } from "../data/portfolio";
import { contributionWeeks, type ContributionData, type ContributionDay } from "../lib/contributions";

export const GithubCard = memo(function GithubCard({ data }: { data: ContributionData }) {
    const weeks = useMemo(() => contributionWeeks(data), [data]);
    const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);

    return (
        <div className="github-card">
            <div className="github-head">
                <img src={SITE.photo} alt="" />
                <div>
                    <div>{SITE.githubUser}</div>
                    <p>{`${(data.total?.lastYear || 0).toLocaleString()} contributions in the last year`}</p>
                </div>
            </div>
            <div className="graph-wrap">
                <div
                    className="graph"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                    onPointerLeave={() => setTip(null)}
                    onPointerOver={(event) => {
                        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-date]");
                        const graph = event.currentTarget;
                        if (!cell) {
                            setTip(null);
                            return;
                        }
                        const count = Number(cell.dataset.count);
                        const date = new Date(`${cell.dataset.date}T00:00:00Z`);
                        const label = date.toLocaleDateString("en", { day: "numeric", month: "long", timeZone: "UTC" });
                        const tipWidth = 180;
                        const minLeft = Math.min(tipWidth / 2, graph.clientWidth / 2);
                        const maxLeft = Math.max(minLeft, graph.clientWidth - tipWidth / 2);
                        const left = Math.min(Math.max(cell.offsetLeft + cell.offsetWidth / 2, minLeft), maxLeft);
                        setTip({
                            text: `${count} contribution${count === 1 ? "" : "s"} · ${label}`,
                            left,
                            top: cell.offsetTop,
                        });
                    }}
                >
                    {weeks.flat().map((day: ContributionDay | null, index) =>
                        day ? (
                            <i key={day.date} data-level={day.level} data-date={day.date} data-count={day.count} />
                        ) : (
                            <i key={`empty-${index}`} />
                        ),
                    )}
                </div>
                {tip ? (
                    <div className="graph-tip" style={{ left: tip.left, top: tip.top }}>
                        {tip.text}
                    </div>
                ) : null}
            </div>
        </div>
    );
});
