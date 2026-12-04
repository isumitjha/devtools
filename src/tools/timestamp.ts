export type TimestampResult =
    | { ok: true; date: Date; unit: string }
    | { ok: false; message: string };

const NUMBER = /^(-?\d+)(?:\.(\d+))?$/;
// ISO 8601 as every browser parses it: a date, optionally with a time and an offset.
const ISO_DATE =
    /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/i;

// The unit is told apart by size: 1e11 seconds is the year 5138, but 1e11 milliseconds is
// March 1973, so each unit takes over where the previous one stops being plausible.
function unitOf(value: number): [unit: string, exponent: number] {
    const size = Math.abs(value);
    if (size < 1e11) return ["seconds", 3];
    if (size < 1e14) return ["milliseconds", 0];
    if (size < 1e17) return ["microseconds", -3];
    return ["nanoseconds", -6];
}

/**
 * The number `whole.fraction` times 10^exponent, rounded down. The digits are scaled as integers:
 * in floating point 1.005 * 1000 is 1004.999…, and nanosecond values lose their last digits.
 */
function scale(whole: string, fraction: string, exponent: number): number {
    const digits = BigInt(whole + fraction);
    const power = exponent - fraction.length;
    if (power >= 0) return Number(digits * 10n ** BigInt(power));
    const divisor = 10n ** BigInt(-power);
    // BigInt division rounds towards zero; negative values must round down too.
    const quotient = digits / divisor;
    return Number(digits % divisor < 0n ? quotient - 1n : quotient);
}

const INVALID = { ok: false, message: "This is not a valid date, or it is out of range." } as const;

/**
 * Reads a Unix timestamp in seconds, milliseconds, microseconds or nanoseconds, or an ISO 8601
 * date. A date on its own is midnight UTC; a date and time without an offset is local time.
 */
export function parseTimestamp(input: string): TimestampResult {
    const text = input.trim();
    let unit = "ISO 8601 date";
    let date: Date;
    const number = NUMBER.exec(text);
    if (number) {
        const [, whole = "", fraction = ""] = number;
        const [numberUnit, exponent] = unitOf(Number(text));
        unit = numberUnit;
        date = new Date(scale(whole, fraction, exponent));
    } else if (ISO_DATE.test(text)) {
        // Browsers roll a day the month does not have over into the next month, reading
        // 2026-02-30 as March 2, so check that the day exists.
        const [year = 0, month = 0, day = 0] = text.slice(0, 10).split("-").map(Number);
        const check = new Date(0);
        check.setUTCFullYear(year, month - 1, day);
        if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return INVALID;
        date = new Date(text.replace(" ", "T"));
    } else {
        return {
            ok: false,
            message: "Enter a Unix timestamp or an ISO 8601 date such as 2026-01-31T09:30:00Z.",
        };
    }
    return Number.isNaN(date.getTime()) ? INVALID : { ok: true, date, unit };
}

/**
 * UTC and the local zone first, then every IANA zone the browser knows. The local zone is added
 * explicitly because browsers may report it under a name their list does not use, such as
 * Asia/Kolkata for Asia/Calcutta.
 */
export function timeZones(local: string): string[] {
    return [...new Set(["UTC", local, ...Intl.supportedValuesOf("timeZone")])];
}

export function formatInZone(date: Date, timeZone: string, locale?: string): string {
    return date.toLocaleString(locale, { timeZone, dateStyle: "full", timeStyle: "long" });
}
