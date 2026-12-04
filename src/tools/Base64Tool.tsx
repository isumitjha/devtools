import { useId, useState } from "react";
import { Output, TextInput } from "../ui";
import { decodeBase64, encodeBase64 } from "./base64";

export function Base64Tool() {
    const [mode, setMode] = useState<"encode" | "decode">("encode");
    const [urlSafe, setUrlSafe] = useState(false);
    const [input, setInput] = useState("");
    const name = useId();
    const result =
        mode === "encode"
            ? { ok: true as const, text: encodeBase64(input, urlSafe) }
            : decodeBase64(input);

    return (
        <div className="tool">
            <div className="options">
                <fieldset className="choices">
                    <legend className="visually-hidden">Direction</legend>
                    <label className="choice">
                        <input
                            type="radio"
                            name={name}
                            checked={mode === "encode"}
                            onChange={() => setMode("encode")}
                        />
                        Encode
                    </label>
                    <label className="choice">
                        <input
                            type="radio"
                            name={name}
                            checked={mode === "decode"}
                            onChange={() => setMode("decode")}
                        />
                        Decode
                    </label>
                </fieldset>
                {mode === "encode" && (
                    <label className="choice">
                        <input
                            type="checkbox"
                            checked={urlSafe}
                            onChange={(event) => setUrlSafe(event.target.checked)}
                        />
                        URL-safe (Base64URL, no padding)
                    </label>
                )}
            </div>
            <div className="panes">
                <TextInput
                    label={mode === "encode" ? "Text" : "Base64"}
                    value={input}
                    onChange={setInput}
                    placeholder={
                        mode === "encode"
                            ? "Text to encode"
                            : "Standard or URL-safe Base64, padding optional"
                    }
                    invalid={!result.ok}
                    status={!result.ok && result.message}
                />
                <Output
                    label={mode === "encode" ? "Base64" : "Text"}
                    value={result.ok ? result.text : ""}
                />
            </div>
        </div>
    );
}
