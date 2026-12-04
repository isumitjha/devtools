import { describe, expect, it } from "vitest";
import { relativeTime } from "./time";

const now = new Date("2026-03-01T12:00:00Z");
const after = (seconds: number) => new Date(now.getTime() + seconds * 1000);

describe("relativeTime", () => {
    it.each([
        [45, "in 45 seconds"],
        [-100, "2 minutes ago"],
        [3 * 3600, "in 3 hours"],
        [-2 * 86400, "2 days ago"],
        [-30 * 3600, "1 day ago"],
        [15 * 86400, "in 2 weeks"],
        [-400 * 86400, "1 year ago"],
    ])("%i seconds is %j", (seconds, text) => {
        expect(relativeTime(after(seconds), now, "en")).toBe(text);
    });
});
