const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 365 * 24 * 3600],
    ["month", 30 * 24 * 3600],
    ["week", 7 * 24 * 3600],
    ["day", 24 * 3600],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
];

/** "in 3 hours" or "2 days ago", rounded in the largest unit that fits. */
export function relativeTime(date: Date, now: Date, locale?: string): string {
    const seconds = (date.getTime() - now.getTime()) / 1000;
    const [unit, size] = UNITS.find(([, size]) => Math.abs(seconds) >= size) ?? ["second", 1];
    const format = new Intl.RelativeTimeFormat(locale, { numeric: "always" });
    return format.format(Math.round(seconds / size), unit);
}
