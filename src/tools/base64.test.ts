import { describe, expect, it } from "vitest";
import { decodeBase64, encodeBase64 } from "./base64";

describe("encodeBase64", () => {
    it("encodes the UTF-8 bytes of the text", () => {
        expect(encodeBase64("héllo wörld", false)).toBe("aMOpbGxvIHfDtnJsZA==");
        expect(encodeBase64("😀", false)).toBe("8J+YgA==");
        expect(encodeBase64("", false)).toBe("");
    });

    it("uses the URL-safe alphabet without padding for Base64URL", () => {
        expect(encodeBase64("subjects?_d", false)).toBe("c3ViamVjdHM/X2Q=");
        expect(encodeBase64("subjects?_d", true)).toBe("c3ViamVjdHM_X2Q");
        expect(encodeBase64("😀", true)).toBe("8J-YgA");
    });
});

describe("decodeBase64", () => {
    it.each([
        ["aMOpbGxvIHfDtnJsZA==", "héllo wörld"],
        ["aMOpbGxvIHfDtnJsZA", "héllo wörld"],
        ["aMOp\nbGxv IHfD\r\ntnJsZA==", "héllo wörld"],
        ["c3ViamVjdHM/X2Q=", "subjects?_d"],
        ["c3ViamVjdHM_X2Q", "subjects?_d"],
        ["8J+YgA==", "😀"],
        ["77u/aGk=", "\ufeffhi"],
        ["", ""],
    ])("decodes %j", (input, text) => {
        expect(decodeBase64(input)).toEqual({ ok: true, text });
    });

    it.each(["abc$", "a", "aGk=aGk=", "a==="])("rejects %j", (input) => {
        expect(decodeBase64(input)).toEqual({
            ok: false,
            message: "This is not valid Base64 or Base64URL.",
        });
    });

    it("rejects bytes that are not UTF-8 text", () => {
        expect(decodeBase64("//4=")).toMatchObject({
            ok: false,
            message: expect.stringMatching(/UTF-8/),
        });
    });

    it("round-trips any text through both alphabets", () => {
        const text = "line 1\nline 2\t€ 𝄞 \u0000 end";
        for (const urlSafe of [false, true]) {
            expect(decodeBase64(encodeBase64(text, urlSafe))).toEqual({ ok: true, text });
        }
    });
});
