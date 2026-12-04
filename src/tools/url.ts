export type UrlResult = { ok: true; text: string } | { ok: false; message: string };

/** Percent-encodes text for use as a query value or path segment, like encodeURIComponent. */
export function encodeUrlComponent(text: string): UrlResult {
    try {
        return { ok: true, text: encodeURIComponent(text) };
    } catch {
        // Only a lone UTF-16 surrogate, half of an emoji for example, makes encoding fail.
        return {
            ok: false,
            message: "The text contains half of a character and cannot be encoded.",
        };
    }
}

/** Reverses percent-encoding such as `%20` and `%C3%A9`. A `+` is left as it is. */
export function decodeUrlComponent(text: string): UrlResult {
    try {
        return { ok: true, text: decodeURIComponent(text) };
    } catch {
        const bad = text.search(/%(?![0-9a-f]{2})/i);
        return {
            ok: false,
            message:
                bad >= 0
                    ? `The % at character ${bad + 1} is not followed by two hex digits.`
                    : "The %-encoded bytes are not valid UTF-8.",
        };
    }
}

export type ParametersResult =
    | { ok: true; params: [string, string][] }
    | { ok: false; message: string };

const afterQuestionMark = (text: string) => /\?(.*)/s.exec(text)?.[1] ?? "";

/**
 * The decoded name and value pairs of a query string, in order and including repeated names. A
 * name without `=` has an empty value, and `+` means a space, as in form submissions.
 *
 * In a URL or a path that is the query after `?`, plus the fragment when it holds name=value pairs,
 * as OAuth implicit-flow callbacks (`#access_token=…`) do, or the query of a hash-based route
 * (`#/users?id=7`). Any other input is read as a bare query string.
 */
export function queryParameters(input: string): ParametersResult {
    const text = input.trim();
    let query = text;
    if (/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(text)) {
        const [address = "", fragment = ""] = text.split(/#(.*)/s);
        const pairs = /^[^=&/?]+=/.test(fragment) ? fragment : afterQuestionMark(fragment);
        query = [afterQuestionMark(address), pairs].filter(Boolean).join("&");
    }
    const params = [...new URLSearchParams(query)];
    // URLSearchParams turns bytes that are not UTF-8 into U+FFFD; report them, as decoding does.
    if (!query.includes("\ufffd") && params.some((pair) => pair.join("").includes("\ufffd"))) {
        return { ok: false, message: "The %-encoded bytes are not valid UTF-8." };
    }
    return { ok: true, params };
}
