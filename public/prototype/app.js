const EMAIL = "sagor_islam@icloud.com";
const PHOTO = "/assets/images/image-of-md-alamin-islam.png";
const menu = document.getElementById("menu");
const panel = document.getElementById("menu-panel");
const copyBtn = document.getElementById("copy-email");
const contactPopup = document.getElementById("contact-popup");
const contactForm = document.getElementById("contact-form");
const contactSuccess = document.getElementById("contact-success");
const socials = document.getElementById("socials");
const socialCard = document.getElementById("social-card");
const socialInner = document.getElementById("social-card-inner");
const experienceMore = document.getElementById("experience-more");
const experienceToggle = document.getElementById("experience-toggle");
const statusItems = [...document.querySelectorAll(".status-item")];

const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform);
document.querySelector(".mod-key").textContent = isMac ? "⌘" : "Ctrl";

const ICONS = {
    home: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m2.25 12 8.955-8.955a1.124 1.124 0 0 1 1.59 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/></svg>`,
    experience: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18c-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48 48 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A24 24 0 0 1 12 15.75a24 24 0 0 1-7.577-1.22a2 2 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48 48 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a49 49 0 0 0-7.5 0M12 12.75h.008v.008H12z"/></svg>`,
    projects: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.56.56 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.56.56 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.56.56 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.56.56 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.56.56 0 0 0 .475-.345z"/></svg>`,
    stack: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"/></svg>`,
    resume: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/></svg>`,
    ext: `<svg class="ext" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25"/></svg>`,
    light: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0"/></svg>`,
    dark: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21.752 15.002A9.7 9.7 0 0 1 18 15.75 9.75 9.75 0 0 1 8.25 6c0-1.33.266-2.597.748-3.752A9.75 9.75 0 0 0 3 11.25 9.75 9.75 0 0 0 12.75 21a9.75 9.75 0 0 0 9.002-5.998"/></svg>`,
    system: `<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25"/></svg>`,
};

let statusIndex = 0;
let theme = localStorage.getItem("prototype-theme") || "system";
let menuOpen = false;
let menuBusy = false;
let selected = 0;
let contributions = null;
let cardKind = null;
let cardIndex = -1;
let socialRequest = 0;
let hideCardTimer = 0;
let hideContactTimer = 0;
let menuCloseTimer = 0;
let socialHideTimer = 0;
let contactHideTimer = 0;

function applyTheme(next) {
    theme = next;
    if (next === "system") localStorage.removeItem("prototype-theme");
    else localStorage.setItem("prototype-theme", next);
    const dark =
        next === "dark" ||
        (next === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    if (menuOpen) renderMenu();
}

function rotateStatus() {
    if (document.hidden || menuOpen) return;
    const prev = statusItems[statusIndex];
    statusIndex = (statusIndex + 1) % statusItems.length;
    const next = statusItems[statusIndex];
    prev.classList.remove("is-current");
    prev.classList.add("is-leaving");
    prev.setAttribute("inert", "");
    next.classList.remove("is-leaving");
    next.classList.add("is-current");
    next.removeAttribute("inert");
    window.setTimeout(() => prev.classList.remove("is-leaving"), 500);
}

function menuItems() {
    return [...panel.querySelectorAll("[data-menu-item]")];
}

function setSelected(index) {
    const items = menuItems();
    if (!items.length) return;
    selected = (index + items.length) % items.length;
    items.forEach((item, i) => item.classList.toggle("is-selected", i === selected));
}

let menuOpenTimer = 0;

function clearPanelVars() {
    panel.style.removeProperty("--panel-height");
    panel.style.removeProperty("--panel-from");
    panel.style.removeProperty("--panel-pad");
    panel.style.removeProperty("--panel-pad-from");
    panel.style.removeProperty("--panel-opacity-from");
}

function resetPanelMotion() {
    window.clearTimeout(menuCloseTimer);
    window.clearTimeout(menuOpenTimer);
    menuCloseTimer = 0;
    menuOpenTimer = 0;
    panel.classList.remove("is-closing", "is-opening");
    clearPanelVars();
}

function finishOpen() {
    if (!menuOpen) return;
    panel.classList.remove("is-opening");
    clearPanelVars();
}

function finishClose() {
    if (menuOpen) return;
    panel.hidden = true;
    resetPanelMotion();
}

function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove("is-open");
    if (panel.hidden) return;
    panel.classList.remove("is-opening");
    window.clearTimeout(menuOpenTimer);
    window.clearTimeout(menuCloseTimer);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishClose();
        return;
    }
    const height = panel.getBoundingClientRect().height;
    const paddingBottom = Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0;
    panel.style.setProperty("--panel-height", `${height}px`);
    panel.style.setProperty("--panel-pad", `${paddingBottom}px`);
    panel.classList.add("is-closing");
    menuCloseTimer = window.setTimeout(finishClose, 450);
}

