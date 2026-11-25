/** MODULE 07 – Crime Timeline Reconstruction: merged chronology with TZ & missing-time handling. */
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Mail,
  MessageSquare,
  Phone,
  IndianRupee,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, PageHeader, Panel } from "@/components/saakshi/ui";
import { RecordCard } from "@/components/saakshi/RecordView";
import type { EvidenceRecord } from "@/types";
import { fmtTime, inr } from "@/utils/format";

export const Route = createFileRoute("/timeline")({
  head: () => ({
    meta: [
      { title: "Crime Timeline Reconstruction · SAAKSHI-AI" },
      {
        name: "description",
        content: "Chronological reconstruction across calls, chats, transactions, email and media.",
      },
      { property: "og:title", content: "Crime Timeline Reconstruction · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Chronological reconstruction across calls, chats, transactions, email and media.",
      },
    ],
  }),
  component: Timeline,
});

const ICON = {
  call: Phone,
  message: MessageSquare,
  transaction: IndianRupee,
  email: Mail,
  metadata: ImageIcon,
  document: FileText,
};
const TONE = {
  call: "text-primary border-primary/50",
  message: "text-cyan border-cyan/50",
  transaction: "text-warning border-warning/60",
  email: "text-chart-3 border-chart-3/50",
  metadata: "text-destructive border-destructive/50",
  document: "text-muted-foreground border-border",
};

