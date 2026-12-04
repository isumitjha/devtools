import { describe, expect, it } from "vitest";
import { formatInZone, parseTimestamp, timeZones } from "./timestamp";

const NEW_YEAR = "2026-01-01T00:00:00.000Z";

describe("parseTimestamp", () => {
    it.each([
        ["1767225600", "seconds", NEW_YEAR],
        [" 1767225600\n", "seconds", NEW_YEAR],
        ["1767225600.123", "seconds", "2026-01-01T00:00:00.123Z"],
        ["1767225600123", "milliseconds", "2026-01-01T00:00:00.123Z"],
        ["1767225600123456", "microseconds", "2026-01-01T00:00:00.123Z"],
        ["1767225600123456789", "nanoseconds", "2026-01-01T00:00:00.123Z"],
        ["1767225600.9996", "seconds", "2026-01-01T00:00:00.999Z"],
        ["1.005", "seconds", "1970-01-01T00:00:01.005Z"],
        ["-0.0005", "seconds", "1969-12-31T23:59:59.999Z"],
        ["1767225600123999", "microseconds", "2026-01-01T00:00:00.123Z"],
        ["1767225600124000000", "nanoseconds", "2026-01-01T00:00:00.124Z"],
        ["1767225600999999999", "nanoseconds", "2026-01-01T00:00:00.999Z"],
        ["2024-02-29", "ISO 8601 date", "2024-02-29T00:00:00.000Z"],
        ["0", "seconds", "1970-01-01T00:00:00.000Z"],
        ["-86400", "seconds", "1969-12-31T00:00:00.000Z"],
        ["2026-01-01", "ISO 8601 date", NEW_YEAR],
        ["2026-01-01T05:30:00+05:30", "ISO 8601 date", NEW_YEAR],
        ["2026-01-01 00:00:00.000Z", "ISO 8601 date", NEW_YEAR],
    ])("reads %j as %s", (input, unit, iso) => {
        const result = parseTimestamp(input);
        expect(result).toMatchObject({ ok: true, unit });
        expect(result.ok && result.date.toISOString()).toBe(iso);
    });

    it("reads a date and time without an offset as local time", () => {
        const result = parseTimestamp("2026-07-01T12:00");
        expect(result.ok && result.date.getTime()).toBe(new Date(2026, 6, 1, 12).getTime());
    });

    it.each(["", "soon", "1e10", "12:00", "01/02/2026", "2026-1-1"])("rejects %j", (input) => {
        expect(parseTimestamp(input)).toMatchObject({ ok: false, message: /Unix timestamp/ });
    });

    it.each(["2026-13-01", "2026-00-10", "2026-02-29", "2026-02-30T12:00:00Z", "2026-04-31 08:00"])(
        "rejects %j, a date that does not exist",
        (input) => {
            expect(parseTimestamp(input)).toMatchObject({ ok: false, message: /not a valid date/ });
        },
    );

    it("rejects timestamps that are out of range", () => {
        expect(parseTimestamp("1".padEnd(30, "0"))).toMatchObject({
            ok: false,
            message: /out of range/,
        });
    });
});

describe("time zones", () => {
    it("lists UTC and the local zone first, then the others, each once", () => {
        const zones = timeZones("Asia/Kolkata");
        expect(zones.slice(0, 2)).toEqual(["UTC", "Asia/Kolkata"]);
        expect(zones).toContain("Europe/Berlin");
        expect(new Set(zones).size).toBe(zones.length);
        expect(timeZones("UTC")[1]).not.toBe("UTC");
    });

    it("formats a date in the chosen zone", () => {
        const date = new Date(NEW_YEAR);
        expect(formatInZone(date, "Asia/Kolkata", "en-US")).toMatch(/January 1, 2026.*5:30:00 AM/);
        expect(formatInZone(date, "America/New_York", "en-US")).toMatch(
            /December 31, 2025.*7:00:00 PM/,
        );
    });
});
