import { describe, expect, it } from "vitest";
import { encodeBase64 } from "./base64";
import { decodeJwt, validity } from "./jwt";

const part = (json: string) => encodeBase64(json, true);
const token = (payload: string, header = '{"alg":"HS256","typ":"JWT"}') =>
    `${part(header)}.${part(payload)}.c2lnbmF0dXJl`;

describe("decodeJwt", () => {
    it("decodes the header and payload as formatted JSON, keeping numbers as written", () => {
        expect(decodeJwt(token('{"sub":"42","id":12345678901234567890,"name":"Zoë"}'))).toEqual({
            ok: true,
            header: '{\n  "alg": "HS256",\n  "typ": "JWT"\n}',
            payload: '{\n  "sub": "42",\n  "id": 12345678901234567890,\n  "name": "Zoë"\n}',
            times: {},
        });
    });

    it("accepts surrounding whitespace and a Bearer prefix", () => {
        expect(decodeJwt(`  Bearer ${token("{}")}\n`).ok).toBe(true);
    });

    it("reads iat, nbf and exp as dates", () => {
        expect(decodeJwt(token('{"iat":1767225600,"exp":1767229200.5}'))).toMatchObject({
            ok: true,
            times: {
                iat: new Date("2026-01-01T00:00:00Z"),
                exp: new Date("2026-01-01T01:00:00.500Z"),
            },
        });
    });

    it.each(['"1767225600"', "1e13", "1e400", "null", "true"])(
        "marks a time claim of %s as present but not a valid NumericDate",
        (value) => {
            const result = decodeJwt(token(`{"iat":${value},"nbf":${value},"exp":${value}}`));
            expect(result).toMatchObject({ ok: true, times: { iat: null, nbf: null, exp: null } });
        },
    );

    it("shows a payload nested too deeply to indent minified", () => {
        const deep = `{"a":${"[".repeat(20_000)}${"]".repeat(20_000)}}`;
        expect(decodeJwt(token(deep))).toMatchObject({ ok: true, payload: deep, times: {} });
    });

    it.each([
        ["a.b", "A JWT has three parts separated by dots; this has 2."],
        ["a.b.c.d.e", "This is an encrypted token (JWE); it cannot be read without the key."],
        [`${part("{}")}.***.sig`, "The payload is not valid Base64URL."],
        [`${part("not json")}.${part("{}")}.sig`, "The header is not a JSON object."],
        [token("[1, 2]"), "The payload is not a JSON object."],
        [token(""), "The payload is not a JSON object."],
    ])("rejects %j", (input, message) => {
        expect(decodeJwt(input)).toEqual({ ok: false, message });
    });
});

describe("validity", () => {
    const now = new Date("2026-01-01T12:00:00Z");
    const hour = 3600_000;
    const at = (offset: number) => new Date(now.getTime() + offset);

    it("is expired from the exp time on", () => {
        expect(validity({ exp: at(-hour) }, now)).toBe("expired");
        expect(validity({ exp: now }, now)).toBe("expired");
        expect(validity({ exp: at(1) }, now)).toBe("unexpired");
    });

    it("is not yet valid before nbf", () => {
        expect(validity({ nbf: at(hour), exp: at(2 * hour) }, now)).toBe("not-yet-valid");
        expect(validity({ nbf: now, exp: at(hour) }, now)).toBe("unexpired");
    });

    it("says when there is no expiry", () => {
        expect(validity({ iat: at(-hour) }, now)).toBe("no-expiry");
    });

    it("does not guess when exp is not a valid NumericDate", () => {
        expect(validity({ exp: null }, now)).toBe("unknown");
        expect(validity({ exp: null, nbf: at(hour) }, now)).toBe("unknown");
        expect(validity({ nbf: null, exp: at(hour) }, now)).toBe("unexpired");
    });
});
