import { PROJECTS, STACK, type StackItem } from "./portfolio";

export type StackGroup = "php" | "js" | "css" | "bridge" | "data" | "ops" | "tool";
export type EdgeKind = "hierarchy" | "bridge";
export type EdgeTier = "primary" | "secondary";
export type NodeRole = "focus" | "parent" | "related" | "sibling";

export type StackNodeMeta = {
    name: string;
    group: StackGroup;
    parent?: string;
    isHub?: boolean;
    accent: string;
    role: string;
    summary: string;
};

export type StackEdge = {
    from: string;
    to: string;
    kind: EdgeKind;
};

export type ActiveEdge = StackEdge & {
    tier: EdgeTier;
    /** Arrowhead points from `from` -> `to`. */
};

export const STACK_NODES: StackNodeMeta[] = [
    {
        name: "PHP",
        group: "php",
        isHub: true,
        accent: "#777bb4",
        role: "Core language",
        summary: "Powers Laravel applications and WordPress plugin backends.",
    },
    {
        name: "Laravel",
        group: "php",
        parent: "PHP",
        accent: "#ff2d20",
        role: "PHP framework",
        summary: "Full-stack framework built on PHP, commonly paired with MySQL and Inertia.",
    },
    {
        name: "WordPress",
        group: "php",
        parent: "PHP",
        accent: "#21759b",
        role: "PHP CMS",
        summary: "Plugin and theme platform built on PHP and backed by MySQL.",
    },
    {
        name: "Joomla",
        group: "php",
        parent: "PHP",
        accent: "#5091cd",
        role: "PHP CMS",
        summary: "Open-source CMS built on PHP and backed by MySQL.",
    },
    {
        name: "JavaScript",
        group: "js",
        isHub: true,
        accent: "#ca8a04",
        role: "Core language",
        summary: "Core language behind React, TypeScript, and Vite.",
    },
    {
        name: "React",
        group: "js",
        parent: "JavaScript",
        accent: "#0891b2",
        role: "UI library",
        summary: "Component UI library built with JavaScript, bridged to Laravel via Inertia.",
    },
    {
        name: "TypeScript",
        group: "js",
        parent: "JavaScript",
        accent: "#3178c6",
        role: "Typed superset",
        summary: "Adds static types on top of JavaScript.",
    },
    {
        name: "Vite",
        group: "js",
        parent: "JavaScript",
        accent: "#646cff",
        role: "Build tool",
        summary: "Frontend dev server and bundler for JavaScript projects.",
    },
    {
        name: "CSS",
        group: "css",
        isHub: true,
        accent: "#8b5cf6",
        role: "Core language",
        summary: "Stylesheet language powering Tailwind CSS and Bootstrap.",
    },
    {
        name: "Tailwind",
        group: "css",
        parent: "CSS",
        accent: "#06b6d4",
        role: "CSS framework",
        summary: "Utility-first CSS framework built on CSS.",
    },
    {
        name: "Bootstrap",
        group: "css",
        parent: "CSS",
        accent: "#8b63ce",
        role: "CSS framework",
        summary: "Component-based CSS framework built on CSS.",
    },
    {
        name: "Inertia",
        group: "bridge",
        accent: "#9553e9",
        role: "Full-stack bridge",
        summary: "Connects Laravel (PHP) directly to React (JavaScript) without a REST API layer.",
    },
    {
        name: "MySQL",
        group: "data",
        accent: "#00758f",
        role: "Relational database",
        summary: "Open-source relational database used for web application storage.",
    },
    {
        name: "SQLite",
        group: "data",
        accent: "#0f80cc",
        role: "Embedded database",
        summary: "Lightweight, file-based relational database engine.",
    },
    {
        name: "Shopify",
        group: "tool",
        accent: "#7ab55c",
        role: "E-commerce platform",
        summary: "Commerce platform for building custom apps, themes, and store integrations.",
    },
    {
        name: "Claude",
        group: "tool",
        accent: "#d97757",
        role: "AI platform",
        summary: "AI models and tooling for intelligent workflows and developer automation.",
    },
    {
        name: "Cloudflare",
        group: "tool",
        accent: "#f38020",
        role: "Edge & cloud",
        summary: "Hosting, DNS, Pages Functions, and email delivery powering sagorislam.dev.",
    },
    {
        name: "DigitalOcean",
        group: "tool",
        accent: "#0080ff",
        role: "Cloud hosting",
        summary: "VPS infrastructure and deployments for web applications.",
    },
    {
        name: "REST API",
        group: "tool",
        accent: "#0d9488",
        role: "API design",
        summary: "Designing, building, and integrating RESTful APIs and webhooks.",
    },
    {
        name: "VPS",
        group: "ops",
        accent: "#64748b",
        role: "Server hosting",
        summary: "Linux VPS setup, security hardening, and SSH deployments.",
    },
    {
        name: "DevOps",
        group: "ops",
        isHub: true,
        accent: "#0ea5e9",
        role: "Delivery & infra",
        summary: "Deployment automation, environments, and CI/CD workflows.",
    },
    {
        name: "CI/CD",
        group: "ops",
        parent: "DevOps",
        accent: "#2563eb",
        role: "Automation",
        summary: "Automated build, test, and deployment pipelines within DevOps.",
    },
    {
        name: "Git",
        group: "tool",
        accent: "#f05032",
        role: "Version control",
        summary: "Distributed version control system for tracking source code changes.",
    },
    {
        name: "Figma",
        group: "tool",
        accent: "#f24e1e",
        role: "Interface design",
        summary: "Collaborative design tool for UI/UX layouts and prototyping.",
    },
];

