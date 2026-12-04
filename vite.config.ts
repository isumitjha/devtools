import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// The dev server injects an inline script and opens a WebSocket for hot reloading, both of
// which the Content-Security-Policy in index.html forbids. Drop the policy while developing
// only; `npm run build` and `npm run preview` keep it.
const devWithoutCsp: Plugin = {
    name: "dev-without-csp",
    apply: "serve",
    transformIndexHtml: (html) =>
        html.replace(/\s*<meta\s+http-equiv="Content-Security-Policy"[^>]*>/, ""),
};

export default defineConfig({
    base: "/devtools/",
    plugins: [react(), devWithoutCsp],
    // The polyfill is the only code in the bundle that calls fetch(). Every browser Vite targets
    // supports modulepreload natively, and the policy would block the request anyway.
    build: { modulePreload: { polyfill: false } },
});
