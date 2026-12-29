import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { fetchSocialProfile } from "../functions/lib/socialProfile.ts";

const realFetch = globalThis.fetch;

afterEach(() => {
    globalThis.fetch = realFetch;
});

describe("fetchSocialProfile", () => {
    test("returns Facebook fallback profile when network fetches fail", async () => {
        globalThis.fetch = async () => {
            throw new Error("Network down");
        };

        const profile = await fetchSocialProfile("facebook");
        assert.equal(profile.network, "facebook");
        assert.equal(profile.name, "Muhammad Alamin Islam");
        assert.equal(profile.url, "https://www.facebook.com/SagorIslamOfficial");
        assert.ok(profile.avatar.length > 0);
    });

    test("returns LinkedIn fallback profile instead of empty scrape when og tags are missing", async () => {
        globalThis.fetch = async () =>
            new Response("<html><head><title>Authwall</title></head><body></body></html>", {
                status: 200,
                headers: { "Content-Type": "text/html" },
            });

        const profile = await fetchSocialProfile("linkedin");
        assert.equal(profile.network, "linkedin");
        assert.equal(profile.company, "bPlugins");
        assert.equal(profile.school, "Stamford University Bangladesh");
    });

    test("does not double-decode &amp;lt;, handles invalid code points, and parses single-quoted meta", async () => {
        globalThis.fetch = async () =>
            new Response(
                `<html><head>
                    <meta property='og:title' content='Sagor&apos;s&nbsp;Profile | LinkedIn'>
                    <meta property="og:description" content="A &amp;lt;b&amp;gt; &#99999999; · Location: Dhaka, Bangladesh">
                    <meta property='og:image' content='https://example.com/avatar.jpg'>
                </head></html>`,
                { status: 200, headers: { "Content-Type": "text/html" } },
            );

        const profile = await fetchSocialProfile("linkedin");
        assert.equal(profile.name, "Sagor's\u00a0Profile");
        assert.equal(profile.about, "A &lt;b&gt; &#99999999;");
        assert.equal(profile.location, "Dhaka, Bangladesh");
    });

    test("does not cache fallback responses and preserves banner URLs that already include a size or query", async () => {
        let calls = 0;
        globalThis.fetch = async () => {
            calls += 1;
            if (calls === 1) throw new Error("Temporary failure");
            return new Response(
                JSON.stringify({
                    code: 200,
                    user: {
                        screen_name: "DevSagorIslam",
                        name: "Sagor Live",
                        description: "Recovered bio",
                        followers: 123,
                        following: 45,
                        avatar_url: "https://example.com/a_normal.jpg",
                        banner_url: "https://pbs.twimg.com/profile_banners/1/2/1500x500",
                    },
                }),
                { status: 200, headers: { "Content-Type": "application/json" } },
            );
        };

        const first = await fetchSocialProfile("x");
        assert.equal(first.followers, null);

        const second = await fetchSocialProfile("x");
        assert.equal(second.name, "Sagor Live");
        assert.equal(second.followers, 123);
        assert.equal(second.cover, "https://pbs.twimg.com/profile_banners/1/2/1500x500");
        assert.equal(calls, 2);
    });

    test("fetches Facebook mobile and desktop in parallel and merges fields from both", async () => {
        let desktopStarted: () => void = () => {};
        const desktopSignal = new Promise<void>((resolve) => {
            desktopStarted = resolve;
        });

        globalThis.fetch = async (input) => {
            const url = String(input);
            if (url.startsWith("https://m.facebook.com/")) {
                const sawDesktop = await Promise.race([
                    desktopSignal.then(() => true),
                    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 120)),
                ]);
                if (!sawDesktop) {
                    return new Response("<html></html>", { status: 500 });
                }
                return new Response(
                    `<html><head>
                        <meta property="og:title" content="Muhammad Alamin Islam">
                        <meta property="og:image" content="https://example.com/fb-avatar.jpg">
                    </head><body>
                        <div aria-label="Stamford University Bangladesh"></div>
                    </body></html>`,
                    { status: 200, headers: { "Content-Type": "text/html" } },
                );
            }
            desktopStarted();
            return new Response(
                `<html><head></head><body>
                    <img src="https://scontent.xx.fbcdn.net/v/t39.30808-6/cover.jpg" />
                </body></html>`,
                { status: 200, headers: { "Content-Type": "text/html" } },
            );
        };

        const profile = await fetchSocialProfile("facebook");
        assert.equal(profile.name, "Muhammad Alamin Islam");
        assert.equal(profile.avatar, "https://example.com/fb-avatar.jpg");
        assert.equal(profile.education, "Stamford University Bangladesh");
        assert.equal(profile.cover, "https://scontent.xx.fbcdn.net/v/t39.30808-6/cover.jpg");
    });
});
