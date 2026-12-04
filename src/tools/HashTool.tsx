import { useEffect, useState } from "react";
import { CopyButton, TextInput } from "../ui";
import { ALGORITHMS, digestHex } from "./hash";

export function HashTool() {
    const [text, setText] = useState("");
    const [hashes, setHashes] = useState<string[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        // Never show the previous text's hashes, or its error, next to the new text.
        setHashes(null);
        setError("");
        if (!text) return;
        // Digests resolve asynchronously; ignore results for text that has since changed.
        let current = true;
        Promise.all(ALGORITHMS.map((algorithm) => digestHex(algorithm, text)))
            .then((values) => current && setHashes(values))
            .catch(() => current && setError("Web Crypto is unavailable; the page needs HTTPS."));
        return () => {
            current = false;
        };
    }, [text]);

    return (
        <div className="tool">
            <TextInput
                label="Text"
                value={text}
                onChange={setText}
                placeholder="Text to hash"
                rows={6}
                invalid={Boolean(error)}
                status={error}
            />
            {text && hashes && (
                <dl className="values">
                    {ALGORITHMS.map((algorithm, index) => (
                        <div key={algorithm}>
                            <dt>
                                {algorithm}
                                <CopyButton text={hashes[index] ?? ""} what={algorithm} />
                            </dt>
                            <dd>
                                <code>{hashes[index]}</code>
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
            <p className="hint">
                The hash is of the text's UTF-8 bytes exactly as entered, including any trailing
                newline. To compare with a terminal, use{" "}
                <code>printf '%s' 'text' | shasum -a 256</code> rather than <code>echo</code>, which
                adds a newline. SHA-1 is only here for checking existing checksums: it is not
                collision-resistant.
            </p>
        </div>
    );
}
