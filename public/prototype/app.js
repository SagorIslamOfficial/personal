const EMAIL = "sagor_islam@icloud.com";
const PHOTO = "/assets/images/image-of-md-alamin-islam.png";
const RESUME =
    "https://drive.google.com/file/d/1brREhxQxVv_n_xpVLEasWeRWy6Vr-Ksp/view?usp=drive_link";

const menu = document.getElementById("menu");
const panel = document.getElementById("menu-panel");
const copyBtn = document.getElementById("copy-email");
const contactPopup = document.getElementById("contact-popup");
const contactForm = document.getElementById("contact-form");
const contactSuccess = document.getElementById("contact-success");
const socials = document.getElementById("socials");
const socialCard = document.getElementById("social-card");
const socialInner = document.getElementById("social-card-inner");
const educationMore = document.getElementById("education-more");
const educationToggle = document.getElementById("education-toggle");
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
let hideCardTimer = 0;
let hideContactTimer = 0;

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

function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove("is-open");
    panel.hidden = true;
}

function openMenu() {
    if (menuOpen) return;
    menuOpen = true;
    menu.classList.add("is-open");
    panel.hidden = false;
    panel.classList.add("is-opening");
    renderMenu();
    setSelected(window.innerWidth < 480 ? -1 : 0);
    window.setTimeout(() => panel.classList.remove("is-opening"), 400);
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
        <div class="menu-label">Links</div>
        <a class="menu-item" data-menu-item href="${RESUME}" target="_blank" rel="noopener noreferrer">${ICONS.resume} Resume ${ICONS.ext}</a>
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
    contactPopup.hidden = false;
    contactPopup.classList.add("is-entering");
    requestAnimationFrame(() => contactPopup.classList.remove("is-entering"));
}

function closeContactSoon() {
    window.clearTimeout(hideContactTimer);
    hideContactTimer = window.setTimeout(() => {
        if (!(emailWrap.matches(":hover") || emailWrap.contains(document.activeElement))) {
            contactPopup.hidden = true;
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
    if (!emailWrap.contains(event.relatedTarget)) contactPopup.hidden = true;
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
    if (kind === "linkedin") {
        return `<div class="profile-card">
            <div class="linkedin-banner"></div>
            <div class="profile-avatar"><img src="${PHOTO}" alt="" /></div>
            <div class="profile-body">
                <div class="profile-name">
                    Muhammad Alamin Islam
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.96 11.96 0 0 1 3.598 6 12 12 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285"/></svg>
                </div>
                <div class="profile-foot">
                    <p>Full Stack Developer<br />Dhaka, Bangladesh</p>
                    <a class="profile-cta linkedin" href="https://www.linkedin.com/in/sagorislamofficial" target="_blank" rel="noopener noreferrer">Connect</a>
                </div>
            </div>
        </div>`;
    }
    return `<div class="profile-card">
        <div class="facebook-banner"></div>
        <div class="profile-avatar"><img src="${PHOTO}" alt="" /></div>
        <div class="profile-body">
            <div class="profile-name">Muhammad Alamin Islam</div>
            <div class="profile-foot">
                <p>SagorIslamOfficial<br />Dhaka, Bangladesh</p>
                <a class="profile-cta facebook" href="https://www.facebook.com/SagorIslamOfficial" target="_blank" rel="noopener noreferrer">Follow</a>
            </div>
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
    const links = [...socials.querySelectorAll(".social")];
    const nextIndex = links.indexOf(link);
    const direction = cardIndex < 0 ? 0 : Math.max(Math.min(nextIndex - cardIndex, 1), -1);
    const firstOpen = socialCard.hidden;
    cardIndex = nextIndex;
    cardKind = link.dataset.card;
    socialInner.innerHTML = await cardHtml(cardKind);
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

socials.addEventListener("pointerleave", () => {
    hideCardTimer = window.setTimeout(() => {
        if (!(socials.matches(":hover") || socials.contains(document.activeElement))) {
            socialCard.hidden = true;
            cardIndex = -1;
            cardKind = null;
        }
    }, 80);
});
socials.addEventListener("focusout", (event) => {
    if (!socials.contains(event.relatedTarget)) {
        socialCard.hidden = true;
        cardIndex = -1;
    }
});

menu.addEventListener("mouseenter", () => {
    if (!menuBusy && window.matchMedia("(pointer: fine)").matches) openMenu();
});
menu.addEventListener("mouseleave", () => {
    if (!menuBusy && window.matchMedia("(pointer: fine)").matches) closeMenu();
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

educationToggle.addEventListener("click", () => {
    const open = educationMore.hidden;
    educationMore.hidden = !open;
    educationToggle.setAttribute("aria-expanded", String(open));
    educationToggle.textContent = open ? "See less" : "See more";
});

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (theme === "system") applyTheme("system");
});

setInterval(rotateStatus, 4000);
applyTheme(theme);
loadContributions();
