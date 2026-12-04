import { Component, type ReactNode, type Ref, useEffect, useId, useState } from "react";

type TextInputProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    rows?: number;
    /** Shown under the field, announced when it changes and read with the field when focused. */
    status?: ReactNode;
    invalid?: boolean;
    ref?: Ref<HTMLTextAreaElement>;
};

export function TextInput({
    label,
    value,
    onChange,
    placeholder,
    rows,
    status,
    invalid,
    ref,
}: TextInputProps) {
    const id = useId();
    return (
        <div className="field">
            <div className="field-header">
                <label htmlFor={id}>{label}</label>
            </div>
            {/* Spell checking is off so browsers with cloud spell checkers never send the text. */}
            <textarea
                id={id}
                ref={ref}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                rows={rows}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                aria-invalid={invalid || undefined}
                aria-describedby={status ? `${id}-status` : undefined}
            />
            {/* Always rendered: screen readers only announce changes to a region already there. */}
            <div role="status">
                {status ? (
                    <p id={`${id}-status`} className={invalid ? "status error" : "status"}>
                        {status}
                    </p>
                ) : null}
            </div>
        </div>
    );
}

export function Output({
    label,
    value,
    placeholder,
}: {
    label: string;
    value: string;
    placeholder?: string;
}) {
    const id = useId();
    return (
        <div className="field">
            <div className="field-header">
                <label htmlFor={id}>{label}</label>
                {value && <CopyButton text={value} what={label} />}
            </div>
            <textarea id={id} value={value} placeholder={placeholder} readOnly spellCheck={false} />
        </div>
    );
}

/** Keeps the page and the other tools working when one tool fails while rendering. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <p className="status error" role="alert">
                This tool stopped with an unexpected error, and its input was cleared.{" "}
                <button
                    type="button"
                    className="link-button"
                    onClick={() => this.setState({ failed: false })}
                >
                    Start again
                </button>
            </p>
        );
    }
}

export function CopyButton({ text, what }: { text: string; what: string }) {
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
    useEffect(() => {
        if (state === "idle") return;
        const timer = setTimeout(() => setState("idle"), 2000);
        return () => clearTimeout(timer);
    }, [state]);
    const copy = () =>
        navigator.clipboard.writeText(text).then(
            () => setState("copied"),
            () => setState("failed"),
        );
    return (
        <>
            <button type="button" className="button" onClick={copy}>
                {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}
                <span className="visually-hidden"> {what}</span>
            </button>
            <span className="visually-hidden" role="status">
                {state === "copied" ? `${what} copied` : ""}
            </span>
        </>
    );
}
