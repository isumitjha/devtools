import { decodeBase64 } from "./base64";
import { formatJson } from "./json";

/** The time claims in the payload; null for one that is present but not a valid NumericDate. */
export type TimeClaims = Partial<Record<"iat" | "nbf" | "exp", Date | null>>;

export type JwtResult =
    | { ok: true; header: string; payload: string; times: TimeClaims }
    | { ok: false; message: string };

const fail = (message: string): JwtResult => ({ ok: false, message });

/**
 * Decodes the header and payload of a signed JWT (the three-part JWS form). The signature is
 * not checked: that needs the issuer's key, so decoding alone proves nothing about who made
 * the token or whether it was changed.
 */
export function decodeJwt(token: string): JwtResult {
    const parts = token
        .trim()
        .replace(/^Bearer\s+/i, "")
        .split(".");
    if (parts.length === 5) {
        return fail("This is an encrypted token (JWE); it cannot be read without the key.");
    }
    if (parts.length !== 3) {
        return fail(`A JWT has three parts separated by dots; this has ${parts.length}.`);
    }
    const [header, payload] = [decodePart("header", parts[0]), decodePart("payload", parts[1])];
    if (typeof header === "string") return fail(header);
    if (typeof payload === "string") return fail(payload);

    const times: TimeClaims = {};
    for (const name of ["iat", "nbf", "exp"] as const) {
        const value = payload.claims[name];
        if (value === undefined) continue;
        // A NumericDate is a number of seconds; strings, Infinity and times a Date cannot hold
        // (beyond the year 275,760) are not.
        const date = new Date(typeof value === "number" ? value * 1000 : Number.NaN);
        times[name] = Number.isNaN(date.getTime()) ? null : date;
    }
    return { ok: true, header: header.json, payload: payload.json, times };
}

function decodePart(name: string, segment = "") {
    const decoded = decodeBase64(segment);
    if (!decoded.ok) return `The ${name} is not valid Base64URL.`;
    // Indenting fails on very deeply nested JSON; show that minified instead.
    const indented = formatJson(decoded.text, "  ");
    const json = indented.ok ? indented : formatJson(decoded.text, "");
    const isObject = json.ok && decoded.text.trimStart().startsWith("{");
    if (!isObject) return `The ${name} is not a JSON object.`;
    return { json: json.text, claims: JSON.parse(decoded.text) as Record<string, unknown> };
}

/** Whether the time claims allow the token to be used at `now` (RFC 7519, no clock skew). */
export function validity(times: TimeClaims, now: Date) {
    if (times.exp === null) return "unknown";
    if (times.exp && times.exp <= now) return "expired";
    if (times.nbf && times.nbf > now) return "not-yet-valid";
    return times.exp ? "unexpired" : "no-expiry";
}
