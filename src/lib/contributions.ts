import { SITE } from "../data/portfolio";

export type ContributionDay = {
    date: string;
    count: number;
    level: number;
};

export type ContributionData = {
    total?: { lastYear?: number };
    contributions?: ContributionDay[];
};

let cached: ContributionData | null = null;
let refreshed = false;

function isValidContributions(data: unknown): data is ContributionData {
    return Boolean(data && typeof data === "object" && Array.isArray((data as ContributionData).contributions));
}

export async function loadContributions(onUpdate?: (data: ContributionData) => void): Promise<ContributionData> {
    if (!cached) {
        const fallback = await fetch("/assets/contributions.json");
        if (!fallback.ok) throw new Error("Failed to load contributions");
        const parsed = (await fallback.json()) as unknown;
        if (!isValidContributions(parsed)) throw new Error("Invalid contributions data");
        cached = parsed;
    }
    if (!refreshed) {
        refreshed = true;
        void fetch(`https://github-contributions-api.jogruber.de/v4/${SITE.githubUser}?y=last`)
            .then((response) => (response.ok ? response.json() : null))
            .then((data: unknown) => {
                if (isValidContributions(data)) {
                    cached = data;
                    onUpdate?.(data);
                }
            })
            .catch(() => {
                refreshed = false;
            });
    }
    return cached;
}

export function contributionWeeks(data: ContributionData) {
    const days = data.contributions || [];
    if (days.length === 0) return [];
    const start = new Date(`${days[0].date}T00:00:00Z`);
    const weeks: (ContributionDay | null)[][] = [];
    let week: (ContributionDay | null)[] = Array.from({ length: start.getUTCDay() }, () => null);
    days.forEach((day) => {
        week.push(day);
        if (week.length === 7) {
            weeks.push(week);
            week = [];
        }
    });
    if (week.length) weeks.push([...week, ...Array.from({ length: 7 - week.length }, () => null)]);
    return weeks;
}
