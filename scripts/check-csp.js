// Fails the build when dist/index.html does not carry the Content-Security-Policy from
// index.html, for example because a Vite plugin removed or changed it.
import { readFileSync } from "node:fs";

const policyIn = (file) => {
    const html = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");
    const tag = /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"/.exec(html);
    // The policy only applies to the scripts and stylesheets that come after it.
    const firstResource = html.search(/<(script|link)\b/);
    return tag && (firstResource === -1 || tag.index < firstResource) ? tag[1] : undefined;
};

const expected = policyIn("index.html");
const built = policyIn("dist/index.html");
if (!expected || built !== expected) {
    console.error(
        `dist/index.html must carry the Content-Security-Policy from index.html before any script or stylesheet.\n  expected: ${expected}\n  found:    ${built}`,
    );
    process.exit(1);
}
console.log(`dist/index.html carries the Content-Security-Policy: ${built}`);
