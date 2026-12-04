export type JsonResult =
    | { ok: true; text: string }
    | { ok: false; message: string; offset: number; line: number; column: number };

const WHITESPACE = /[ \t\n\r]*/y;
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const LITERAL = /true|false|null/y;
// biome-ignore lint/suspicious/noControlCharactersInRegex: JSON strings must not contain raw control characters
const PLAIN_TEXT = /[^"\\\u0000-\u001f]*/y;
const ESCAPE = /\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/y;
// Indentation grows with the square of the nesting depth: 16,384 nested arrays indented with two
// spaces need over 500 million characters, more than a browser can hold in one string, so stop
// well before that.
const MAX_INDENTATION = 2 ** 27;

/**
 * Re-indents JSON text, or reports where its first syntax error is.
 *
 * This works on the text instead of going through JSON.parse and JSON.stringify, so numbers
 * and strings are copied exactly as written (JSON.parse rounds integers above 2^53, such as
 * 64-bit IDs) and key order is kept. It also reports the same error position in every
 * browser; JSON.parse messages differ between engines and some have no position at all.
 *
 * `indent` is the text for one level of indentation; an empty string minifies.
 */
export function formatJson(input: string, indent: string): JsonResult {
    const out: string[] = [];
    const closers: string[] = [];
    let i = 0;
    let expect: "value" | "key" | "colon" | "next" = "value";
    let justOpened = false;
    let indentation = 0;

    const match = (pattern: RegExp) => {
        pattern.lastIndex = i;
        return pattern.test(input) ? pattern.lastIndex : -1;
    };
    const newline = () => {
        indentation += indent.length * closers.length;
        return indent ? `\n${indent.repeat(closers.length)}` : "";
    };
    const fail = (message: string, offset = i): JsonResult => {
        const before = input.slice(0, offset);
        const line = before.split("\n").length;
        return { ok: false, message, offset, line, column: offset - before.lastIndexOf("\n") };
    };
    // Copies the string starting at `i` to the output.
    const string = (): JsonResult | undefined => {
        const start = i;
        i += 1;
        // Plain runs and escapes are matched separately: one regex for the whole string
        // overflows the regex engine's backtracking stack on strings with many escapes.
        for (i = match(PLAIN_TEXT); input[i] === "\\"; i = match(PLAIN_TEXT)) {
            const end = match(ESCAPE);
            if (end === -1) return fail("Invalid escape sequence");
            i = end;
        }
        if (input[i] === '"') {
            i += 1;
            out.push(input.slice(start, i));
            return undefined;
        }
        if (i === input.length) return fail("Unterminated string", start);
        return fail("Line breaks and other control characters must be escaped in strings");
    };

    for (;;) {
        if (indentation > MAX_INDENTATION) {
            return fail("This is nested too deeply to indent; choose Minified to format it");
        }
        i = match(WHITESPACE);
        const c = input[i];
        const closer = closers.at(-1);

        if (expect === "next") {
            if (closer === undefined) {
                return c === undefined
                    ? { ok: true, text: out.join("") }
                    : fail("Unexpected text after the end of the JSON value");
            }
            if (c === ",") {
                i += 1;
                out.push(",", newline());
                expect = closer === "}" ? "key" : "value";
            } else if (c === closer) {
                i += 1;
                closers.pop();
                out.push(newline(), c);
            } else {
                return fail(`Expected ',' or '${closer}'`);
            }
            continue;
        }

        if (c === undefined) return fail("Unexpected end of input");

        if (expect === "colon") {
            if (c !== ":") return fail("Expected ':' after the property name");
            i += 1;
            out.push(indent ? ": " : ":");
            expect = "value";
            continue;
        }

        if (justOpened) {
            justOpened = false;
            if (c === closer) {
                i += 1;
                closers.pop();
                out.push(c);
                expect = "next";
                continue;
            }
            out.push(newline());
        }

        if (expect === "key") {
            if (c !== '"') return fail("Expected a property name in double quotes");
            const error = string();
            if (error) return error;
            expect = "colon";
            continue;
        }

        if (c === "{" || c === "[") {
            i += 1;
            out.push(c);
            closers.push(c === "{" ? "}" : "]");
            justOpened = true;
            expect = c === "{" ? "key" : "value";
            continue;
        }
        if (c === '"') {
            const error = string();
            if (error) return error;
        } else {
            const end = Math.max(match(NUMBER), match(LITERAL));
            if (end === -1) return fail("Expected a value");
            out.push(input.slice(i, end));
            i = end;
        }
        expect = "next";
    }
}
