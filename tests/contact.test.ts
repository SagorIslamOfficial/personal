import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { generateEmailHtml } from "../functions/emailTemplate.ts";
import {
    isAllowedContactRequest,
    readLimitedJson,
    sendContactMessage,
    type ContactEnv,
} from "../functions/lib/sendContactMessage.ts";
import type { OutboundEmail } from "../functions/lib/cloudflareEmail.ts";

function makeEnv(override?: Partial<ContactEnv>) {
    const sent: OutboundEmail[] = [];
    const env: ContactEnv = {
        EMAIL: {
            async send(message) {
                sent.push(message);
                return { messageId: `msg-${sent.length}` };
            },
        },
        CONTACT_EMAIL: "me@sagorislam.dev",
        CONTACT_FROM: "me@sagorislam.dev",
        CONTACT_FROM_NAME: "sagorislam.dev",
        ...override,
    };
    return { env, sent };
}

const VALID = {
    name: "Amin",
    email: "amin@example.com",
    subject: "Hello",
    message: "Checking in.",
};

async function expectRejected(payloads: unknown[], status: number, clientIp: string) {
    const { env, sent } = makeEnv();
    for (const payload of payloads) {
        const result = await sendContactMessage(env, payload, { clientIp });
        assert.equal(result.ok, false);
        if (!result.ok) assert.equal(result.status, status);
    }
    assert.equal(sent.length, 0);
}

describe("sendContactMessage", () => {
    test("rejects null, primitive, and array payloads with 400", () =>
        expectRejected([null, "hello", 42, []], 400, "198.51.100.1"));

    test("rejects non-string field values with 400", () =>
        expectRejected([{ ...VALID, name: 123 }], 400, "198.51.100.2"));

    test("rejects oversized fields with 400", () =>
        expectRejected(
            [
                { ...VALID, name: "a".repeat(121) },
                { ...VALID, email: `${"a".repeat(250)}@b.co` },
                { ...VALID, subject: "s".repeat(201) },
                { ...VALID, message: "m".repeat(5001) },
            ],
            400,
            "198.51.100.3",
        ));

    test("rejects CR/LF characters in email and subject", () =>
        expectRejected(
            [
                { ...VALID, subject: "Hi\r\nBcc: evil@example.com" },
                { ...VALID, email: "amin@example.com\nX-Test: 1" },
            ],
            400,
            "198.51.100.4",
        ));

    test("rejects mailto query/fragment injection characters in email", () =>
        expectRejected(
            [
                { ...VALID, email: "a?bcc=evil@x.com&body=hi@example.com" },
                { ...VALID, email: "a#frag@example.com" },
                { ...VALID, email: "a%3fbcc=evil@example.com" },
            ],
            400,
            "198.51.100.8",
        ));

    test("encodes email address inside mailto reply link", () => {
        const html = generateEmailHtml({
            ...VALID,
            email: "a?bcc=evil@x.com@example.com",
        });
        assert.ok(html.includes('href="mailto:a%3Fbcc%3Devil%40x.com%40example.com?subject='));
    });

    test("silently drops honeypot submissions without sending email", async () => {
        const { env, sent } = makeEnv();
        const result = await sendContactMessage(
            env,
            { ...VALID, website: "https://spam.example" },
            { clientIp: "198.51.100.5" },
        );
        assert.equal(result.ok, true);
        assert.equal(sent.length, 0);
    });

    test("rate limits bursts from the same IP with 429", async () => {
        const { env, sent } = makeEnv();
        for (let i = 0; i < 5; i += 1) {
            const result = await sendContactMessage(env, VALID, { clientIp: "198.51.100.6" });
            assert.equal(result.ok, true);
        }
        const blocked = await sendContactMessage(env, VALID, { clientIp: "198.51.100.6" });
        assert.equal(blocked.ok, false);
        if (!blocked.ok) assert.equal(blocked.status, 429);
        assert.equal(sent.length, 5);
    });

    test("rate limits bursts when clientIp is missing", async () => {
        const { env, sent } = makeEnv();
        for (let i = 0; i < 5; i += 1) {
            const result = await sendContactMessage(env, VALID);
            assert.equal(result.ok, true);
        }
        const blocked = await sendContactMessage(env, VALID);
        assert.equal(blocked.ok, false);
        if (!blocked.ok) assert.equal(blocked.status, 429);
        assert.equal(sent.length, 5);
    });

    test("hides internal error details when email delivery fails", async () => {
        const realError = console.error;
        console.error = () => {};
        try {
            const { env } = makeEnv({
                EMAIL: {
                    async send() {
                        throw new Error("Sensitive upstream token error");
                    },
                },
            });
            const result = await sendContactMessage(env, VALID, { clientIp: "198.51.100.9" });
            assert.equal(result.ok, false);
            if (!result.ok) {
                assert.equal(result.status, 500);
                assert.equal(result.details, undefined);
            }
        } finally {
            console.error = realError;
        }
    });

    test("sends valid messages with replyTo and subject prefix", async () => {
        const { env, sent } = makeEnv();
        const result = await sendContactMessage(env, VALID, { clientIp: "198.51.100.7" });
        assert.equal(result.ok, true);
        assert.equal(sent.length, 1);
        assert.equal(sent[0].subject, "[Portfolio] Hello");
        assert.deepEqual(sent[0].replyTo, { email: "amin@example.com", name: "Amin" });
    });

    test("rejects missing Turnstile token when TURNSTILE_SECRET_KEY is configured", async () => {
        const { env, sent } = makeEnv({ TURNSTILE_SECRET_KEY: "test-secret" });
        const result = await sendContactMessage(env, VALID, { clientIp: "198.51.100.20" });
        assert.equal(result.ok, false);
        if (!result.ok) assert.equal(result.status, 403);
        assert.equal(sent.length, 0);
    });

    test("verifies Turnstile token with Cloudflare siteverify when configured", async () => {
        const realFetch = globalThis.fetch;
        let seenBody = "";
        globalThis.fetch = async (input, init) => {
            assert.equal(String(input), "https://challenges.cloudflare.com/turnstile/v0/siteverify");
            seenBody = String(init?.body || "");
            const valid = seenBody.includes("response=good-token");
            return new Response(JSON.stringify({ success: valid }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            });
        };
        try {
            const { env, sent } = makeEnv({ TURNSTILE_SECRET_KEY: "test-secret" });
            const bad = await sendContactMessage(
                env,
                { ...VALID, turnstileToken: "bad-token" },
                { clientIp: "198.51.100.21" },
            );
            assert.equal(bad.ok, false);
            if (!bad.ok) assert.equal(bad.status, 403);
            assert.equal(sent.length, 0);

            const good = await sendContactMessage(
                env,
                { ...VALID, turnstileToken: "good-token" },
                { clientIp: "198.51.100.22" },
            );
            assert.equal(good.ok, true);
            assert.equal(sent.length, 1);
            assert.ok(seenBody.includes("secret=test-secret"));
            assert.ok(seenBody.includes("remoteip=198.51.100.22"));
        } finally {
            globalThis.fetch = realFetch;
        }
    });
});

