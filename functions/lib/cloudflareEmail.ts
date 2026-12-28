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

function toApiAddress(value: string | EmailAddress): string | { email: string; name?: string } {
    if (typeof value === "string") return value;
    return value.name ? { email: value.email, name: value.name } : value.email;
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
                to: toApiAddress(message.to),
                from: toApiAddress(message.from),
                subject: message.subject,
                html: message.html,
                text: message.text,
                ...(message.replyTo ? { reply_to: toApiAddress(message.replyTo) } : {}),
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