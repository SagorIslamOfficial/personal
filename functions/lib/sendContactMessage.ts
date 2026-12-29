import { generateEmailHtml, generateEmailText } from "../emailTemplate.ts";
import {
    sendViaCloudflareRest,
    type OutboundEmail,
    type SendEmailBinding,
} from "./cloudflareEmail.ts";
import { SITE_DEFAULTS, jsonResponse } from "./http.ts";

export const MAX_BODY_BYTES = 32 * 1024;

export interface ContactEnv {
    EMAIL?: SendEmailBinding;
    CONTACT_EMAIL?: string;
    CONTACT_FROM?: string;
    CONTACT_FROM_NAME?: string;
    TURNSTILE_SECRET_KEY?: string;
    CLOUDFLARE_ACCOUNT_ID?: string;
    CLOUDFLARE_API_TOKEN?: string;
}

export interface ContactPayload {
    name: string;
    email: string;
    subject: string;
    message: string;
    website?: string;
    turnstileToken?: string;
}

export interface ContactOptions {
    clientIp?: string;
}

export type ContactResult =
    | { ok: true; message: string }
    | { ok: false; status: number; error: string; details?: string };

const MAX_LENGTHS = {
    name: 120,
    email: 254,
    subject: 200,
    message: 5000,
} as const;

const HEADER_BREAK_PATTERN = /[\r\n]/;
const EMAIL_PATTERN = /^[^\s@?#&%<>"']+@[^\s@?#&%<>"']+\.[^\s@?#&%<>"']+$/;
const ERR_FORBIDDEN_ORIGIN = "Forbidden origin";
const ERR_BODY_TOO_LARGE = "Request body too large";
const ERR_INVALID_JSON = "Invalid JSON body";
const SENT_MESSAGE = "Email sent successfully";
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const rateLimits = new Map<string, number[]>();

export function isAllowedContactRequest(headers: {
    contentType?: string | null;
    origin?: string | null;
    host?: string | null;
}): { ok: true } | { ok: false; status: number; error: string } {
    const contentType = (headers.contentType || "").trim().toLowerCase();
    if (!contentType.startsWith("application/json")) {
        return { ok: false, status: 415, error: "Content-Type must be application/json" };
    }

    const origin = headers.origin?.trim();
    if (origin) {
        try {
            const parsed = new URL(origin);
            const sameHost = Boolean(headers.host && parsed.host === headers.host.trim());
            const allowedHost = SITE_DEFAULTS.allowedHosts.has(parsed.hostname);
            if (!sameHost && !allowedHost) {
                return { ok: false, status: 403, error: ERR_FORBIDDEN_ORIGIN };
            }
        } catch {
            return { ok: false, status: 403, error: ERR_FORBIDDEN_ORIGIN };
        }
    }

    return { ok: true };
}

export async function readLimitedJson(
    request: Request,
    maxBytes = MAX_BODY_BYTES,
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
    const declaredLength = Number(request.headers.get("Content-Length") || "");
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
        return { ok: false, status: 413, error: ERR_BODY_TOO_LARGE };
    }

    let text: string;
    if (request.body) {
        const reader = request.body.getReader();
        const decoder = new TextDecoder();
        let total = 0;
        const parts: string[] = [];
        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                total += value.byteLength;
                if (total > maxBytes) {
                    await reader.cancel();
                    return { ok: false, status: 413, error: ERR_BODY_TOO_LARGE };
                }
                parts.push(decoder.decode(value, { stream: true }));
            }
            parts.push(decoder.decode());
            text = parts.join("");
        } finally {
            reader.releaseLock();
        }
    } else {
        text = await request.text();
        if (new TextEncoder().encode(text).byteLength > maxBytes) {
            return { ok: false, status: 413, error: ERR_BODY_TOO_LARGE };
        }
    }

    if (!text.trim()) {
        return { ok: false, status: 400, error: ERR_INVALID_JSON };
    }

    try {
        return { ok: true, data: JSON.parse(text) as unknown };
    } catch {
        return { ok: false, status: 400, error: ERR_INVALID_JSON };
    }
}

function isRateLimited(clientIp?: string): boolean {
    const key = clientIp?.trim() || "unknown";

    const now = Date.now();
    const cutoff = now - RATE_LIMIT_WINDOW_MS;

    if (rateLimits.size > 1000) {
        for (const [ip, timestamps] of rateLimits) {
            const active = timestamps.filter((at) => at > cutoff);
            if (active.length === 0) rateLimits.delete(ip);
            else rateLimits.set(ip, active);
        }
    }

    const recent = (rateLimits.get(key) ?? []).filter((at) => at > cutoff);
    if (recent.length >= RATE_LIMIT_MAX) {
        rateLimits.set(key, recent);
        return true;
    }

    recent.push(now);
    rateLimits.set(key, recent);
    return false;
}

