import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Output, TextInput } from "../ui";
import { formatJson } from "./json";

const INDENTS = [
    ["2 spaces", "  "],
    ["4 spaces", "    "],
    ["Tabs", "\t"],
    ["Minified", ""],
] as const;

export function JsonTool() {
    const [input, setInput] = useState("");
    const [indent, setIndent] = useState<string>(INDENTS[0][1]);
    const text = useDeferredValue(input);
    const result = useMemo(() => (text.trim() ? formatJson(text, indent) : null), [text, indent]);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const showError = (offset: number) => {
        inputRef.current?.focus();
        inputRef.current?.setSelectionRange(offset, offset + 1);
    };

    return (
        <div className="tool">
            <div className="options">
                <label className="choice">
                    Indentation
                    <select value={indent} onChange={(event) => setIndent(event.target.value)}>
                        {INDENTS.map(([name, value]) => (
                            <option key={name} value={value}>
                                {name}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <div className="panes">
                <TextInput
                    label="JSON"
                    value={input}
                    onChange={setInput}
                    placeholder='{"paste": "your JSON here"}'
                    ref={inputRef}
                    invalid={result?.ok === false}
                    status={
                        result &&
                        (result.ok ? (
                            "Valid JSON"
                        ) : (
                            <>
                                Line {result.line}, column {result.column}: {result.message}.{" "}
                                <button
                                    type="button"
                                    className="link-button"
                                    onClick={() => showError(result.offset)}
                                >
                                    Show in input
                                </button>
                            </>
                        ))
                    }
                />
                <Output
                    label="Formatted"
                    value={result?.ok ? result.text : ""}
                    placeholder="The formatted JSON appears here."
                />
            </div>
        </div>
    );
}
