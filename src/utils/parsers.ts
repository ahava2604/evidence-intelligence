/**
 * EVIDENCE PARSERS (Stage 1, run in browser)
 * Convert raw evidence text into normalised EvidenceRecords.
 * Each record keeps sourceFile + sourceLine + originalLine so it can always
 * be traced back to the original evidence. Stage 2 moves these to Python.
 */
import type { Evidence, EvidenceRecord } from "@/types";

const PHONE_RE = /(\+91[\s-]?\d{5}[\s-]?\d{5}|\b1930\b)/g;
const UPI_RE = /\b[a-z0-9.\-_]+@ok[a-z]+\b/gi;
const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g;

const ist = (date: string, time: string) =>
  `${date}T${time.length === 5 ? time + ":00" : time}+05:30`;
const uniq = (a: string[]) => Array.from(new Set(a));
function ents(text: string) {
  return uniq([
    ...(text.match(PHONE_RE) ?? []),
    ...(text.match(UPI_RE) ?? []),
    ...(text.match(EMAIL_RE) ?? []).filter((e) => !/@ok/i.test(e)),
  ]);
}
const base = (ev: Evidence, line: number, original: string) => ({
  id: `${ev.id}-L${line}`,
  caseId: ev.caseId,
  evidenceId: ev.id,
  sourceFile: ev.filename,
  sourceLine: line,
  originalLine: original,
  entities: ents(original),
});

/** WhatsApp export: "DD/MM/YYYY, HH:MM - Name (+91 xxxxx xxxxx): text" */
export function parseWhatsApp(ev: Evidence, text: string): EvidenceRecord[] {
  const out: EvidenceRecord[] = [];
  text.split(/\r?\n/).forEach((line, i) => {
    const m = line.match(/^(\d{2})\/(\d{2})\/(\d{4}),\s*(\d{1,2}:\d{2})\s*-\s*([^:]+?):\s*(.*)$/);
    if (!m) return;
    const [, dd, mm, yyyy, hm, who = "", msg = ""] = m;
    out.push({
      ...base(ev, i + 1, line),
      timestamp: ist(`${yyyy}-${mm}-${dd}`, (hm ?? "").padStart(5, "0")),
      sourceTz: "IST",
      sender: who.match(PHONE_RE)?.[0] ?? who.trim(),
      category: "message",
      content: msg,
      flags: /rs|₹|transfer|upi|bhej|fee/i.test(msg) ? ["money-related"] : undefined,
    });
  });
  return out;
}

function csvRows(text: string) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const head = (lines[0] ?? "").split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((l, i) => {
    const cells = l.split(",");
    const row: Record<string, string> = {};
    head.forEach((h, j) => (row[h] = (cells[j] ?? "").trim()));
    return { row, line: i + 2, raw: l };
  });
}
const toIso = (dt: string) => {
  const [d = "", t = "00:00:00"] = dt.split(" ");
  return d ? ist(d, t) : null;
};

/** Call Detail Record CSV */
export function parseCDR(ev: Evidence, text: string): EvidenceRecord[] {
  return csvRows(text).map(({ row, line, raw }) => ({
    ...base(ev, line, raw),
    timestamp: toIso(row["datetime"] ?? ""),
    sourceTz: "IST" as const,
    sender: row["caller"],
    receiver: row["callee"],
    category: "call" as const,
    content: `${row["type"]} call, ${row["duration_sec"]}s, cell ${row["cell_id"]}`,
    entities: uniq([row["caller"] ?? "", row["callee"] ?? ""].filter(Boolean)),
  }));
}

/** UPI / bank statement CSV */
export function parseBank(ev: Evidence, text: string): EvidenceRecord[] {
  return csvRows(text).map(({ row, line, raw }) => {
    const amount = Number(row["amount_inr"]);
    return {
      ...base(ev, line, raw),
      timestamp: toIso(row["datetime"] ?? ""),
      sourceTz: "IST" as const,
      sender: row["from_account"],
      receiver: row["to_upi"] || row["to_account"],
      category: "transaction" as const,
      amount: Number.isFinite(amount) ? amount : undefined,
      content: `${row["txn_id"]}: ${row["mode"]} ₹${amount.toLocaleString("en-IN")} ${row["from_account"]} → ${row["to_account"]}${row["to_upi"] ? ` (${row["to_upi"]})` : ""} ref ${row["reference"]}`,
      entities: uniq(
        [row["from_account"], row["to_account"], row["to_upi"]].filter((x): x is string => !!x),
      ),
    };
  });
}