function openMenu() {
    const fromHeight = panel.hidden ? 0 : panel.getBoundingClientRect().height;
    const fromPad = panel.hidden ? 0 : Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0;
    const fromOpacity = panel.hidden ? 0 : Number.parseFloat(getComputedStyle(panel).opacity) || 0;
    resetPanelMotion();
    if (menuOpen) return;
    menuOpen = true;
    menu.classList.add("is-open");
    panel.hidden = false;
    renderMenu();
    setSelected(window.innerWidth < 480 ? -1 : 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const height = panel.getBoundingClientRect().height;
    const paddingBottom = Number.parseFloat(getComputedStyle(panel).paddingBottom) || 0;
    panel.style.setProperty("--panel-from", `${Math.min(fromHeight, height)}px`);
    panel.style.setProperty("--panel-height", `${height}px`);
    panel.style.setProperty("--panel-pad-from", `${fromHeight > 0 ? fromPad : 0}px`);
    panel.style.setProperty("--panel-pad", `${paddingBottom}px`);
    panel.style.setProperty("--panel-opacity-from", String(fromHeight > 0 ? fromOpacity : 0));
    void panel.offsetHeight;
    panel.classList.add("is-opening");
    menuOpenTimer = window.setTimeout(finishOpen, 420);
}

function toggleMenu() {
    menuBusy = true;
    if (menuOpen) closeMenu();
    else openMenu();
    window.setTimeout(() => {
        menuBusy = false;
    }, 400);
}

function scrollToId(id) {
    const target = document.getElementById(id);
    if (!target) return;
    window.scrollTo({ top: target.offsetTop - 150, behavior: "smooth" });
    closeMenu();
}

function renderMenu() {
    panel.innerHTML = `
        <hr class="menu-rule" />
        <div class="menu-label">Sections</div>
        <button class="menu-item" data-menu-item data-action="hero">${ICONS.home} Home</button>
        <button class="menu-item" data-menu-item data-action="experience">${ICONS.experience} Experience</button>
        <button class="menu-item" data-menu-item data-action="projects">${ICONS.projects} Projects</button>
        <button class="menu-item" data-menu-item data-action="stack">${ICONS.stack} Stack</button>
        <hr class="menu-rule" />
        <div class="menu-label">Theme</div>
        <div class="theme-grid">
            <button class="menu-item ${theme === "light" ? "is-active" : ""}" data-menu-item data-theme="light">${ICONS.light} Light</button>
            <button class="menu-item ${theme === "dark" ? "is-active" : ""}" data-menu-item data-theme="dark">${ICONS.dark} Dark</button>
            <button class="menu-item ${theme === "system" ? "is-active" : ""}" data-menu-item data-theme="system">${ICONS.system} System</button>
        </div>
        <div class="menu-safe"></div>
    `;
}

function runMenuItem(item) {
    if (!item) return;
    if (item.dataset.action) scrollToId(item.dataset.action);
    if (item.dataset.theme) applyTheme(item.dataset.theme);
    if (item.tagName === "A") closeMenu();
}

async function copyEmail() {
    try {
        await navigator.clipboard.writeText(EMAIL);
    } catch {
        const field = document.createElement("textarea");
        field.value = EMAIL;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.left = "-9999px";
        document.body.appendChild(field);
        field.select();
        document.execCommand("copy");
        field.remove();
    }
    copyBtn.dataset.copied = "true";
    window.setTimeout(() => {
        delete copyBtn.dataset.copied;
    }, 3000);
}

copyBtn.addEventListener("click", () => {
    copyEmail();
});

const emailWrap = copyBtn.closest(".email-wrap");

function openContact() {
    window.clearTimeout(hideContactTimer);
    window.clearTimeout(contactHideTimer);
    contactPopup.hidden = false;
    contactPopup.classList.remove("is-leaving");
    contactPopup.classList.add("is-entering");
    requestAnimationFrame(() => contactPopup.classList.remove("is-entering"));
}

function hideContact() {
    if (contactPopup.hidden) return;
    contactPopup.classList.add("is-leaving");
    window.clearTimeout(contactHideTimer);
    contactHideTimer = window.setTimeout(() => {
        contactPopup.hidden = true;
        contactPopup.classList.remove("is-leaving");
    }, 150);
}

function closeContactSoon() {
    window.clearTimeout(hideContactTimer);
    hideContactTimer = window.setTimeout(() => {
        if (!(emailWrap.matches(":hover") || emailWrap.contains(document.activeElement))) {
            hideContact();
        }
    }, 120);
}

emailWrap.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") openContact();
});
emailWrap.addEventListener("focusin", openContact);
copyBtn.addEventListener("focus", openContact);
emailWrap.addEventListener("pointerleave", closeContactSoon);
emailWrap.addEventListener("focusout", (event) => {
    if (!emailWrap.contains(event.relatedTarget)) hideContact();
});

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    contactSuccess.hidden = false;
    contactForm.reset();
});

