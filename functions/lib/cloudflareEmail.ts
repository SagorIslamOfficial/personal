/** Minimal Cloudflare Email Sending binding (Workers / Pages Functions). */
export interface SendEmailBinding {
    send(message: OutboundEmail): Promise<{ messageId: string }>;
}

export interface OutboundEmail {
    to: string | EmailAddress;
    from: string | EmailAddress;
    subject: string;
    html?: string;
    text?: string;
    replyTo?: string | EmailAddress;
}

interface EmailAddress {
    email: string;
    name?: string;
}

type ApiAddress = string | { address: string; name?: string | null };

/** REST API uses `address`; Workers binding uses `email` in its builder. */
function toRestAddress(value: string | EmailAddress): ApiAddress {
    if (typeof value === "string") return value;
    if (value.name) return { address: value.email, name: value.name };
    return value.email;
}

function toRestRecipients(value: string | EmailAddress): ApiAddress | ApiAddress[] {
    const normalized = toRestAddress(value);
    return Array.isArray(normalized) ? normalized : [normalized];
}

export async function sendViaCloudflareRest(
    accountId: string,
    apiToken: string,
    message: OutboundEmail,
): Promise<{ messageId?: string }> {
    const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                to: toRestRecipients(message.to),
                from: toRestAddress(message.from),
                subject: message.subject,
                html: message.html,
                text: message.text,
                ...(message.replyTo ? { reply_to: toRestAddress(message.replyTo) } : {}),
            }),
        },
    );

    const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        errors?: { message?: string }[];
        result?: { message_id?: string };
    } | null;

    if (!response.ok || !payload?.success) {
        const detail =
            payload?.errors?.map((entry) => entry.message).filter(Boolean).join("; ") ||
            response.statusText ||
            "Email Sending API error";
        throw new Error(detail);
    }

    return { messageId: payload.result?.message_id };
}