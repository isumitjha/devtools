import { useId, useState } from "react";
import { Output, TextInput } from "../ui";
import { decodeUrlComponent, encodeUrlComponent, queryParameters } from "./url";

const MODES = {
    encode: { name: "Encode", input: "Text", output: "Encoded", convert: encodeUrlComponent },
    decode: {
        name: "Decode",
        input: "Encoded text",
        output: "Decoded",
        convert: decodeUrlComponent,
    },
    parameters: {
        name: "Query parameters",
        input: "URL or query string",
        output: "",
        convert: null,
    },
};

type Mode = keyof typeof MODES;

function Parameters({ params }: { params: [string, string][] }) {
    return (
        <table className="params">
            <caption className="visually-hidden">Query parameters</caption>
            <thead>
                <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Value</th>
                </tr>
            </thead>
            <tbody>
                {params.map(([name, value], index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: names can repeat, and the rows are rebuilt from the input
                    <tr key={index}>
                        <td>
                            <code>{name}</code>
                        </td>
                        <td>
                            {value ? <code>{value}</code> : <span className="muted">empty</span>}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export function UrlTool() {
    const [mode, setMode] = useState<Mode>("encode");
    const [input, setInput] = useState("");
    const group = useId();
    const { input: inputLabel, output, convert } = MODES[mode];
    const converted = convert?.(input);
    const parsed = !convert && input.trim() ? queryParameters(input) : null;
    const params = parsed?.ok ? parsed.params : null;

    let status: string | undefined;
    if (converted?.ok === false) status = converted.message;
    else if (parsed?.ok === false) status = parsed.message;
    else if (params) status = params.length === 1 ? "1 parameter" : `${params.length} parameters`;

    return (
        <div className="tool">
            <fieldset className="choices">
                <legend className="visually-hidden">Mode</legend>
                {Object.entries(MODES).map(([value, { name }]) => (
                    <label key={value} className="choice">
                        <input
                            type="radio"
                            name={group}
                            checked={mode === value}
                            onChange={() => setMode(value as Mode)}
                        />
                        {name}
                    </label>
                ))}
            </fieldset>
            <div className="panes">
                <TextInput
                    label={inputLabel}
                    value={input}
                    onChange={setInput}
                    placeholder={convert ? undefined : "https://example.com/search?q=caf%C3%A9"}
                    invalid={converted?.ok === false || parsed?.ok === false}
                    status={status}
                />
                {convert ? (
                    <Output label={output} value={converted?.ok ? converted.text : ""} />
                ) : (
                    params && params.length > 0 && <Parameters params={params} />
                )}
            </div>
            <p className="hint">
                Encoding escapes everything except letters, digits and{" "}
                <code>- _ . ! ~ * ' ( )</code>, like <code>encodeURIComponent</code>, so the result
                is safe as a query value or path segment. Decoding leaves <code>+</code> alone; in
                the parameter list it means a space, as in form submissions.
            </p>
        </div>
    );
}
