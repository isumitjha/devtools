import { useId, useState } from "react";
import { relativeTime } from "../time";
import { CopyButton } from "../ui";
import { formatInZone, parseTimestamp, timeZones } from "./timestamp";

const LOCAL_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
const ZONES = timeZones(LOCAL_ZONE);

export function TimestampTool() {
    const [input, setInput] = useState("");
    const [zone, setZone] = useState(LOCAL_ZONE);
    const id = useId();
    const result = input.trim() ? parseTimestamp(input) : null;
    const rows: [string, string][] = result?.ok
        ? [
              ["Unix seconds", String(Math.floor(result.date.getTime() / 1000))],
              ["Unix milliseconds", String(result.date.getTime())],
              ["ISO 8601, UTC", result.date.toISOString()],
              [zone, formatInZone(result.date, zone)],
              ["HTTP date", result.date.toUTCString()],
          ]
        : [];

    return (
        <div className="tool">
            <div className="field short">
                <div className="field-header">
                    <label htmlFor={id}>Timestamp or date</label>
                </div>
                <div className="input-row">
                    <input
                        id={id}
                        type="text"
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        placeholder="1767225600 or 2026-01-01T00:00:00Z"
                        spellCheck={false}
                        autoComplete="off"
                        aria-invalid={result?.ok === false || undefined}
                        aria-describedby={result ? `${id}-status` : undefined}
                    />
                    <button
                        type="button"
                        className="button"
                        onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}
                    >
                        Now
                    </button>
                </div>
                <div role="status">
                    {result && (
                        <p id={`${id}-status`} className={result.ok ? "status" : "status error"}>
                            {result.ok
                                ? `Read as ${result.unit}, ${relativeTime(result.date, new Date())}.`
                                : result.message}
                        </p>
                    )}
                </div>
            </div>
            <div className="options">
                <label className="choice">
                    Time zone
                    <select value={zone} onChange={(event) => setZone(event.target.value)}>
                        {ZONES.map((name) => (
                            <option key={name}>{name}</option>
                        ))}
                    </select>
                </label>
            </div>
            {rows.length > 0 && (
                <dl className="values">
                    {rows.map(([label, value]) => (
                        <div key={label}>
                            <dt>
                                {label}
                                <CopyButton text={value} what={label} />
                            </dt>
                            <dd>
                                <code>{value}</code>
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
            <p className="hint">
                Numbers are read as seconds, milliseconds, microseconds or nanoseconds depending on
                their size. A date on its own means midnight UTC; a date and time without{" "}
                <code>Z</code> or an offset is read in your local time zone.
            </p>
        </div>
    );
}
