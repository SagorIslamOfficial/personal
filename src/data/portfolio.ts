export const SITE = {
    name: "Muhammad Alamin Islam",
    email: "me@sagorislam.dev",
    photo: "/assets/images/avatar.jpg",
    resume: "https://drive.google.com/file/d/1nk0RAyqHqZMAqXlD8yzc_Hl_59s4iBxm/view?usp=sharing",
    github: "https://github.com/SagorIslamOfficial",
    githubUser: "SagorIslamOfficial",
    erpDemo: "https://platinumys-erp.sagorislam.dev/",
} as const;

export type SocialKind = "github" | "linkedin" | "facebook" | "x";

export const SOCIALS = [
    { kind: "github", href: SITE.github, label: "GitHub" },
    { kind: "linkedin", href: "https://www.linkedin.com/in/sagorislamofficial", label: "LinkedIn" },
    { kind: "facebook", href: "https://www.facebook.com/SagorIslamOfficial", label: "Facebook" },
    { kind: "x", href: "https://x.com/DevSagorIslam", label: "X" },
] as const satisfies readonly { kind: SocialKind; href: string; label: string }[];

export const SOCIAL_URL_BY_KIND = Object.fromEntries(
    SOCIALS.map((social) => [social.kind, social.href]),
) as Record<SocialKind, string>;

export type StackItem = {
    name: string;
    href: string;
    icon: string;
};

