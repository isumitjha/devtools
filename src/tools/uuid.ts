export type Version = "4" | "7";

const randomHex = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, "0"),
    ).join("");

/** Adds the dashes to 32 hex digits and sets the version and RFC 9562 variant bits. */
function format(hex: string, version: Version): string {
    const variant = "89ab".charAt(Number.parseInt(hex.charAt(16), 16) & 3);
    return [
        hex.slice(0, 8),
        hex.slice(8, 12),
        version + hex.slice(13, 16),
        variant + hex.slice(17, 20),
        hex.slice(20, 32),
    ].join("-");
}

/** A UUID made of 122 random bits. */
export function uuidV4(random = randomHex()): string {
    return format(random, "4");
}

/**
 * A UUID that starts with the Unix time in milliseconds followed by 74 random bits, so UUIDs
 * sort by the millisecond they were made in.
 */
export function uuidV7(now = Date.now(), random = randomHex()): string {
    return format(now.toString(16).padStart(12, "0") + random.slice(12), "7");
}

export function generateUuids(version: Version, count: number): string[] {
    const ids = Array.from({ length: count }, () => (version === "4" ? uuidV4() : uuidV7()));
    // Version 7 IDs made in the same millisecond differ only in their random bits; sort the batch
    // so it is in order all the same.
    return version === "7" ? ids.sort() : ids;
}