async function loadContributions() {
    if (contributions) return contributions;
    const fallback = await fetch("./assets/contributions.json");
    contributions = await fallback.json();
    fetch("https://github-contributions-api.jogruber.de/v4/SagorIslamOfficial?y=last")
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
            if (data) contributions = data;
        })
        .catch(() => {});
    return contributions;
}

function weeksFrom(data) {
    const days = data.contributions || [];
    const start = new Date(`${days[0]?.date || "2025-12-21"}T00:00:00Z`);
    const weeks = [];
    let week = Array.from({ length: start.getUTCDay() }, () => null);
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

function graphHtml(data) {
    const weeks = weeksFrom(data);
    const cells = weeks
        .flat()
        .map((day) =>
            day
                ? `<i data-level="${day.level}" data-date="${day.date}" data-count="${day.count}"></i>`
                : `<i></i>`,
        )
        .join("");
    return `<div class="graph-wrap">
        <div class="graph" style="grid-template-columns: repeat(${weeks.length}, minmax(0, 1fr))">${cells}</div>
    </div>`;
}

function formatCount(data) {
    return `${(data.total?.lastYear || 0).toLocaleString()} contributions in the last year`;
}

const socialProfiles = new Map();
const SOCIAL_FALLBACK = {
    x: { avatar: "./assets/social/x-avatar.jpg", cover: "./assets/social/x-banner.jpg" },
    linkedin: { avatar: "./assets/social/linkedin-avatar.jpg", cover: "./assets/social/linkedin-cover.jpg" },
    facebook: { avatar: "./assets/social/facebook-avatar.jpg", cover: "./assets/social/facebook-cover.jpg" },
};

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function formatSocialCount(value) {
    return typeof value === "number" ? value.toLocaleString("en-US") : escapeHtml(value);
}

async function loadSocialProfile(network) {
    if (socialProfiles.has(network)) return socialProfiles.get(network);
    const pending = fetch(`/api/social-profile?network=${encodeURIComponent(network)}`)
        .then(async (response) => {
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Profile fetch failed");
            return data;
        })
        .catch((error) => {
            socialProfiles.delete(network);
            throw error;
        });
    socialProfiles.set(network, pending);
    return pending;
}

function profileImages(network, data) {
    const fallback = SOCIAL_FALLBACK[network];
    const cover = data.cover || fallback.cover;
    const avatar = data.avatar || fallback.avatar;
    return {
        cover: `<img class="profile-cover" src="${escapeHtml(cover)}" alt="" onerror="this.onerror=null;this.src='${fallback.cover}'" />`,
        avatar: `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(data.name || "")}" onerror="this.onerror=null;this.src='${fallback.avatar}'" />`,
    };
}

function loadingCard(kind) {
    return `<div class="profile-card profile-loading ${kind}-profile"><p>Loading profile…</p></div>`;
}

function errorCard(kind, url) {
    return `<div class="profile-card profile-loading ${kind}-profile">
        <p>Could not load this profile.</p>
        <a class="profile-cta ${kind}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Open profile</a>
    </div>`;
}

async function cardHtml(kind) {
    if (kind === "github") {
        const data = await loadContributions();
        return `<div class="github-card">
            <div class="github-head">
                <img src="${PHOTO}" alt="" />
                <div>
                    <div>SagorIslamOfficial</div>
                    <p>${formatCount(data)}</p>
                </div>
            </div>
            ${graphHtml(data)}
        </div>`;
    }
    const data = await loadSocialProfile(kind);
    const images = profileImages(kind, data);
    if (kind === "x") {
        const website = data.website
            ? `<a href="${escapeHtml(data.websiteUrl || `https://${data.website}`)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.website)}</a>`
            : "";
        const meta = [
            data.location ? escapeHtml(data.location) : "",
            website,
            data.joined ? escapeHtml(data.joined) : "",
        ]
            .filter(Boolean)
            .join(" · ");
        return `<div class="profile-card x-profile">
            ${images.cover}
            <div class="profile-avatar">${images.avatar}</div>
            <div class="profile-body">
                <div class="profile-name">
                    ${escapeHtml(data.name)}
                    ${data.verified ? `<svg class="verified x-verified" viewBox="0 0 24 24" aria-label="Verified account"><path fill="currentColor" d="M12 2.2 14.1 4l2.7-.3 1.1 2.5 2.5 1.1-.3 2.7L22 12l-1.9 2.1.3 2.7-2.5 1.1-1.1 2.5-2.7-.3L12 21.8 9.9 20l-2.7.3-1.1-2.5-2.5-1.1.3-2.7L2 12l1.9-2.1-.3-2.7 2.5-1.1L7.2 3.7 9.9 4 12 2.2Zm-1.1 12.7 5-5-1.2-1.2-3.8 3.8-1.7-1.7-1.2 1.2 2.9 2.9Z"/></svg>` : ""}
                </div>
                <div class="profile-handle">${escapeHtml(data.handle)}</div>
                ${data.bio ? `<p class="profile-bio">${escapeHtml(data.bio)}</p>` : ""}
                ${meta ? `<p class="profile-meta">${meta}</p>` : ""}
                <p class="profile-stats"><b>${formatSocialCount(data.following)}</b> Following <b>${formatSocialCount(data.followers)}</b> Followers</p>
                <a class="profile-cta x" href="${escapeHtml(data.url)}" target="_blank" rel="noopener noreferrer">Follow</a>
            </div>
        </div>`;
    }
    if (kind === "linkedin") {
        const stats = [data.followers, data.connections].filter(Boolean).join(" · ");
        return `<div class="profile-card linkedin-profile">
            ${images.cover}
            <div class="profile-avatar">${images.avatar}</div>
            <div class="profile-body">
                <div class="profile-name">${escapeHtml(data.name)}</div>
                ${data.location ? `<p class="profile-meta">${escapeHtml(data.location)}</p>` : ""}
                ${stats ? `<p class="profile-stats">${escapeHtml(stats)}</p>` : ""}
                ${data.about ? `<p class="profile-bio">${escapeHtml(data.about)}</p>` : ""}
                ${data.company ? `<p class="profile-meta">${escapeHtml(data.company)}</p>` : ""}
                ${data.school ? `<p class="profile-meta">${escapeHtml(data.school)}</p>` : ""}
                <div class="profile-actions">
                    <a class="profile-cta linkedin" href="${escapeHtml(data.url)}" target="_blank" rel="noopener noreferrer">Follow</a>
                    <a class="profile-cta linkedin-secondary" href="${escapeHtml(data.url)}" target="_blank" rel="noopener noreferrer">View profile</a>
                </div>
            </div>
        </div>`;
    }
    const facebookMeta = [data.location, data.education, ...(data.details || [])]
        .filter(Boolean)
        .filter((item, index, list) => list.indexOf(item) === index)
        .filter((item) => item !== "Dhaka")
        .slice(0, 4);
    return `<div class="profile-card facebook-profile">
        ${images.cover}
        <div class="profile-avatar">${images.avatar}</div>
        <div class="profile-body">
            <div class="profile-name">${escapeHtml(data.name)}</div>
            <div class="profile-handle">${escapeHtml(data.handle)}</div>
            ${facebookMeta.map((item) => `<p class="profile-meta">${escapeHtml(item)}</p>`).join("")}
            ${data.locked ? `<p class="profile-lock">This profile is locked. Only friends can see what is shared.</p>` : ""}
            <a class="profile-cta facebook" href="${escapeHtml(data.url)}" target="_blank" rel="noopener noreferrer">View profile</a>
        </div>
    </div>`;
}

function placeCard(link, instant) {
    const center = link.offsetLeft + link.offsetWidth / 2;
    socialCard.style.transitionDuration = instant ? "0s" : "";
    socialCard.style.left = `${center}px`;
    socialCard.style.width = "auto";
    socialCard.style.height = "auto";
    const width = socialInner.offsetWidth;
    const height = socialInner.offsetHeight;
    socialCard.style.width = `${width}px`;
    socialCard.style.height = `${height}px`;
    if (instant) {
        requestAnimationFrame(() => {
            socialCard.style.transitionDuration = "";
        });
    }
}

async function showSocialCard(link, instant) {
    window.clearTimeout(hideCardTimer);
    window.clearTimeout(socialHideTimer);
    socialCard.classList.remove("is-leaving");
    const links = [...socials.querySelectorAll(".social")];
    const nextIndex = links.indexOf(link);
    const direction = cardIndex < 0 ? 0 : Math.max(Math.min(nextIndex - cardIndex, 1), -1);
    const firstOpen = socialCard.hidden;
    cardIndex = nextIndex;
    cardKind = link.dataset.card;
    const requestId = ++socialRequest;
    if (cardKind !== "github" && !socialProfiles.has(cardKind)) {
        socialInner.innerHTML = loadingCard(cardKind);
        socialCard.hidden = false;
        placeCard(link, true);
    }
    try {
        socialInner.innerHTML = await cardHtml(cardKind);
    } catch {
        const urls = {
            x: "https://x.com/DevSagorIslam",
            linkedin: "https://www.linkedin.com/in/sagorislamofficial",
            facebook: "https://www.facebook.com/SagorIslamOfficial",
        };
        socialInner.innerHTML = errorCard(cardKind, urls[cardKind] || "#");
    }
    if (requestId !== socialRequest) return;
    socialInner.classList.remove("is-fly-in", "from-left", "from-right");
    if (!firstOpen && direction !== 0) {
        socialInner.classList.add("is-fly-in", direction > 0 ? "from-right" : "from-left");
    }
    socialCard.hidden = false;
    if (firstOpen) {
        socialCard.classList.add("is-entering");
        requestAnimationFrame(() => socialCard.classList.remove("is-entering"));
    }
    placeCard(link, firstOpen || instant);
    bindGraphTips();
}

function bindGraphTips() {
    const wrap = socialInner.querySelector(".graph-wrap");
    const graph = socialInner.querySelector(".graph");
    if (!wrap || !graph) return;
    let tip = wrap.querySelector(".graph-tip");
    graph.addEventListener("pointerover", (event) => {
        const cell = event.target.closest("[data-date]");
        if (!cell) {
            tip?.remove();
            return;
        }
        if (!tip) {
            tip = document.createElement("div");
            tip.className = "graph-tip";
            wrap.appendChild(tip);
        }
        const count = Number(cell.dataset.count);
        const date = new Date(`${cell.dataset.date}T00:00:00Z`);
        const label = date.toLocaleDateString("en", { day: "numeric", month: "long", timeZone: "UTC" });
        tip.textContent = `${count} contribution${count > 1 ? "s" : ""} · ${label}`;
        const left = Math.min(
            Math.max(cell.offsetLeft + cell.offsetWidth / 2, tip.offsetWidth / 2),
            graph.clientWidth - tip.offsetWidth / 2,
        );
        tip.style.left = `${left}px`;
        tip.style.top = `${cell.offsetTop}px`;
    });
    graph.addEventListener("pointerleave", () => tip?.remove());
}

socials.querySelectorAll(".social").forEach((link) => {
    link.addEventListener("pointerenter", (event) => {
        if (event.pointerType && event.pointerType !== "mouse") return;
        showSocialCard(link, socialCard.hidden);
    });
    link.addEventListener("focus", () => showSocialCard(link, true));
});

function hideSocialCard() {
    if (socialCard.hidden) return;
    socialCard.classList.add("is-leaving");
    window.clearTimeout(socialHideTimer);
    socialHideTimer = window.setTimeout(() => {
        socialCard.hidden = true;
        socialCard.classList.remove("is-leaving");
        cardIndex = -1;
        cardKind = null;
    }, 150);
}

socials.addEventListener("pointerleave", () => {
    hideCardTimer = window.setTimeout(() => {
        if (!(socials.matches(":hover") || socials.contains(document.activeElement))) {
            hideSocialCard();
        }
    }, 80);
});
socials.addEventListener("focusout", (event) => {
    if (!socials.contains(event.relatedTarget)) hideSocialCard();
});

menu.addEventListener("mouseenter", () => {
    if (!menuBusy && window.matchMedia("(pointer: fine)").matches) openMenu();
});
menu.addEventListener("mouseleave", () => {
    if (!menuBusy && window.matchMedia("(pointer: fine)").matches) closeMenu();
});
panel.addEventListener("animationend", (event) => {
    if (event.target !== panel) return;
    if (event.animationName === "panel-out") finishClose();
    if (event.animationName === "panel-in") finishOpen();
});
menu.querySelector(".menu-bar").addEventListener("click", (event) => {
    if (window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 640) return;
    event.preventDefault();
    toggleMenu();
});
panel.addEventListener("click", (event) => {
    const item = event.target.closest("[data-menu-item]");
    if (item) runMenuItem(item);
});
panel.addEventListener("pointerover", (event) => {
    const item = event.target.closest("[data-menu-item]");
    if (!item) return;
    setSelected(menuItems().indexOf(item));
});

window.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "k" && (isMac ? event.metaKey : event.ctrlKey)) {
        event.preventDefault();
        toggleMenu();
        return;
    }
    if (!menuOpen) return;
    if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
    }
    if (event.key === "ArrowDown" || event.key === "j") {
        event.preventDefault();
        setSelected(selected + 1);
    }
    if (event.key === "ArrowUp" || (event.key === "k" && !event.metaKey && !event.ctrlKey)) {
        event.preventDefault();
        setSelected(selected - 1);
    }
    if (event.key === "Enter") {
        event.preventDefault();
        runMenuItem(menuItems()[selected]);
    }
});

