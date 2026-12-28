import { generateEmailHtml, generateEmailText } from "../emailTemplate";
import {
    sendViaCloudflareRest,
    type OutboundEmail,
    type SendEmailBinding,
} from "./cloudflareEmail";

export interface ContactEnv {
    EMAIL?: SendEmailBinding;
    CONTACT_EMAIL?: string;
    CONTACT_FROM?: string;
    CONTACT_FROM_NAME?: string;
    /** Local Vite dev: Cloudflare REST API when the EMAIL binding is unavailable */
    CLOUDFLARE_ACCOUNT_ID?: string;
    CLOUDFLARE_API_TOKEN?: string;
}

export interface ContactPayload {
    name: string;
    email: string;
    subject: string;
    message: string;
}

export type ContactResult =
    | { ok: true; message: string }
    | { ok: false; status: number; error: string; details?: string };

function trimPayload(raw: ContactPayload): ContactPayload {
    return {
        name: raw.name?.trim() ?? "",
        email: raw.email?.trim() ?? "",
        subject: raw.subject?.trim() ?? "",
        message: raw.message?.trim() ?? "",
    };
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

export async function sendContactMessage(env: ContactEnv, raw: ContactPayload): Promise<ContactResult> {
    const { name, email, subject, message } = trimPayload(raw);

    if (!name || !email || !subject || !message) {
        return { ok: false, status: 400, error: "Missing required fields" };
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        return { ok: false, status: 400, error: "Invalid email address" };
    }

    const toEmail = (env.CONTACT_EMAIL || "me@sagorislam.dev").trim();
    const fromEmail = (env.CONTACT_FROM || "me@sagorislam.dev").trim();
    const fromName = (env.CONTACT_FROM_NAME || "sagorislam.dev").trim();

    if (!env.EMAIL && !(env.CLOUDFLARE_ACCOUNT_ID?.trim() && env.CLOUDFLARE_API_TOKEN?.trim())) {
        return { ok: false, status: 500, error: "Server configuration error" };
    }

    const emailData = { name, email, subject, message };
    let htmlEmail: string;
    let textEmail: string;
    try {
        htmlEmail = generateEmailHtml(emailData);
        textEmail = generateEmailText(emailData);
    } catch (error) {
        const details = error instanceof Error ? error.message : "Template error";
        return { ok: false, status: 500, error: "Could not prepare email", details };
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
        const details = error instanceof Error ? error.message : "Send failed";
        return { ok: false, status: 500, error: "Failed to send email", details };
    }

    return { ok: true, message: "Email sent successfully" };
}

export function contactResultToResponse(result: ContactResult): Response {
    if (result.ok) {
        return new Response(JSON.stringify({ success: true, message: result.message }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    }

    const body: { error: string; details?: string } = { error: result.error };
    if (result.details) body.details = result.details;

    return new Response(JSON.stringify(body), {
        status: result.status,
        headers: { "Content-Type": "application/json" },
    });
}