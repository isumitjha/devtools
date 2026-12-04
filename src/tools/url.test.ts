import { describe, expect, it } from "vitest";
import { decodeUrlComponent, encodeUrlComponent, queryParameters } from "./url";

describe("encodeUrlComponent", () => {
    it("escapes everything that has a meaning in a URL, as UTF-8", () => {
        expect(encodeUrlComponent("a b&c=d/é?#+")).toEqual({
            ok: true,
            text: "a%20b%26c%3Dd%2F%C3%A9%3F%23%2B",
        });
        expect(encodeUrlComponent("-_.!~*'()")).toEqual({ ok: true, text: "-_.!~*'()" });
    });

    it("reports text it cannot encode instead of throwing", () => {
        expect(encodeUrlComponent("broken \ud83d")).toMatchObject({ ok: false });
    });
});

describe("decodeUrlComponent", () => {
    it.each([
        ["a%20b%26c%3Dd%2F%C3%A9", "a b&c=d/é"],
        ["100%25", "100%"],
        ["%F0%9F%98%80", "😀"],
        ["a+b", "a+b"],
        ["plain", "plain"],
    ])("decodes %j", (input, text) => {
        expect(decodeUrlComponent(input)).toEqual({ ok: true, text });
    });

    it("reverses encodeUrlComponent", () => {
        const text = "q=x&y=1/2?#[]@!$'()*+,; é 😀 \n";
        const encoded = encodeUrlComponent(text);
        expect(encoded.ok && decodeUrlComponent(encoded.text)).toEqual({ ok: true, text });
    });

    it.each([
        ["50%", "The % at character 3 is not followed by two hex digits."],
        ["a%zzb", "The % at character 2 is not followed by two hex digits."],
        ["%C3", "The %-encoded bytes are not valid UTF-8."],
        ["%FF%FE", "The %-encoded bytes are not valid UTF-8."],
    ])("explains what is wrong with %j", (input, message) => {
        expect(decodeUrlComponent(input)).toEqual({ ok: false, message });
    });
});

describe("queryParameters", () => {
    const params = (input: string) => {
        const result = queryParameters(input);
        if (!result.ok) throw new Error(`unexpected error: ${result.message}`);
        return result.params;
    };

    it("decodes every parameter of a URL in order, keeping repeats and empty values", () => {
        expect(
            params(
                "https://example.com/search?q=caf%C3%A9+au+lait&tag=a&tag=b&empty=&flag#results",
            ),
        ).toEqual([
            ["q", "café au lait"],
            ["tag", "a"],
            ["tag", "b"],
            ["empty", ""],
            ["flag", ""],
        ]);
    });

    it.each([
        [
            "/api/items?page=2&sort=-created",
            [
                ["page", "2"],
                ["sort", "-created"],
            ],
        ],
        ["?a=1", [["a", "1"]]],
        [
            "  a=1&b=%2B\n",
            [
                ["a", "1"],
                ["b", "+"],
            ],
        ],
        [
            "debug&verbose",
            [
                ["debug", ""],
                ["verbose", ""],
            ],
        ],
        ["https://app.example.com/#/users?id=7", [["id", "7"]]],
        [
            "https://example.com/callback#access_token=abc&state=xyz",
            [
                ["access_token", "abc"],
                ["state", "xyz"],
            ],
        ],
        [
            "https://example.com/callback?lang=en#access_token=abc",
            [
                ["lang", "en"],
                ["access_token", "abc"],
            ],
        ],
        ["https://example.com/a=b", []],
        ["https://example.com/path", []],
        ["", []],
    ])("reads %j", (input, expected) => {
        expect(params(input)).toEqual(expected);
    });

    it("reports bytes that are not UTF-8, as decoding does", () => {
        expect(queryParameters("https://example.com/?q=%FF")).toEqual(decodeUrlComponent("%FF"));
        expect(params("?q=\ufffd")).toEqual([["q", "\ufffd"]]);
    });
});
