import { describe, expect, it } from "vitest";
import { generateUuids, uuidV4, uuidV7 } from "./uuid";

const shape = (version: string) =>
    new RegExp(`^[0-9a-f]{8}-[0-9a-f]{4}-${version}[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`);

describe("uuidV4", () => {
    it("sets the version and variant bits and keeps the rest", () => {
        expect(uuidV4("0".repeat(32))).toBe("00000000-0000-4000-8000-000000000000");
        expect(uuidV4("f".repeat(32))).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
    });

    it("is random", () => {
        const ids = generateUuids("4", 1000);
        expect(ids.every((id) => shape("4").test(id))).toBe(true);
        expect(new Set(ids).size).toBe(1000);
    });
});

describe("uuidV7", () => {
    it("matches the example in RFC 9562, appendix A.6", () => {
        const random = `${"0".repeat(12)}0cc398c4dc0c0c07398f`;
        expect(uuidV7(0x017f22e279b0, random)).toBe("017f22e2-79b0-7cc3-98c4-dc0c0c07398f");
    });

    it("starts with the current time and sorts by it", () => {
        const before = Date.now();
        const [id = ""] = generateUuids("7", 1);
        expect(shape("7").test(id)).toBe(true);
        const time = Number.parseInt(id.replace("-", "").slice(0, 12), 16);
        expect(time).toBeGreaterThanOrEqual(before);
        expect(time).toBeLessThanOrEqual(Date.now());
        expect(uuidV7(1000, "f".repeat(32)) < uuidV7(1001, "0".repeat(32))).toBe(true);
    });
});

describe("generateUuids", () => {
    it("makes the requested number of the requested version", () => {
        expect(generateUuids("7", 5)).toHaveLength(5);
        expect(generateUuids("7", 5).every((id) => shape("7").test(id))).toBe(true);
    });

    it("lists a version 7 batch in order", () => {
        const ids = generateUuids("7", 100);
        expect(ids).toEqual([...ids].sort());
    });
});
