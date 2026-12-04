import { useEffect, useMemo, useState } from "react";
import { relativeTime } from "../time";
import { Output, TextInput } from "../ui";
import { decodeJwt, validity } from "./jwt";

const TIME_CLAIMS = [
    ["iat", "Issued at"],
    ["nbf", "Not before"],
    ["exp", "Expires"],
] as const;

/** The current time, updated every second while `ticking`. */
function useNow(ticking: boolean) {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        if (!ticking) return;
        setNow(new Date());
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, [ticking]);
    return now;
}

// The line is announced whenever it changes, so it leaves the ticking times to the list below.
const STATUS = {
    expired: "Expired.",
    "not-yet-valid": "Not valid yet: its nbf time is still ahead.",
    unexpired: "Not expired.",
    "no-expiry": "Does not expire: the payload has no exp claim.",
    unknown: "Expiry unknown: exp is present but is not a valid NumericDate.",
};

export function JwtTool() {
    const [token, setToken] = useState("");
    const result = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token]);
    const now = useNow(result?.ok === true);
    const state = result?.ok ? validity(result.times, now) : null;

    return (
        <div className="tool">
            <p className="notice">
                <strong>The signature is not verified.</strong> Anyone can create a token with any
                contents. Trust its claims only after your server has checked the signature with the
                issuer's key.
            </p>
            <TextInput
                label="Token"
                value={token}
                onChange={setToken}
                rows={5}
                placeholder="eyJhbGciOi…"
                invalid={result?.ok === false}
                status={result && !result.ok && result.message}
            />
            <div role="status">{state && <p className={`status ${state}`}>{STATUS[state]}</p>}</div>
            {result?.ok && (
                <>
                    {Object.keys(result.times).length > 0 && (
                        <dl className="claims">
                            {TIME_CLAIMS.map(([name, label]) => {
                                const date = result.times[name];
                                return (
                                    date !== undefined && (
                                        <div key={name}>
                                            <dt>
                                                {label} <code>{name}</code>
                                            </dt>
                                            {date ? (
                                                <dd>
                                                    <time dateTime={date.toISOString()}>
                                                        {date.toLocaleString(undefined, {
                                                            dateStyle: "medium",
                                                            timeStyle: "long",
                                                        })}
                                                    </time>{" "}
                                                    <span className="muted">
                                                        ({relativeTime(date, now)})
                                                    </span>
                                                </dd>
                                            ) : (
                                                <dd className="error">
                                                    {name} is present but is not a valid NumericDate
                                                </dd>
                                            )}
                                        </div>
                                    )
                                );
                            })}
                        </dl>
                    )}
                    <div className="panes">
                        <Output label="Header" value={result.header} />
                        <Output label="Payload" value={result.payload} />
                    </div>
                </>
            )}
        </div>
    );
}
