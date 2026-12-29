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

function isValidContributions(data: unknown): data is ContributionData {
    return Boolean(data && typeof data === "object" && Array.isArray((data as ContributionData).contributions));
}

export async function loadContributions(): Promise<ContributionData> {
    if (cached) return cached;
    const fallback = await fetch("/assets/contributions.json");
    if (!fallback.ok) throw new Error("Failed to load contributions");
    const parsed = (await fallback.json()) as unknown;
    if (!isValidContributions(parsed)) throw new Error("Invalid contributions data");
    cached = parsed;
    void fetch("https://github-contributions-api.jogruber.de/v4/SagorIslamOfficial?y=last")
        .then((response) => (response.ok ? response.json() : null))
        .then((data: unknown) => {
            if (isValidContributions(data)) cached = data;
        })
        .catch(() => {});
    return cached;
}

export function contributionWeeks(data: ContributionData) {
    const days = data.contributions || [];
    const start = new Date(`${days[0]?.date || "2025-12-21"}T00:00:00Z`);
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