function parsePayload(raw: unknown): ContactPayload | null {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const record = raw as Record<string, unknown>;
    if (
        typeof record.name !== "string" ||
        typeof record.email !== "string" ||
        typeof record.subject !== "string" ||
        typeof record.message !== "string"
    ) {
        return null;
    }
    const rawToken =
        typeof record.turnstileToken === "string"
            ? record.turnstileToken
            : typeof record["cf-turnstile-response"] === "string"
              ? record["cf-turnstile-response"]
              : "";
    return {
        name: record.name.trim(),
        email: record.email.trim(),
        subject: record.subject.trim(),
        message: record.message.trim(),
        website: typeof record.website === "string" ? record.website.trim() : "",
        turnstileToken: rawToken.trim(),
    };
}

async function verifyTurnstile(secret: string, token: string, clientIp?: string): Promise<boolean> {
    if (!token) return false;
    const body = new URLSearchParams({ secret, response: token });
    if (clientIp?.trim()) body.set("remoteip", clientIp.trim());
    try {
        const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: body.toString(),
            signal: AbortSignal.timeout(5000),
        });
        const payload = (await response.json().catch(() => null)) as { success?: boolean } | null;
        return Boolean(response.ok && payload?.success);
    } catch {
        return false;
    }
}

async function deliverEmail(env: ContactEnv, message: OutboundEmail): Promise<void> {
    if (env.EMAIL) {
        await env.EMAIL.send(message);
        return;
    }

    const accountId = env.CLOUDFLARE_ACCOUNT_ID?.trim();
    const apiToken = env.CLOUDFLARE_API_TOKEN?.trim();
    if (accountId && apiToken) {
        await sendViaCloudflareRest(accountId, apiToken, message);
        return;
    }

    throw new Error("CONFIG");
}

export async function sendContactMessage(
    env: ContactEnv,
    raw: unknown,
    options?: ContactOptions,
): Promise<ContactResult> {
    const parsed = parsePayload(raw);
    if (!parsed) {
        return { ok: false, status: 400, error: "Invalid request payload" };
    }

    const { name, email, subject, message, website } = parsed;

    if (!name || !email || !subject || !message) {
        return { ok: false, status: 400, error: "Missing required fields" };
    }

    if (
        name.length > MAX_LENGTHS.name ||
        email.length > MAX_LENGTHS.email ||
        subject.length > MAX_LENGTHS.subject ||
        message.length > MAX_LENGTHS.message
    ) {
        return { ok: false, status: 400, error: "Message exceeds maximum length" };
    }

    if (
        HEADER_BREAK_PATTERN.test(name) ||
        HEADER_BREAK_PATTERN.test(email) ||
        HEADER_BREAK_PATTERN.test(subject)
    ) {
        return { ok: false, status: 400, error: "Invalid characters in header fields" };
    }

    if (!EMAIL_PATTERN.test(email)) {
        return { ok: false, status: 400, error: "Invalid email address" };
    }

    if (website) {
        return { ok: true, message: SENT_MESSAGE };
    }

    if (isRateLimited(options?.clientIp)) {
        return { ok: false, status: 429, error: "Too many requests. Please try again later." };
    }

    const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim();
    if (turnstileSecret) {
        const verified = await verifyTurnstile(
            turnstileSecret,
            parsed.turnstileToken || "",
            options?.clientIp,
        );
        if (!verified) {
            return { ok: false, status: 403, error: "Verification failed. Please try again." };
        }
    }

    const toEmail = (env.CONTACT_EMAIL || SITE_DEFAULTS.email).trim();
    const fromEmail = (env.CONTACT_FROM || SITE_DEFAULTS.email).trim();
    const fromName = (env.CONTACT_FROM_NAME || SITE_DEFAULTS.domain).trim();

    const emailData = { name, email, subject, message };
    let htmlEmail: string;
    let textEmail: string;
    try {
        htmlEmail = generateEmailHtml(emailData);
        textEmail = generateEmailText(emailData);
    } catch (error) {
        console.error("Contact template error:", error);
        return { ok: false, status: 500, error: "Could not prepare email" };
    }

    const outbound: OutboundEmail = {
        to: toEmail,
        from: { email: fromEmail, name: fromName },
        subject: `[Portfolio] ${subject}`,
        html: htmlEmail,
        text: textEmail,
        replyTo: { email, name },
    };

    try {
        await deliverEmail(env, outbound);
    } catch (error) {
        if (error instanceof Error && error.message === "CONFIG") {
            return { ok: false, status: 500, error: "Server configuration error" };
        }
        console.error("Contact send error:", error);
        return { ok: false, status: 500, error: "Failed to send email" };
    }

    return { ok: true, message: SENT_MESSAGE };
}

export function contactResultToResponse(result: ContactResult): Response {
    if (result.ok) {
        return jsonResponse({ success: true, message: result.message }, 200);
    }

    const body: { error: string; details?: string } = { error: result.error };
    if (result.details) body.details = result.details;

    return jsonResponse(body, result.status);
}