describe("contact request guards", () => {
    test("requires application/json content type", () => {
        const result = isAllowedContactRequest({
            contentType: "text/plain",
            origin: "https://sagorislam.dev",
            host: "sagorislam.dev",
        });
        assert.equal(result.ok, false);
        if (!result.ok) assert.equal(result.status, 415);
    });

    test("blocks cross-origin requests", () => {
        const result = isAllowedContactRequest({
            contentType: "application/json; charset=utf-8",
            origin: "https://evil.example",
            host: "sagorislam.dev",
        });
        assert.equal(result.ok, false);
        if (!result.ok) assert.equal(result.status, 403);
    });

    test("allows same-origin json requests", () => {
        const result = isAllowedContactRequest({
            contentType: "application/json",
            origin: "https://sagorislam.dev",
            host: "sagorislam.dev",
        });
        assert.equal(result.ok, true);
    });

    test("rejects oversized request bodies with 413 and empty bodies with 400", async () => {
        const huge = new Request("https://sagorislam.dev/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: "x".repeat(40_000) }),
        });
        const tooBig = await readLimitedJson(huge);
        assert.equal(tooBig.ok, false);
        if (!tooBig.ok) assert.equal(tooBig.status, 413);

        const empty = new Request("https://sagorislam.dev/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "",
        });
        const missing = await readLimitedJson(empty);
        assert.equal(missing.ok, false);
        if (!missing.ok) assert.equal(missing.status, 400);
    });
});