function Timeline() {
  const { records, transactions } = useSaakshi();
  const [types, setTypes] = useState<string[]>([
    "call",
    "message",
    "transaction",
    "email",
    "metadata",
  ]);
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [window30, setWindow30] = useState<string | null>(null);
  const [sel, setSel] = useState<EvidenceRecord | null>(null);

  const timed = records.filter(
    (r) =>
      r.timestamp &&
      (r.category !== "metadata" || /Date/.test(r.originalLine)) &&
      (r.category !== "email" || r.originalLine.startsWith("Date:")),
  );
  const missing = records.filter((r) => !r.timestamp && r.category === "document");
  const victimTx = transactions.filter((t) => t.level === 1);

  const events = useMemo(() => {
    let ev = timed.filter((r) => types.includes(r.category));
    if (q)
      ev = ev.filter((r) => (r.originalLine + r.content).toLowerCase().includes(q.toLowerCase()));
    if (from) ev = ev.filter((r) => new Date(r.timestamp as string) >= new Date(from));
    if (to) ev = ev.filter((r) => new Date(r.timestamp as string) <= new Date(to));
    if (window30) {
      const t = new Date(window30).getTime();
      ev = ev.filter((r) => {
        const x = new Date(r.timestamp as string).getTime();
        return x >= t - 30 * 60000 && x <= t;
      });
    }
    return ev.sort(
      (a, b) =>
        new Date(a.timestamp as string).getTime() - new Date(b.timestamp as string).getTime(),
    );
  }, [timed, types, q, from, to, window30]);

  let lastDay = "";
  return (
    <div>
      <PageHeader
        module="Module 07"
        title="Crime Timeline Reconstruction"
        desc="All sources merged on a single IST axis. UTC sources are converted explicitly and flagged; records without timestamps are listed separately, never guessed."
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div>
          <Panel className="mb-4">
            <div className="flex flex-wrap items-center gap-2">
              {Object.keys(ICON)
                .filter((k) => k !== "document")
                .map((k) => (
                  <button
                    key={k}
                    onClick={() =>
                      setTypes((t) => (t.includes(k) ? t.filter((x) => x !== k) : [...t, k]))
                    }
                    className={`rounded border px-2 py-1 text-xs capitalize ${types.includes(k) ? TONE[k as keyof typeof TONE] + " bg-accent/40" : "border-border text-muted-foreground"}`}
                  >
                    {k}
                  </button>
                ))}
              <input
                className={`${btn.input} w-48`}
                placeholder="Phone / UPI / entity…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <input
                type="datetime-local"
                className={`${btn.input} w-auto`}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                title="From"
              />
              <input
                type="datetime-local"
                className={`${btn.input} w-auto`}
                value={to}
                onChange={(e) => setTo(e.target.value)}
                title="To"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground">
                What happened during the 30 minutes before the financial transaction?
              </span>
              {victimTx.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setWindow30(window30 === t.timestamp ? null : t.timestamp)}
                  className={`rounded border px-2 py-1 ${window30 === t.timestamp ? "border-warning bg-warning/15 text-warning" : "border-border"}`}
                >
                  {t.id} · {inr(t.amount)} · {fmtTime(t.timestamp, false)}
                </button>
              ))}
              {window30 && (
                <button className="text-cyan" onClick={() => setWindow30(null)}>
                  clear
                </button>
              )}
            </div>
          </Panel>
          <Panel title={`${events.length} events`}>
            <ol className="relative ml-3 border-l border-border">
              {events.map((r) => {
                const Icon = ICON[r.category];
                const day = fmtTime(r.timestamp).split(",")[0] ?? "";
                const show = day !== lastDay;
                lastDay = day;
                return (
                  <li key={r.id}>
                    {show && (
                      <div className="-ml-3 mb-2 mt-4 inline-block rounded bg-secondary px-2 py-0.5 font-mono text-[10px]">
                        {day}
                      </div>
                    )}
                    <button
                      onClick={() => setSel(r)}
                      className={`group mb-2 ml-4 flex w-[calc(100%-1rem)] items-start gap-3 rounded-md border bg-background/40 p-2 text-left text-xs transition hover:bg-accent/40 ${sel?.id === r.id ? "border-cyan" : "border-transparent"}`}
                    >
                      <span
                        className={`-ml-[1.85rem] mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border bg-background ${TONE[r.category]}`}
                      >
                        <Icon className="h-3 w-3" />
                      </span>
                      <span className="w-16 shrink-0 font-mono text-muted-foreground">
                        {fmtTime(r.timestamp, false).slice(0, 5)}
                      </span>
                      <span className="flex-1">
                        <span className="font-mono text-foreground/70">
                          {r.sender}
                          {r.receiver ? ` → ${r.receiver}` : ""}
                        </span>
                        <br />
                        {r.content}
                        {r.sourceTz === "UTC" && (
                          <span className="ml-1 rounded bg-warning/10 px-1 text-[10px] text-warning">
                            source UTC → IST
                          </span>
                        )}
                        {r.flags
                          ?.filter((f) => f.startsWith("EXIF"))
                          .map((f) => (
                            <span
                              key={f}
                              className="ml-1 rounded bg-warning/10 px-1 text-[10px] text-warning"
                            >
                              {f}
                            </span>
                          ))}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>
        <div className="space-y-4">
          <Panel title="Event detail">
            {sel ? (
              <RecordCard r={sel} />
            ) : (
              <p className="text-xs text-muted-foreground">
                Click an event to see its source record.
              </p>
            )}
          </Panel>
          <Panel
            title="Time-handling flags"
            icon={<AlertTriangle className="h-4 w-4 text-warning" />}
          >
            <div className="space-y-2 text-xs">
              <div className="rounded border border-warning/30 p-2">
                <b>Timezone mismatch:</b> email Date header is UTC (05:35 +0000) → shown as 11:05
                IST.
              </div>
              <div className="rounded border border-warning/30 p-2">
                <b>Timestamp conflict:</b> "Payment done" at 11:39 precedes bank debit at 11:42:10
                (see Correlation COR-05).
              </div>
              <div className="rounded border border-warning/30 p-2">
                <b>EXIF times</b> carry no timezone; assumed IST and flagged.
              </div>
              <div className="rounded border border-border p-2">
                <b>Missing timestamps ({missing.length}):</b> PDF notice lines – excluded from
                timeline, never guessed.
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
