interface EmailTemplateData {
    name: string;
    email: string;
    subject: string;
    message: string;
}

const C = {
    bg: "#1a1918",
    card: "#262422",
    text: "#f5f5f4",
    muted: "#a8a29e",
    border: "rgba(250, 250, 249, 0.12)",
    font: "Inter, ui-sans-serif, system-ui, sans-serif",
} as const;

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function plainBody(message: string): string {
    return escapeHtml(message).replace(/\n/g, "<br>");
}

export function generateEmailHtml(data: EmailTemplateData): string {
    const { name, email, subject, message } = data;
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const body = plainBody(message);

    const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${subject}`)}`;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="dark">
    <title>${safeSubject}</title>
</head>
<body style="margin:0;padding:24px 16px;background:${C.bg};color:${C.text};font-family:${C.font};font-size:15px;line-height:1.55;font-weight:500;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:${C.card};border:1px solid ${C.border};border-radius:12px;">
        <tr>
            <td style="padding:20px 22px;">
                <p style="margin:0 0 4px;font-size:12px;color:${C.muted};">New contact message</p>
                <p style="margin:0 0 16px;font-size:17px;font-weight:600;color:${C.text};">${safeSubject}</p>
                <p style="margin:0 0 16px;font-size:14px;color:${C.muted};">
                    <strong style="color:${C.text};font-weight:500;">${safeName}</strong>
                    · <a href="mailto:${safeEmail}" style="color:${C.text};">${safeEmail}</a>
                </p>
                <p style="margin:0 0 18px;font-size:15px;color:${C.text};">${body}</p>
                <p style="margin:0;">
                    <a href="${replyHref}" style="display:inline-block;background:${C.text};color:${C.bg};text-decoration:none;font-size:14px;font-weight:600;padding:8px 14px;border-radius:999px;">Reply</a>
                </p>
            </td>
        </tr>
        <tr>
            <td style="padding:12px 22px 16px;border-top:1px solid ${C.border};font-size:11px;color:${C.muted};">
                <a href="https://sagorislam.dev" style="color:${C.muted};">sagorislam.dev</a>
            </td>
        </tr>
    </table>
</body>
</html>
    `.trim();
}

export function generateEmailText(data: EmailTemplateData): string {
    const { name, email, subject, message } = data;

    return `
${subject}

${name} <${email}>

${message}

—
sagorislam.dev
    `.trim();
}