import { describe, expect, it } from "vitest";
import source from "../index.html?raw";

// A tag inside a comment does nothing, so comments must not count.
const withoutComments = (page: string) => page.replace(/<!--[\s\S]*?-->/g, "");
const POLICY = /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"/;
const policyIn = (page: string) => POLICY.exec(withoutComments(page))?.[1];
const html = withoutComments(source);
const policy = policyIn(source);
const directives = new Map(
    (policy ?? "").split(";").map((directive) => {
        const [name, ...sources] = directive.trim().split(/\s+/);
        return [name, sources.join(" ")];
    }),
);

describe("the Content-Security-Policy in index.html", () => {
    it("blocks every kind of request that could carry data out", () => {
        expect(directives.get("default-src")).toBe("'none'");
        expect(directives.get("connect-src")).toBe("'none'");
        expect(directives.get("worker-src")).toBe("'none'");
        expect(directives.get("form-action")).toBe("'none'");
        expect(directives.get("base-uri")).toBe("'none'");
    });

    it("allows only the site's own scripts, styles and images, and nothing else", () => {
        expect(directives.get("script-src")).toBe("'self'");
        expect(directives.get("style-src")).toBe("'self'");
        expect(directives.get("img-src")).toBe("'self'");
        expect([...directives.keys()].sort()).toEqual([
            "base-uri",
            "connect-src",
            "default-src",
            "form-action",
            "img-src",
            "script-src",
            "style-src",
            "worker-src",
        ]);
    });

    it("is not commented out", () => {
        expect(policy).toBeDefined();
        const commented = source.replace(
            /<meta\s+http-equiv="Content-Security-Policy"[^>]*>/,
            "<!--$&-->",
        );
        expect(policyIn(commented)).toBeUndefined();
    });

    it("comes before every script and stylesheet, so it applies to them", () => {
        expect(html.indexOf("Content-Security-Policy")).toBeLessThan(
            html.search(/<(script|link)\b/),
        );
    });

    it("needs no inline scripts or styles", () => {
        expect(html).not.toMatch(/<script(?![^>]*\ssrc=)/);
        expect(html).not.toMatch(/<style|\sstyle=/);
    });
});

const sources = import.meta.glob<string>(["./**/*.{ts,tsx}", "!./**/*.test.ts"], {
    query: "?raw",
    import: "default",
    eager: true,
});

describe("the source code", () => {
    it("is all checked", () => {
        expect(Object.keys(sources)).toContain("./main.tsx");
    });

    it.each(Object.entries(sources))("%s uses no network, storage or worker APIs", (_, code) => {
        expect(code).not.toMatch(
            /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|cookie|serviceWorker|Worker|SharedWorker|RTCPeerConnection)\b/,
        );
        // Setting an image's src sends a request, which the policy allows to the page's own origin.
        expect(code).not.toMatch(/\bImage\(/);
    });
});
