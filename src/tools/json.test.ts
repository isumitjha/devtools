import { describe, expect, it } from "vitest";
import { formatJson } from "./json";

const format = (input: string, indent = "  ") => {
    const result = formatJson(input, indent);
    if (!result.ok) throw new Error(`unexpected error: ${result.message}`);
    return result.text;
};

const error = (input: string) => {
    const result = formatJson(input, "  ");
    if (result.ok) throw new Error(`expected an error for ${JSON.stringify(input)}`);
    return result;
};

const sample =
    '{"name":"devtools","tags":["json", "jwt"],"nested":{"empty":{},"list":[],"n":null},"ok":true,"s":"a\\"b\\n"}';

describe("formatJson", () => {
    it("indents like JSON.stringify", () => {
        expect(format(sample)).toBe(JSON.stringify(JSON.parse(sample), null, 2));
        expect(format(sample, "\t")).toBe(JSON.stringify(JSON.parse(sample), null, "\t"));
    });

    it("minifies with an empty indent", () => {
        expect(format(sample, "")).toBe(JSON.stringify(JSON.parse(sample)));
    });

    it("keeps numbers exactly as written", () => {
        const text = format('{"id": 12345678901234567890, "price": 1.10, "big": 1E400}', "");
        expect(text).toBe('{"id":12345678901234567890,"price":1.10,"big":1E400}');
        expect(JSON.stringify(JSON.parse(text))).toContain("12345678901234567000");
    });

    it("keeps string escapes and key order as written", () => {
        expect(format('{"b": "caf\\u00e9", "a": 1, "1": 2}', "")).toBe(
            '{"b":"caf\\u00e9","a":1,"1":2}',
        );
    });

    it("handles deep nesting and escape-heavy strings without overflowing the stack", () => {
        const deep = `${"[".repeat(100_000)}${"]".repeat(100_000)}`;
        expect(format(deep, "")).toBe(deep);
        const escapes = JSON.stringify(['say "hi"\n'.repeat(500_000)]);
        expect(format(escapes, "")).toBe(escapes);
    });

    it("asks for Minified instead of indenting nesting too deep to show", () => {
        const deep = `${"[".repeat(16_384)}${"]".repeat(16_384)}`;
        for (const indent of ["  ", "    ", "\t"]) {
            expect(formatJson(deep, indent)).toMatchObject({
                ok: false,
                message: "This is nested too deeply to indent; choose Minified to format it",
                line: 1,
            });
        }
        expect(format(deep, "")).toBe(deep);
        const nested = `${"[".repeat(1000)}1${"]".repeat(1000)}`;
        expect(JSON.parse(format(nested))).toEqual(JSON.parse(nested));
    });

    it.each([
        "0",
        "-0.5e+10",
        '"plain"',
        "true",
        "false",
        "null",
        " [ ] ",
        "\t{ }\r\n",
        '{"a":{"b":[1,{"c":[]}]}}',
        '"\\ud800 lone surrogate"',
        '"\\u0041\\/\\\\\\b\\f\\n\\r\\t"',
        '["é", "😀", "\\u00e9"]',
    ])("accepts %j like JSON.parse does", (input) => {
        expect(JSON.parse(format(input))).toEqual(JSON.parse(input));
    });

    it.each([
        "",
        "   ",
        "{",
        "[1,]",
        '{"a":1,}',
        "{a:1}",
        "{'a':1}",
        "01",
        "1.",
        ".5",
        "+1",
        "-",
        "NaN",
        "Infinity",
        "tru",
        "nulll",
        '"open',
        '"\\x"',
        '"\\u12G4"',
        '"tab\there"',
        '"line\nbreak"',
        "[1 2]",
        '{"a" 1}',
        '{"a":1 "b":2}',
        "[1]]",
        "﻿{}",
        "1 2",
        '{"a":1}x',
        "]",
    ])("rejects %j like JSON.parse does", (input) => {
        expect(() => JSON.parse(input)).toThrow();
        expect(formatJson(input, "  ").ok).toBe(false);
    });

    it("reports the line and column of the first error", () => {
        expect(error('{\n  "a": 1,\n}')).toEqual({
            ok: false,
            message: "Expected a property name in double quotes",
            offset: 12,
            line: 3,
            column: 1,
        });
        expect(error("[1, 2")).toMatchObject({
            message: "Expected ',' or ']'",
            line: 1,
            column: 6,
        });
        expect(error('{"a": 1}\n,')).toMatchObject({ line: 2, column: 1 });
    });

    it("explains string errors at the offending character", () => {
        expect(error('["ok", "no\nbreak"]')).toMatchObject({
            message: "Line breaks and other control characters must be escaped in strings",
            line: 1,
            column: 11,
        });
        expect(error('{"a": "\\q"}')).toMatchObject({
            message: "Invalid escape sequence",
            column: 8,
        });
        expect(error('{"a": "open}')).toMatchObject({ message: "Unterminated string", column: 7 });
    });
});