export const STACK = [
    { name: "Laravel", href: "https://laravel.com/", icon: "/assets/icons/laravel.svg" },
    { name: "PHP", href: "https://www.php.net/", icon: "/assets/icons/php.svg" },
    { name: "WordPress", href: "https://wordpress.org/", icon: "/assets/icons/wordpress.svg" },
    { name: "React", href: "https://react.dev/", icon: "/assets/icons/react.svg" },
    { name: "TypeScript", href: "https://www.typescriptlang.org/", icon: "/assets/icons/typescript.svg" },
    { name: "JavaScript", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", icon: "/assets/icons/javascript.svg" },
    { name: "MySQL", href: "https://www.mysql.com/", icon: "/assets/icons/mysql.svg" },
    { name: "Joomla", href: "https://www.joomla.org/", icon: "/assets/icons/joomla.svg" },
    { name: "Inertia", href: "https://inertiajs.com/", icon: "/assets/icons/inertia.svg" },
    { name: "Vite", href: "https://vite.dev/", icon: "/assets/icons/vite.svg" },
    { name: "Tailwind", href: "https://tailwindcss.com/", icon: "/assets/icons/tailwindcss.svg" },
    { name: "CSS", href: "https://developer.mozilla.org/en-US/docs/Web/CSS", icon: "/assets/icons/css.svg" },
    { name: "SQLite", href: "https://www.sqlite.org/", icon: "/assets/icons/sqlite.svg" },
    { name: "Shopify", href: "https://www.shopify.com/", icon: "/assets/icons/shopify.svg" },
    { name: "Claude", href: "https://claude.ai/", icon: "/assets/icons/claude.svg" },
    { name: "Cloudflare", href: "https://www.cloudflare.com/", icon: "/assets/icons/cloudflare.svg" },
    { name: "DigitalOcean", href: "https://www.digitalocean.com/", icon: "/assets/icons/digitalocean.svg" },
    { name: "Bootstrap", href: "https://getbootstrap.com/", icon: "/assets/icons/bootstrap.svg" },
    { name: "REST API", href: "https://developer.mozilla.org/en-US/docs/Glossary/REST", icon: "/assets/icons/rest-api.svg" },
    { name: "VPS", href: "https://en.wikipedia.org/wiki/Virtual_private_server", icon: "/assets/icons/vps.svg" },
    { name: "CI/CD", href: "https://docs.github.com/en/actions", icon: "/assets/icons/cicd.svg" },
    { name: "DevOps", href: "https://aws.amazon.com/devops/what-is-devops/", icon: "/assets/icons/devops.svg" },
    { name: "Git", href: "https://git-scm.com/", icon: "/assets/icons/git.svg" },
    { name: "Figma", href: "https://www.figma.com/", icon: "/assets/icons/figma.svg" },
] as const satisfies readonly StackItem[];

export type StackName = (typeof STACK)[number]["name"];

export const STACK_ITEM_BY_NAME = Object.fromEntries(
    STACK.map((item) => [item.name, item]),
) as Record<StackName, StackItem>;

function chips(...names: StackName[]): StackItem[] {
    return names.map((name) => STACK_ITEM_BY_NAME[name]);
}

export type TextPart = string | { text: string; href: string };

export type JobBullet = {
    label?: string;
    parts: TextPart[];
    tip?: string;
    subBullets?: { label?: string; parts: TextPart[] }[];
};

export type Job = {
    period: string;
    role: string;
    company?: string;
    companyUrl?: string;
    logo?: string;
    bullets: JobBullet[];
    stack: StackItem[];
    extraStack: StackItem[];
};

export const JOBS: Job[] = [
    {
        period: "Jan 2026 - Jun 2026 · Uttara, Dhaka",
        role: "Full-Stack Laravel Developer at",
        company: "bPlugins",
        companyUrl: "https://bplugins.com/",
        logo: "/assets/companies/bplugins.png",
        bullets: [
            {
                label: "Product:",
                parts: [
                    "Replaced manual menswear-shop workflows with a role-based custom ",
                    { text: "ERP (demo)", href: SITE.erpDemo },
                    " for ",
                    { text: "platinumys.com", href: "https://platinumys.com/" },
                    "—owned solo from stakeholder feedback and UI design through Laravel, React, Inertia, and MySQL.",
                ],
                tip: "Solo end-to-end delivery spanning discovery, UI, backend, database, and deployment.",
                subBullets: [
                    {
                        label: "Modules:",
                        parts: [
                            "Sales, orders, catalog, stock movement, customer profiles, production, quality control, tailor management, finance, reporting, administration, and more.",
                        ],
                    },
                    {
                        label: "Access & Quality:",
                        parts: [
                            "User roles & permissions, automated tests, configurable per-shop module toggles, production-to-QC handoff, courier integration settings, and more.",
                        ],
                    },
                ],
            },
            {
                label: "DevOps & Delivery:",
                parts: [
                    "Set up and managed VPS, Nginx, SSL, automated backups, and GitHub Actions CI/CD—iterating directly with stakeholders through the live demo handoff.",
                ],
                tip: "Owned infrastructure and automated release pipeline end-to-end.",
            },
        ],
        stack: chips("Laravel", "React", "Inertia", "MySQL"),
        extraStack: chips("PHP", "TypeScript", "JavaScript", "DevOps", "CI/CD", "VPS", "Git"),
    },
    {
        period: "Nov 2024 - Nov 2025 · Shyamoli, Dhaka",
        role: "Web Developer (WP Plugin & Joomla) at",
        company: "ThemeXpert",
        companyUrl: "https://www.themexpert.com/",
        logo: "/assets/companies/themexpert.png",
        bullets: [
            {
                label: "WordPress:",
                parts: [
                    "Fixed payment, WooCommerce/EDD, and plugin bugs while shipping new features, AI-assisted SEO workflows, and Gutenberg blocks.",
                ],
                subBullets: [
                    {
                        label: "Existing:",
                        parts: [
                            { text: "WP Smart Pay (WOO & EDD)", href: "https://wpsmartpay.com/" },
                            ", ",
                            {
                                text: "Edumodo Theme",
                                href: "https://themeforest.net/item/edumodo-allinone-lms-education-theme-for-wordpress/20973202",
                            },
                            ", ",
                            {
                                text: "WidgetKit (Free/Pro)",
                                href: "https://wordpress.org/plugins/widgetkit-for-elementor/",
                            },
                            ".",
                        ],
                    },
                    {
                        label: "New:",
                        parts: [
                            "ConversWP (",
                            { text: "PixelYourSite", href: "https://www.pixelyoursite.com/" },
                            "), ",
                            { text: "Trust Badges", href: "https://wordpress.org/plugins/trust-badges/" },
                            ", Image SEO AI (auto-generated alt text, titles, and descriptions via WordPress media hooks & AI API to replace manual SEO entry), and Gutenberg Blocks.",
                        ],
                    },
                ],
            },
            {
                label: "Joomla:",
                parts: [
                    "Built custom templates, layouts, and elements—including Morph Pro template work and ",
                    { text: "Quix Builder", href: "https://www.themexpert.com/quix-pagebuilder" },
                    " (Quix Pro) elements.",
                ],
            },
            {
                label: "AI Tools:",
                parts: [
                    "Built utility tools for ThemeXpert and AI tools for ",
                    { text: "ThriveDesk Tools", href: "https://www.thrivedesk.com/tools/" },
                    ".",
                ],
            },
            {
                label: "Customer Support:",
                parts: [
                    "Resolved product issues directly as a Technical Support Engineer, feeding customer feedback back into fixes and feature updates.",
                ],
            },
        ],
        stack: chips("PHP", "WordPress", "Joomla", "React"),
        extraStack: chips("JavaScript", "MySQL", "Tailwind", "Bootstrap", "CSS", "Figma", "Git"),
    },
    {
        period: "Jan 2024 - Apr 2024 · Middle Badda, Dhaka",
        role: "Web Developer (Laravel) at",
        company: "Adency Limited",
        companyUrl: "https://adency.co/",
        logo: "/assets/companies/adency.png",
        bullets: [
            {
                label: "Existing Software:",
                parts: [
                    "Fixed bugs and stability issues across employee, user, and document-management modules while providing IT support across departments.",
                ],
            },
            {
                label: "New HRM:",
                parts: [
                    "Kicked off a replacement Laravel HR management system and completed the user, role, and permission module.",
                ],
            },
        ],
        stack: chips("PHP", "Laravel", "MySQL", "JavaScript"),
        extraStack: chips("REST API", "CSS", "Bootstrap", "Git"),
    },
    {
        period: "Sep 2022 - Jun 2023 · Dhanmondi, Dhaka",
        role: "Full Stack Web Developer at a Startup Investment Company",
        bullets: [
            {
                label: "Product:",
                parts: [
                    "Gathered requirements directly from founders/clients, designed layouts in Figma, and delivered the full company site (0–100%) in Laravel with a custom dashboard and security hardening.",
                ],
            },
            {
                label: "WordPress & Ops:",
                parts: [
                    "Built and fixed WordPress/Elementor sites, handled internal technical operations, and managed server security, caching, speed fixes, and SSH/GitHub deployments.",
                ],
            },
        ],
        stack: chips("Laravel", "PHP", "MySQL", "JavaScript"),
        extraStack: chips("WordPress", "VPS", "CSS", "Figma", "Git"),
    },
];

export type ProjectCaseStudy = {
    summary: string;
    role: string;
    highlights: string[];
};

export type Project = {
    title: string;
    description: string;
    stack: string[];
    images: string[];
    imageLabels: string[];
    code?: string;
    demo?: string;
    caseStudy?: ProjectCaseStudy;
};

const preview = (slug: string) =>
    [1, 2, 3, 4].map((index) => `/assets/images/projects/${slug}-${index}.webp`);

export const PROJECTS: Project[] = [
    {
        title: "Expense Note",
        description: "Family expense tracking with budgets, receipts, roles, and spending analytics.",
        stack: ["React", "TypeScript", "Tailwind", "Supabase"],
        images: preview("expense"),
        imageLabels: ["Savings", "Growth", "Chart", "Analytics"],
        code: "https://github.com/SagorIslamOfficial/expenses-management",
        caseStudy: {
            summary:
                "A shared household finance app built so families can log expenses, set budgets, keep receipts, and review spending trends in one place.",
            role: "Full-stack developer",
            highlights: [
                "Tracks family expenses alongside budgets, receipts, and spending analytics.",
                "Supports role-based access so household members can collaborate cleanly.",
                "Built with React, TypeScript, Tailwind, and Supabase.",
            ],
        },
    },
    {
        title: "CRM",
        description: "Order management for customers, products, shops, and payments.",
        stack: ["Laravel", "Inertia", "React", "MySQL"],
        images: preview("crm"),
        imageLabels: ["Warehouse", "Storage", "Dashboard", "Office"],
        code: "https://github.com/SagorIslamOfficial/crm",
        caseStudy: {
            summary:
                "An order-management CRM connecting customers, products, shops, and payment records in a single full-stack workflow.",
            role: "Full-stack developer",
            highlights: [
                "Centralizes customer, product, shop, and order management workflows.",
                "Tracks payment records tied directly to orders and accounts.",
                "Bridges a Laravel backend with a React UI through Inertia and MySQL.",
            ],
        },
    },
    {
        title: "GitHub Line Scope",
        description: "Repository line counts, language breakdown, history, and comparison.",
        stack: ["JavaScript", "Chrome", "GitHub API"],
        images: preview("scope"),
        imageLabels: ["Code", "Markup", "Python", "Matrix"],
        code: "https://github.com/SagorIslamOfficial/github-line-scope-chrome-extension",
        caseStudy: {
            summary:
                "A Chrome extension that surfaces repository line counts, language breakdowns, and history directly alongside GitHub.",
            role: "Extension author",
            highlights: [
                "Displays repository line counts and per-language breakdowns via the GitHub API.",
                "Tracks history and supports comparing repository snapshots.",
                "Packaged as a lightweight JavaScript Chrome extension.",
            ],
        },
    },
    {
        title: "SnapShot X",
        description: "Capture, annotate, and export screenshots from the browser.",
        stack: ["TypeScript", "Canvas", "Chrome"],
        images: preview("snapshot"),
        imageLabels: ["Camera", "Editor", "Workspace", "Desk"],
        code: "https://github.com/SagorIslamOfficial/snap-shot-x",
        caseStudy: {
            summary:
                "A browser extension for capturing screen regions, marking them up on Canvas, and exporting clean images without leaving the tab.",
            role: "Extension author",
            highlights: [
                "Captures browser screenshots directly inside Chrome.",
                "Provides interactive annotation tools powered by HTML Canvas.",
                "Exports finished captures cleanly using TypeScript.",
            ],
        },
    },
    {
        title: "Tab Suspender",
        description: "Chrome extension that suspends inactive tabs to save memory and battery.",
        stack: ["JavaScript", "Chrome"],
        images: preview("suspender"),
        imageLabels: ["Desk", "Laptop", "Workspace", "Servers"],
        code: "https://github.com/SagorIslamOfficial/tab-suspender",
        caseStudy: {
            summary:
                "A lightweight utility extension that puts idle browser tabs to sleep to free up memory and extend laptop battery life.",
            role: "Extension author",
            highlights: [
                "Automatically suspends inactive tabs to reduce browser memory usage.",
                "Helps preserve battery life during long multi-tab work sessions.",
                "Built with plain JavaScript for minimal extension overhead.",
            ],
        },
    },
    {
        title: "Task Manager",
        description: "Vue task app with login, priorities, due dates, and a Laravel API.",
        stack: ["Vue", "TypeScript", "Laravel", "Tailwind"],
        images: preview("tasks"),
        imageLabels: ["Calendar", "Resume", "Laptop", "Code"],
        code: "https://github.com/SagorIslamOfficial/task-frontend-spa",
        caseStudy: {
            summary:
                "A single-page task application pairing authenticated Vue + TypeScript frontend views with a Laravel REST API.",
            role: "Full-stack developer",
            highlights: [
                "Includes user login, task priorities, and due-date tracking.",
                "Separates the Vue + TypeScript SPA frontend from the Laravel API.",
                "Styled with Tailwind for responsive task management.",
            ],
        },
    },
    {
        title: "Prayer Times",
        description: "Prayer times page that detects location, date, and the next reminder.",
        stack: ["JavaScript", "HTML", "CSS"],
        images: preview("prayer"),
        imageLabels: ["Mosque", "Quran", "Hourglass", "Calendar"],
        code: "https://github.com/SagorIslamOfficial/prayer-times",
        demo: "https://sagorislamofficial.github.io/prayer-times/",
        caseStudy: {
            summary:
                "A fast static web page that detects the visitor's location and date to display daily prayer times and highlight the next reminder.",
            role: "Creator",
            highlights: [
                "Automatically detects location, current date, and the upcoming prayer reminder.",
                "Ships as zero-build HTML, CSS, and vanilla JavaScript.",
                "Deployed directly on GitHub Pages for instant loading.",
            ],
        },
    },
    {
        title: "Portfolio",
        description: "Personal portfolio website with projects, experience, and contact.",
        stack: ["React", "TypeScript", "Vite", "CSS"],
        images: preview("portfolio"),
        imageLabels: ["Homepage", "Workspace", "Editor", "Code"],
        code: "https://github.com/SagorIslamOfficial/personal",
        demo: "https://sagorislam.dev",
        caseStudy: {
            summary:
                "This minimalist portfolio featuring an interactive stack graph, live social hover cards, self-hosted fonts, and Cloudflare Pages Functions.",
            role: "Designer & developer",
            highlights: [
                "Optimized with self-hosted Latin WOFF2 fonts, 800×450 WebP previews, and lazy loading (~208 ms FCP).",
                "Includes a keyboard-navigable menu (⌘K, 1–5, L/D/S), URL hash sync, and theme switching.",
                "Powered by Cloudflare Pages Functions for hardened contact delivery and live social profiles.",
            ],
        },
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

export type Note = {
    slug: string;
    date: string;
    readTime: string;
    title: string;
    summary: string;
    paragraphs: string[];
    takeaways: string[];
    link?: { label: string; href: string };
};

export const NOTES: Note[] = [
    {
        slug: "laravel-pail-malformed-json",
        date: "Apr 2026",
        readTime: "2 min read",
        title: "Preventing Laravel Pail crashes on malformed JSON",
        summary: "Handling partial or invalid JSON lines during concurrent writes without killing the log tailer.",
        paragraphs: [
            "Log tailers read output line by line while multiple requests or workers may be writing at the same time. When a line arrives incomplete or malformed, assuming valid JSON causes an uncaught JsonException that stops the entire stream.",
            "In my merged pull request to laravel/pail (#67), malformed JSON lines are handled safely so a single broken write never tears down the developer's live log session.",
        ],
        takeaways: [
            "Treat streamed external or concurrent input as untrusted even when written by your own app.",
            "Isolate per-line parsing failures so the rest of the stream keeps flowing.",
            "Keep fixes small and focused—easy for maintainers to review and merge.",
        ],
        link: { label: "View PR #67", href: "https://github.com/laravel/pail/pull/67" },
    },
    {
        slug: "laravel-inertia-react-erp",
        date: "Jun 2026",
        readTime: "3 min read",
        title: "Turning manual shop workflows into a custom ERP",
        summary: "Building the platinumys.com menswear ERP end-to-end with Laravel, React, Inertia, MySQL, and automated CI/CD.",
        paragraphs: [
            "At bPlugins, I built a custom ERP (demo) for platinumys.com—a tailored menswear shop—to replace manual tracking with one role-based system. I owned the full loop solo: gathering stakeholder feedback, designing the UI, writing backend and frontend code, and setting up the VPS, Nginx, SSL, backups, and GitHub Actions CI/CD.",
            "The system ties together sales, orders, catalog, stock movement, customer profiles, production, quality control, tailor management, finance, reporting, user roles & permissions, automated tests, configurable per-shop module toggles, production-to-QC handoffs, courier integration settings, and more. Pairing Laravel with React through Inertia kept auth, roles, and validation in one place instead of maintaining a separate REST API layer.",
        ],
        takeaways: [
            "Start with the operator's real handoffs—sales, production, QC, and delivery—before picking abstractions.",
            "Inertia removes boilerplate API glue when backend and frontend ship together as one team.",
            "Shipping with VPS hardening, automated backups, and CI/CD keeps stakeholder demos fast and reliable.",
        ],
        link: { label: "Open ERP Demo", href: SITE.erpDemo },
    },
    {
        slug: "portfolio-fcp-972-to-208",
        date: "Dec 2026",
        readTime: "2 min read",
        title: "Cutting initial paint from 972 ms to ~208 ms",
        summary: "Self-hosting fonts, converting 32 JPGs to lazy WebP, and removing slow initial animations.",
        paragraphs: [
            "This portfolio originally blocked first paint on an external Google Fonts request (406 ms), eagerly loaded large project JPGs (2.12 MB across 32 files), and ran entrance animations with up to 1.1s of total delay.",
            "Without switching frameworks or redesigning the UI, I self-hosted Latin WOFF2 fonts with preload hints, converted project previews to 800×450 WebP (786 KB, -64%) with lazy loading, deferred Stack arrow measurements until first hover, isolated contact form re-renders, and added immutable Cache-Control headers.",
        ],
        takeaways: [
            "Measure before optimizing—the biggest wins were fonts, images, and entrance delays, not the framework.",
            "Self-hosting fonts removes external DNS/TLS blocking on first load.",
            "Deferring layout reads (getBoundingClientRect) until interaction keeps initial load light.",
        ],
        link: { label: "View Source", href: "https://github.com/SagorIslamOfficial/personal" },
    },
];

export const VISIBLE_PROJECTS = 4;
export const VISIBLE_JOBS = 2;
export const VISIBLE_CONTRIBUTIONS = 4;