export const STACK_EDGES: StackEdge[] = [
    // Real parent -> child ecosystem relationships
    { from: "PHP", to: "Laravel", kind: "hierarchy" },
    { from: "PHP", to: "WordPress", kind: "hierarchy" },
    { from: "PHP", to: "Joomla", kind: "hierarchy" },
    { from: "JavaScript", to: "React", kind: "hierarchy" },
    { from: "JavaScript", to: "TypeScript", kind: "hierarchy" },
    { from: "JavaScript", to: "Vite", kind: "hierarchy" },
    { from: "CSS", to: "Tailwind", kind: "hierarchy" },
    { from: "CSS", to: "Bootstrap", kind: "hierarchy" },
    { from: "DevOps", to: "CI/CD", kind: "hierarchy" },
    // Real full-stack bridge (Inertia connects Laravel <-> React)
    { from: "Laravel", to: "Inertia", kind: "bridge" },
    { from: "Inertia", to: "React", kind: "bridge" },
];

export const STACK_ITEM_BY_NAME: Record<string, StackItem> = Object.fromEntries(
    STACK.map((item) => [item.name, item]),
);

export const STACK_META_BY_NAME: Record<string, StackNodeMeta> = Object.fromEntries(
    STACK_NODES.map((node) => [node.name, node]),
);

export function getRelationshipGroup(activeName: string): {
    roles: Record<string, NodeRole>;
    edges: ActiveEdge[];
    parent?: string;
    projects: string[];
} {
    const meta = STACK_META_BY_NAME[activeName];
    const roles: Record<string, NodeRole> = { [activeName]: "focus" };
    const edgeMap = new Map<string, ActiveEdge>();

    const setEdge = (from: string, to: string, kind: EdgeKind, tier: EdgeTier) => {
        const key = `${from}->${to}`;
        const existing = edgeMap.get(key);
        if (existing?.tier === "primary") return;
        edgeMap.set(key, { from, to, kind, tier });
    };

    const setRole = (name: string, role: NodeRole) => {
        const current = roles[name];
        if (current === "focus" || current === "parent") return;
        roles[name] = role;
    };

    if (meta?.parent) {
        const parent = meta.parent;
        setRole(parent, "parent");
        setEdge(activeName, parent, "hierarchy", "primary");

        for (const edge of STACK_EDGES) {
            if (edge.kind === "hierarchy" && edge.from === parent && edge.to !== activeName) {
                setRole(edge.to, "sibling");
                setEdge(parent, edge.to, "hierarchy", "secondary");
            }
        }
        for (const edge of STACK_EDGES) {
            if (edge.kind === "hierarchy") continue;
            if (edge.from === activeName || edge.to === activeName) {
                const peer = edge.from === activeName ? edge.to : edge.from;
                setRole(peer, "sibling");
                setEdge(activeName, peer, edge.kind, "secondary");
            }
        }
    } else if (meta?.isHub) {
        for (const edge of STACK_EDGES) {
            if (edge.kind === "hierarchy" && edge.from === activeName) {
                setRole(edge.to, "related");
                setEdge(activeName, edge.to, "hierarchy", "primary");
            }
        }
    } else if (meta?.group === "bridge") {
        const peers: string[] = [];
        for (const edge of STACK_EDGES) {
            if (edge.kind === "hierarchy") continue;
            if (edge.from === activeName || edge.to === activeName) {
                const peer = edge.from === activeName ? edge.to : edge.from;
                setRole(peer, "related");
                setEdge(activeName, peer, edge.kind, "primary");
                peers.push(peer);
            }
        }
        for (const peer of peers) {
            const peerParent = STACK_META_BY_NAME[peer]?.parent;
            if (!peerParent) continue;
            setRole(peerParent, "sibling");
            setEdge(peer, peerParent, "hierarchy", "secondary");
        }
    }

    const projects = PROJECTS.filter((project) =>
        project.stack.some((label) => label.toLowerCase() === activeName.toLowerCase()),
    ).map((project) => project.title);

    return {
        roles,
        edges: [...edgeMap.values()],
        parent: meta?.parent,
        projects,
    };
}
