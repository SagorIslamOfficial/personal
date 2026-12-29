export const SITE = {
    name: "Muhammad Alamin Islam",
    email: "me@sagorislam.dev",
    photo: "/assets/images/avatar.jpg",
    resume: "https://drive.google.com/file/d/1nk0RAyqHqZMAqXlD8yzc_Hl_59s4iBxm/view?usp=sharing",
    github: "https://github.com/SagorIslamOfficial",
    githubUser: "SagorIslamOfficial",
} as const;

export type SocialKind = "github" | "linkedin" | "facebook" | "x";

export const SOCIALS: { kind: SocialKind; href: string; label: string }[] = [
    { kind: "github", href: SITE.github, label: "GitHub" },
    { kind: "linkedin", href: "https://www.linkedin.com/in/sagorislamofficial", label: "LinkedIn" },
    { kind: "facebook", href: "https://www.facebook.com/SagorIslamOfficial", label: "Facebook" },
    { kind: "x", href: "https://x.com/DevSagorIslam", label: "X" },
];

export type StackItem = {
    name: string;
    href: string;
    icon: string;
};

export const STACK: StackItem[] = [
    { name: "Laravel", href: "https://laravel.com/", icon: "/assets/icons/laravel.svg" },
    { name: "PHP", href: "https://www.php.net/", icon: "/assets/icons/php.svg" },
    { name: "WordPress", href: "https://wordpress.org/", icon: "/assets/icons/wordpress.svg" },
    { name: "React", href: "https://react.dev/", icon: "/assets/icons/react.svg" },
    { name: "TypeScript", href: "https://www.typescriptlang.org/", icon: "/assets/icons/typescript.svg" },
    { name: "JavaScript", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", icon: "/assets/icons/javascript.svg" },
    { name: "MySQL", href: "https://www.mysql.com/", icon: "/assets/icons/mysql.svg" },
    { name: "Tailwind", href: "https://tailwindcss.com/", icon: "/assets/icons/tailwindcss.svg" },
    { name: "Inertia", href: "https://inertiajs.com/", icon: "/assets/icons/inertia.svg" },
    { name: "Vite", href: "https://vite.dev/", icon: "/assets/icons/vite.svg" },
    { name: "Git", href: "https://git-scm.com/", icon: "/assets/icons/git.svg" },
    { name: "Figma", href: "https://www.figma.com/", icon: "/assets/icons/figma.svg" },
];

const stackByName = Object.fromEntries(STACK.map((item) => [item.name, item]));

function chips(...names: string[]): StackItem[] {
    return names.map((name) => {
        const item = stackByName[name];
        if (!item) throw new Error(`Unknown stack item: ${name}`);
        return item;
    });
}

export type Job = {
    period: string;
    role: string;
    company?: string;
    companyUrl?: string;
    logo?: string;
    bullets: { text: string; tip: string }[];
    stack: StackItem[];
    extraStack: StackItem[];
};

export const JOBS: Job[] = [
    {
        period: "Jan 2026 - Present, Dhaka",
        role: "Full Stack Developer at",
        company: "bPlugins",
        companyUrl: "https://bplugins.com/",
        logo: "/assets/companies/bplugins.png",
        bullets: [
            {
                text: "Build and maintain WordPress plugins and related product features.",
                tip: "Plugin work for products used across WordPress.org.",
            },
            {
                text: "Work across PHP, Laravel, React, and WordPress in a product team.",
                tip: "Day-to-day work spans backend, frontend, and WordPress plugin delivery.",
            },
        ],
        stack: chips("PHP", "Laravel", "WordPress", "React"),
        extraStack: chips("TypeScript", "JavaScript", "MySQL", "Git"),
    },
    {
        period: "Nov 2024 - Nov 2025, Dhaka",
        role: "Junior Web Developer at",
        company: "ThemeXpert",
        companyUrl: "https://www.themexpert.com/",
        logo: "/assets/companies/themexpert.png",
        bullets: [
            {
                text: "Developed and maintained WordPress plugins and product features.",
                tip: "Plugin and product work for shipped WordPress features.",
            },
            {
                text: "Worked with PHP, WordPress, and React on shipped products.",
                tip: "Frontend and WordPress work shipped with the product team.",
            },
        ],
        stack: chips("PHP", "WordPress", "React", "Git"),
        extraStack: chips("JavaScript", "MySQL", "Tailwind"),
    },
    {
        period: "Jan 2024 - Apr 2024, Dhaka",
        role: "Web Developer at",
        company: "Adency Limited",
        companyUrl: "https://adency.co/",
        logo: "/assets/companies/adency.png",
        bullets: [
            {
                text: "Built web features for client and product work.",
                tip: "Client and product web features built during the role.",
            },
        ],
        stack: chips("PHP", "Laravel", "MySQL", "JavaScript"),
        extraStack: chips("Git"),
    },
    {
        period: "Sep 2022 - Jun 2023, Dhaka",
        role: "Full Stack Web Developer at a Laravel startup",
        bullets: [
            {
                text: "Built Laravel applications and REST APIs.",
                tip: "Application and API work on Laravel projects.",
            },
        ],
        stack: chips("Laravel", "PHP", "MySQL", "JavaScript"),
        extraStack: chips("Git"),
    },
];

export type Project = {
    title: string;
    description: string;
    stack: string[];
    images: string[];
    imageLabels: string[];
    code?: string;
    demo?: string;
};

const preview = (slug: string) =>
    [1, 2, 3, 4].map((index) => `/assets/images/projects/${slug}-${index}.jpg`);

export const PROJECTS: Project[] = [
    {
        title: "Expense Note",
        description: "Family expense tracking with budgets, receipts, roles, and spending analytics.",
        stack: ["React", "TypeScript", "Tailwind", "Supabase"],
        images: preview("expense"),
        imageLabels: ["Savings", "Growth", "Chart", "Analytics"],
        code: "https://github.com/SagorIslamOfficial/expenses-management",
    },
    {
        title: "CRM",
        description: "Order management for customers, products, shops, and payments.",
        stack: ["Laravel", "Inertia", "React", "MySQL"],
        images: preview("crm"),
        imageLabels: ["Warehouse", "Storage", "Dashboard", "Office"],
        code: "https://github.com/SagorIslamOfficial/crm",
    },
    {
        title: "GitHub Line Scope",
        description: "Repository line counts, language breakdown, history, and comparison.",
        stack: ["JavaScript", "Chrome", "GitHub API"],
        images: preview("scope"),
        imageLabels: ["Code", "Markup", "Python", "Matrix"],
        code: "https://github.com/SagorIslamOfficial/github-line-scope-chrome-extension",
    },
    {
        title: "SnapShot X",
        description: "Capture, annotate, and export screenshots from the browser.",
        stack: ["TypeScript", "Canvas", "Chrome"],
        images: preview("snapshot"),
        imageLabels: ["Camera", "Editor", "Workspace", "Desk"],
        code: "https://github.com/SagorIslamOfficial/snap-shot-x",
    },
    {
        title: "Tab Suspender",
        description: "Chrome extension that suspends inactive tabs to save memory and battery.",
        stack: ["JavaScript", "Chrome"],
        images: preview("suspender"),
        imageLabels: ["Desk", "Laptop", "Workspace", "Servers"],
        code: "https://github.com/SagorIslamOfficial/tab-suspender",
    },
    {
        title: "Task Manager",
        description: "Vue task app with login, priorities, due dates, and a Laravel API.",
        stack: ["Vue", "TypeScript", "Laravel", "Tailwind"],
        images: preview("tasks"),
        imageLabels: ["Calendar", "Resume", "Laptop", "Code"],
        code: "https://github.com/SagorIslamOfficial/task-frontend-spa",
    },
    {
        title: "Prayer Times",
        description: "Prayer times page that detects location, date, and the next reminder.",
        stack: ["JavaScript", "HTML", "CSS"],
        images: preview("prayer"),
        imageLabels: ["Mosque", "Quran", "Hourglass", "Calendar"],
        code: "https://github.com/SagorIslamOfficial/prayer-times",
        demo: "https://sagorislamofficial.github.io/prayer-times/",
    },
    {
        title: "Portfolio",
        description: "Personal portfolio website with projects, experience, and contact.",
        stack: ["React", "TypeScript", "Vite", "CSS"],
        images: preview("portfolio"),
        imageLabels: ["Homepage", "Workspace", "Editor", "Code"],
        code: "https://github.com/SagorIslamOfficial/personal",
        demo: "https://sagorislam.dev",
    },
];

export type Contribution = {
    repo: string;
    prNumber: number;
    url: string;
    title: string;
    description: string;
    status: "Merged" | "Open";
    date: string;
    stack: StackItem[];
};

export const CONTRIBUTIONS: Contribution[] = [
    {
        repo: "laravel/pail",
        prNumber: 67,
        url: "https://github.com/laravel/pail/pull/67",
        title: "Prevent Pail from crashing on malformed JSON log lines",
        description: "Handled malformed JSON during concurrent log writes to avoid uncaught JsonException crashes.",
        status: "Merged",
        date: "Apr 2026",
        stack: chips("Laravel", "PHP"),
    },
    {
        repo: "laravel/docs",
        prNumber: 11134,
        url: "https://github.com/laravel/docs/pull/11134",
        title: "Add Laravel 13.x to Boost support tables",
        description: "Updated the AI Guidelines and Documentation API tables to include Laravel 13.x.",
        status: "Merged",
        date: "Mar 2026",
        stack: chips("Laravel"),
    },
    {
        repo: "JetBrains/swot",
        prNumber: 26587,
        url: "https://github.com/JetBrains/swot/pull/26587",
        title: "Add Stamford University Bangladesh",
        description: "Added @stamforduniversity.edu.bd academic email domain verification.",
        status: "Merged",
        date: "Jan 2025",
        stack: [],
    },
];

export const VISIBLE_PROJECTS = 4;
export const VISIBLE_JOBS = 2;
export const VISIBLE_CONTRIBUTIONS = 4;
