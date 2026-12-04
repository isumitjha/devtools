import { useId, useState } from "react";
import { Output } from "../ui";
import { generateUuids, type Version } from "./uuid";

const VERSIONS = [
    ["4", "Version 4, random"],
    ["7", "Version 7, time-ordered"],
] as const;

const COUNTS = [1, 5, 10, 50, 100];

export function UuidTool() {
    const [version, setVersion] = useState<Version>("4");
    const [count, setCount] = useState(5);
    const [ids, setIds] = useState(() => generateUuids(version, count));
    const group = useId();

    const generate = (nextVersion: Version, nextCount: number) => {
        setVersion(nextVersion);
        setCount(nextCount);
        setIds(generateUuids(nextVersion, nextCount));
    };

    return (
        <div className="tool">
            <div className="options">
                <fieldset className="choices">
                    <legend className="visually-hidden">Version</legend>
                    {VERSIONS.map(([value, label]) => (
                        <label key={value} className="choice">
                            <input
                                type="radio"
                                name={group}
                                checked={version === value}
                                onChange={() => generate(value, count)}
                            />
                            {label}
                        </label>
                    ))}
                </fieldset>
                <label className="choice">
                    How many
                    <select
                        value={count}
                        onChange={(event) => generate(version, Number(event.target.value))}
                    >
                        {COUNTS.map((value) => (
                            <option key={value}>{value}</option>
                        ))}
                    </select>
                </label>
                <button type="button" className="button" onClick={() => generate(version, count)}>
                    Generate new
                </button>
            </div>
            <Output label={ids.length === 1 ? "UUID" : "UUIDs"} value={ids.join("\n")} />
            <p className="hint">
                The random bits come from your browser's <code>crypto.getRandomValues</code>.
                Version 7 UUIDs start with the time they were made, so they sort in creation order
                to the millisecond. Each batch is listed in sorted order.
            </p>
        </div>
    );
}