/** RFC-822 email: header Date is converted to IST explicitly; source TZ preserved. */
export function parseEmail(ev: Evidence, text: string): EvidenceRecord[] {
  const lines = text.split(/\r?\n/);
  const get = (k: string) =>
    lines
      .find((l) => l.toLowerCase().startsWith(k.toLowerCase() + ":"))
      ?.slice(k.length + 1)
      .trim() ?? "";
  const dateLineIdx = lines.findIndex((l) => l.startsWith("Date:"));
  const d = new Date(get("Date"));
  const valid = !Number.isNaN(d.getTime());
  const utc = /\+0000|GMT|UTC/.test(get("Date"));
  const recs: EvidenceRecord[] = [
    {
      ...base(ev, dateLineIdx + 1, lines[dateLineIdx] ?? ""),
      timestamp: valid ? d.toISOString() : null,
      sourceTz: utc ? "UTC" : "IST",
      sender: get("From").match(EMAIL_RE)?.[0],
      receiver: get("To").match(EMAIL_RE)?.[0],
      category: "email",
      content: `Email: "${get("Subject")}"`,
      entities: ents(get("From") + " " + get("To")),
      flags: [
        ...(utc ? ["timezone: source UTC → normalised IST"] : []),
        ...(valid ? [] : ["missing/invalid timestamp"]),
      ],
    },
  ];
  const bodyStart = lines.findIndex((l) => l.trim() === "") + 1;
  lines.slice(bodyStart).forEach((l, i) => {
    if (!l.trim()) return;
    recs.push({
      ...base(ev, bodyStart + i + 1, l),
      timestamp: valid ? d.toISOString() : null,
      sourceTz: utc ? "UTC" : "IST",
      category: "email",
      content: l,
      sender: recs[0]?.sender,
    });
  });
  return recs;
}

/** Generic line-based text (PDF extracted text, EXIF dump, transcripts) – timestamp unknown. */
export function parseTextLines(
  ev: Evidence,
  text: string,
  category: EvidenceRecord["category"],
): EvidenceRecord[] {
  return text
    .split(/\r?\n/)
    .map((l, i) => ({ l, i }))
    .filter(({ l }) => l.trim())
    .map(({ l, i }) => {
      let ts: string | null = null;
      const exif = l.match(/(\d{4}):(\d{2}):(\d{2}) (\d{2}:\d{2}:\d{2})/);
      if (exif) ts = ist(`${exif[1]}-${exif[2]}-${exif[3]}`, exif[4] ?? "00:00:00");
      return {
        ...base(ev, i + 1, l),
        timestamp: ts,
        sourceTz: ts ? ("IST" as const) : undefined,
        category,
        content: l,
        flags: ts
          ? exif
            ? ["EXIF time – no timezone in source, assumed IST"]
            : undefined
          : ["no timestamp in source"],
      };
    });
}

export function parseEvidence(ev: Evidence, text: string): EvidenceRecord[] {
  try {
    switch (ev.type) {
      case "whatsapp":
        return parseWhatsApp(ev, text);
      case "cdr":
        return parseCDR(ev, text);
      case "bank":
        return parseBank(ev, text);
      case "email":
        return parseEmail(ev, text);
      case "image":
        return parseTextLines(ev, text, "metadata");
      case "pdf":
        return parseTextLines(ev, text, "document");
      default:
        return [];
    }
  } catch (e) {
    console.error("Parser failed for", ev.filename, e);
    return [];
  }
}

/** Guess evidence type from filename/content for uploads. */
export function detectType(name: string, mime: string): Evidence["type"] {
  const n = name.toLowerCase();
  if (n.endsWith(".txt")) return "whatsapp";
  if (n.endsWith(".csv")) return /bank|upi|txn|statement/.test(n) ? "bank" : "cdr";
  if (/\.(jpe?g|png)$/.test(n)) return "image";
  if (n.endsWith(".eml")) return "email";
  if (n.endsWith(".pdf")) return "pdf";
  if (mime.startsWith("audio/")) return "audio";
  if (mime.startsWith("video/")) return "video";
  return "other";
}
