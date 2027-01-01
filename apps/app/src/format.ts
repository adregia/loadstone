const locale = "en-GB";

const relativeTime = new Intl.RelativeTimeFormat(locale);
const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
const bytes = new Intl.NumberFormat(locale, { style: "unit", unit: "byte", unitDisplay: "long" });
const kilobytes = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "kilobyte",
    maximumFractionDigits: 1,
});

const collator = new Intl.Collator(locale);

export function compareText(a: string, b: string): number {
    return collator.compare(a, b);
}

/** Such as "5 minutes ago". */
export function formatTimeAgo(count: number, unit: "minute" | "hour"): string {
    return relativeTime.format(-count, unit);
}

export function formatDate(time: number): string {
    return date.format(time);
}

export function formatFileSize(size: number): string {
    return size < 1000 ? bytes.format(size) : kilobytes.format(size / 1000);
}
