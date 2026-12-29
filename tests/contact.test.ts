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

describe("sendContactMessage", () => {
    test("rejects null, primitive, and array payloads with 400", async () => {
        const { env, sent } = makeEnv();
        for (const bad of [null, "hello", 42, []]) {
            const result = await sendContactMessage(
                env,
                bad as unknown as typeof VALID,
                { clientIp: "198.51.100.1" },
            );
            assert.equal(result.ok, false);
            if (!result.ok) assert.equal(result.status, 400);
        }
        assert.equal(sent.length, 0);
    });

    test("rejects non-string field values with 400", async () => {
        const { env, sent } = makeEnv();
        const result = await sendContactMessage(
            env,
            { ...VALID, name: 123 } as unknown as typeof VALID,
            { clientIp: "198.51.100.2" },
        );
        assert.equal(result.ok, false);
        if (!result.ok) assert.equal(result.status, 400);
        assert.equal(sent.length, 0);
    });

    test("rejects oversized fields with 400", async () => {
        const { env, sent } = makeEnv();
        const cases = [
            { ...VALID, name: "a".repeat(121) },
            { ...VALID, email: `${"a".repeat(250)}@b.co` },
            { ...VALID, subject: "s".repeat(201) },
            { ...VALID, message: "m".repeat(5001) },
        ];
        for (const payload of cases) {
            const result = await sendContactMessage(env, payload, {
                clientIp: "198.51.100.3",
            });
            assert.equal(result.ok, false);
            if (!result.ok) assert.equal(result.status, 400);
        }
        assert.equal(sent.length, 0);
    });

    test("rejects CR/LF characters in email and subject", async () => {
        const { env, sent } = makeEnv();
        const cases = [
            { ...VALID, subject: "Hi\r\nBcc: evil@example.com" },
            { ...VALID, email: "amin@example.com\nX-Test: 1" },
        ];
        for (const payload of cases) {
            const result = await sendContactMessage(env, payload, {
                clientIp: "198.51.100.4",
            });
            assert.equal(result.ok, false);
            if (!result.ok) assert.equal(result.status, 400);
        }
        assert.equal(sent.length, 0);
    });

    test("rejects mailto query/fragment injection characters in email", async () => {
        const { env, sent } = makeEnv();
        for (const badEmail of [
            "a?bcc=evil@x.com&body=hi@example.com",
            "a#frag@example.com",
            "a%3fbcc=evil@example.com",
        ]) {
            const result = await sendContactMessage(
                env,
                { ...VALID, email: badEmail },
                { clientIp: "198.51.100.8" },
            );
            assert.equal(result.ok, false);
            if (!result.ok) assert.equal(result.status, 400);
        }
        assert.equal(sent.length, 0);
    });

    test("encodes email address inside mailto reply link", () => {
        const html = generateEmailHtml({
            ...VALID,
            email: "a?bcc=evil@x.com@example.com",
        });
        assert.ok(html.includes("href=\"mailto:a%3Fbcc%3Devil%40x.com%40example.com?subject="));
    });

    test("silently drops honeypot submissions without sending email", async () => {
        const { env, sent } = makeEnv();
        const result = await sendContactMessage(
            env,
            { ...VALID, website: "https://spam.example" } as typeof VALID & { website: string },
            { clientIp: "198.51.100.5" },
        );
        assert.equal(result.ok, true);
        assert.equal(sent.length, 0);
    });

    test("rate limits bursts from the same IP with 429", async () => {
        const { env, sent } = makeEnv();
        for (let i = 0; i < 5; i += 1) {
            const result = await sendContactMessage(env, VALID, {
                clientIp: "198.51.100.6",
            });
            assert.equal(result.ok, true);
        }
        const blocked = await sendContactMessage(env, VALID, {
            clientIp: "198.51.100.6",
        });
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
        const { env } = makeEnv({
            EMAIL: {
                async send() {
                    throw new Error("Sensitive upstream token error");
                },
            },
        });
        const result = await sendContactMessage(env, VALID, {
            clientIp: "198.51.100.9",
        });
        assert.equal(result.ok, false);
        if (!result.ok) {
            assert.equal(result.status, 500);
            assert.equal(result.details, undefined);
        }
    });

    test("sends valid messages with replyTo and subject prefix", async () => {
        const { env, sent } = makeEnv();
        const result = await sendContactMessage(env, VALID, {
            clientIp: "198.51.100.7",
        });
        assert.equal(result.ok, true);
        assert.equal(sent.length, 1);
        assert.equal(sent[0].subject, "[Portfolio] Hello");
        assert.deepEqual(sent[0].replyTo, { email: "amin@example.com", name: "Amin" });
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
