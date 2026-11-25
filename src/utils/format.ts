/** Formatting helpers. All display times are IST. */
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export function fmtTime(iso: string | null | undefined, withDate = true): string {
  if (!iso) return "— missing —";
  const d = new Date(iso);
  const opts: Intl.DateTimeFormatOptions = {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  };
  if (withDate) Object.assign(opts, { day: "2-digit", month: "short", year: "numeric" });
  return d.toLocaleString("en-IN", opts) + " IST";
}
export const bytes = (n: number) =>
  n < 1024
    ? `${n} B`
    : n < 1048576
      ? `${(n / 1024).toFixed(1)} KB`
      : `${(n / 1048576).toFixed(1)} MB`;
export const shortHash = (h?: string) => (h ? `${h.slice(0, 10)}…${h.slice(-6)}` : "—");
