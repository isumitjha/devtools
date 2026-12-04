import { describe, expect, it } from "vitest";
import { digestHex } from "./hash";

// Reference values from `printf '<text>' | shasum -a <bits>`.
describe("digestHex", () => {
    it.each([
        ["SHA-1", "", "da39a3ee5e6b4b0d3255bfef95601890afd80709"],
        ["SHA-1", "abc", "a9993e364706816aba3e25717850c26c9cd0d89d"],
        ["SHA-256", "", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"],
        ["SHA-256", "abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
        [
            "SHA-512",
            "abc",
            "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
        ],
    ] as const)("%s of %j", async (algorithm, text, hex) => {
        expect(await digestHex(algorithm, text)).toBe(hex);
    });

    it("hashes the UTF-8 bytes, including a trailing newline", async () => {
        expect(await digestHex("SHA-256", "héllo wörld\n")).toBe(
            "3828eeee974aa7486e7acc258e5c73a0115e168444d6688deb8d5d1306d1f57d",
        );
        expect(await digestHex("SHA-1", "héllo wörld\n")).toBe(
            "8159b29a5680ceeb0fec81b9a5dad3fce9bf0245",
        );
    });
});
