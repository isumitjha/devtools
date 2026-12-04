import { useEffect, useRef, useSyncExternalStore } from "react";
import { Base64Tool } from "./tools/Base64Tool";
import { HashTool } from "./tools/HashTool";
import { JsonTool } from "./tools/JsonTool";
import { JwtTool } from "./tools/JwtTool";
import { TimestampTool } from "./tools/TimestampTool";
import { UrlTool } from "./tools/UrlTool";
import { UuidTool } from "./tools/UuidTool";
import { ErrorBoundary } from "./ui";

const REPOSITORY = "https://github.com/isumitjha/devtools";

const TOOLS = [
    {
        id: "json",
        name: "JSON",
        title: "JSON formatter",
        summary:
            "Format, minify and validate JSON. Numbers, escapes and key order are kept exactly as written.",
        Tool: JsonTool,
    },
    {
        id: "jwt",
        name: "JWT",
        title: "JWT decoder",
        summary: "Read the header and payload of a JSON Web Token and see when it expires.",
        Tool: JwtTool,
    },
    {
        id: "base64",
        name: "Base64",
        title: "Base64",
        summary:
            "Encode text as Base64 or Base64URL, or decode it back. Text is read and written as UTF-8.",
        Tool: Base64Tool,
    },
    {
        id: "hash",
        name: "Hash",
        title: "Hashes",
        summary:
            "SHA-1, SHA-256 and SHA-512 digests of text, computed by your browser's Web Crypto API.",
        Tool: HashTool,
    },
    {
        id: "timestamp",
        name: "Timestamp",
        title: "Timestamp converter",
        summary: "Convert Unix timestamps and ISO 8601 dates, and see them in any time zone.",
        Tool: TimestampTool,
    },
    {
        id: "url",
        name: "URL",
        title: "URL encoding",
        summary: "Percent-encode or decode text, and list the parameters of a URL's query string.",
        Tool: UrlTool,
    },
    {
        id: "uuid",
        name: "UUID",
        title: "UUID generator",
        summary: "Generate random version 4 UUIDs or time-ordered version 7 UUIDs.",
        Tool: UuidTool,
    },
] as const;

const subscribe = (onChange: () => void) => {
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
};

export function App() {
    const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1));
    const active = TOOLS.find((tool) => tool.id === hash) ?? TOOLS[0];
    const shown = useRef(active.id);

    useEffect(() => {
        document.title = `${active.title} · devtools`;
        // Move focus to the new tool so keyboard and screen reader users land on it.
        if (shown.current !== active.id) {
            shown.current = active.id;
            document.getElementById(`${active.id}-title`)?.focus();
        }
    }, [active]);

    return (
        <>
            <header className="site-header">
                <div className="container header-content">
                    <p className="brand">
                        <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
                            <rect width="32" height="32" rx="7" className="logo-bg" />
                            <path
                                d="M12.5 9.5 7 16l5.5 6.5M19.5 9.5 25 16l-5.5 6.5"
                                className="logo-mark"
                            />
                        </svg>
                        devtools
                    </p>
                    <p className="tagline">
                        Runs entirely in your browser. Nothing you paste leaves this page.
                    </p>
                </div>
            </header>
            <div className="container layout">
                <nav aria-label="Tools">
                    <ul>
                        {TOOLS.map((tool) => (
                            <li key={tool.id}>
                                <a
                                    href={`#${tool.id}`}
                                    aria-current={tool.id === active.id ? "page" : undefined}
                                >
                                    {tool.name}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <main>
                    {/* Every tool stays mounted, so switching tools keeps what you typed in memory. */}
                    {TOOLS.map(({ id, title, summary, Tool }) => (
                        <section key={id} aria-labelledby={`${id}-title`} hidden={id !== active.id}>
                            <h2 id={`${id}-title`} tabIndex={-1}>
                                {title}
                            </h2>
                            <p className="summary">{summary}</p>
                            <ErrorBoundary>
                                <Tool />
                            </ErrorBoundary>
                        </section>
                    ))}
                </main>
            </div>
            <footer className="container site-footer">
                <p>
                    This page's code makes no network requests and saves nothing in your browser.
                    Its Content-Security-Policy also blocks connections, workers, form submissions
                    and files from other sites; it cannot stop browser extensions, WebRTC or
                    requests to this site itself.{" "}
                    <a href={`${REPOSITORY}#your-input-stays-in-your-browser`}>
                        What is covered and how to check
                    </a>
                </p>
                <p>
                    <a href={REPOSITORY}>Source code</a> · MIT License
                </p>
            </footer>
        </>
    );
}
