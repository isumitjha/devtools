export const ALGORITHMS = ["SHA-1", "SHA-256", "SHA-512"] as const;

export type Algorithm = (typeof ALGORITHMS)[number];

/** Lowercase hex digest of the text's UTF-8 bytes, computed with the browser's Web Crypto API. */
export async function digestHex(algorithm: Algorithm, text: string): Promise<string> {
    const data = new TextEncoder().encode(text);
    const digest = new Uint8Array(await crypto.subtle.digest(algorithm, data));
    return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