document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) closeMenu();
});

experienceToggle.addEventListener("click", () => {
    const open = experienceMore.hidden;
    experienceMore.hidden = !open;
    experienceToggle.setAttribute("aria-expanded", String(open));
    experienceToggle.textContent = open ? "See less" : "See more";
});

document.querySelectorAll(".chip-toggle").forEach((button) => {
    button.addEventListener("click", () => {
        const extras = [...button.closest(".chips").querySelectorAll(".chip-extra")];
        const open = extras.some((item) => item.hidden);
        extras.forEach((item) => {
            item.hidden = !open;
        });
        button.setAttribute("aria-expanded", String(open));
        button.textContent = open ? "See less" : "See more";
    });
});

document.querySelectorAll(".project-card").forEach((card) => {
    const images = [...card.querySelectorAll(".project-image")];
    const dots = [...card.querySelectorAll(".project-dots button")];
    dots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
            images.forEach((image, i) => image.classList.toggle("is-active", i === index));
            dots.forEach((item, i) => item.classList.toggle("is-active", i === index));
        });
    });
});

const projectsToggle = document.getElementById("projects-toggle");
const extraProjects = [...document.querySelectorAll(".project-item.is-extra")];
projectsToggle?.addEventListener("click", () => {
    const open = projectsToggle.getAttribute("aria-expanded") !== "true";
    extraProjects.forEach((item, index) => {
        item.hidden = !open;
        item.style.setProperty("--i", String(index));
    });
    projectsToggle.setAttribute("aria-expanded", String(open));
    projectsToggle.textContent = open ? "See less" : "See more";
});

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (theme === "system") applyTheme("system");
});

setInterval(rotateStatus, 4000);
applyTheme(theme);
loadContributions();
["x", "linkedin", "facebook"].forEach((network) => {
    loadSocialProfile(network).catch(() => {});
});
