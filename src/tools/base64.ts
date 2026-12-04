export type DecodeResult = { ok: true; text: string } | { ok: false; message: string };

/** Base64 of the text's UTF-8 bytes; `urlSafe` uses the Base64URL alphabet without padding. */
export function encodeBase64(text: string, urlSafe: boolean): string {
    let binary = "";
    for (const byte of new TextEncoder().encode(text)) {
        binary += String.fromCharCode(byte);
    }
    const encoded = btoa(binary);
    return urlSafe ? encoded.replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_") : encoded;
}

/**
 * Decodes standard Base64 or Base64URL, with or without padding and line breaks, to UTF-8 text.
 */
export function decodeBase64(input: string): DecodeResult {
    let binary: string;
    try {
        // atob already skips whitespace and accepts missing padding.
        binary = atob(input.replace(/-/g, "+").replace(/_/g, "/"));
    } catch {
        return { ok: false, message: "This is not valid Base64 or Base64URL." };
    }
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    try {
        // ignoreBOM keeps a leading byte order mark instead of silently dropping it.
        const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
        return { ok: true, text };
    } catch {
        return {
            ok: false,
            message: "The decoded bytes are not UTF-8 text; it may be binary data.",
        };
    }
}
