/** MODULE 05 – Evidence Processing Engine: normalised record browser. */
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Database, Layers } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, Mono, PageHeader, Panel } from "@/components/saakshi/ui";
import type { EvidenceRecord } from "@/types";
import { fmtTime } from "@/utils/format";

export const Route = createFileRoute("/processing")({
  head: () => ({
    meta: [
      { title: "Evidence Processing Engine · SAAKSHI-AI" },
      {
        name: "description",
        content: "Normalised records parsed from every evidence file with source traceability.",
      },
      { property: "og:title", content: "Evidence Processing Engine · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Normalised records parsed from every evidence file with source traceability.",
      },
    ],
  }),
  component: Processing,
});

const PARSERS = [
  ["WhatsApp .txt", "Working (browser)"],
  ["CDR .csv", "Working (browser)"],
  ["UPI / bank .csv", "Working (browser)"],
  ["Email .eml", "Working (headers + body)"],
  ["Image EXIF", "Demo dump · ExifTool in Stage 2"],
  ["PDF text", "Demo text · extraction in Stage 2"],
  ["Audio (Whisper)", "Stage 2"],
  ["Video frames (OpenCV)", "Stage 2"],
];

function Processing() {
  const { records, evidence, log } = useSaakshi();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [ev, setEv] = useState("all");
  const [open, setOpen] = useState<EvidenceRecord | null>(null);
  const rows = useMemo(
    () =>
      records.filter(
        (r) =>
          (cat === "all" || r.category === cat) &&
          (ev === "all" || r.evidenceId === ev) &&
          (!q ||
            (r.content + r.originalLine + (r.sender ?? ""))
              .toLowerCase()
              .includes(q.toLowerCase())),
      ),
    [records, q, cat, ev],
  );

  return (
    <div>
      <PageHeader
        module="Module 05"
        title="Evidence Processing Engine"
        desc="Every file becomes normalised records. Each record keeps its Evidence ID, source filename and original line, so any finding can be traced back to the evidence."
      />
      <div className="mb-4 grid gap-3 lg:grid-cols-3">
        <Panel
          title="Parsers"
          icon={<Layers className="h-4 w-4 text-cyan" />}
          className="lg:col-span-2"
        >
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {PARSERS.map(([n, s]) => (
              <div key={n} className="rounded border border-border bg-background/40 p-2 text-xs">
                <div className="font-medium">{n}</div>
                <div className={s?.startsWith("Working") ? "text-success" : "text-warning"}>
                  {s}
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Storage & index layer" icon={<Database className="h-4 w-4 text-cyan" />}>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>SQLite (structured records)</span>
              <span className="text-warning">Not connected · Stage 2</span>
            </div>
            <div className="flex justify-between">
              <span>ChromaDB / FAISS (semantic)</span>
              <span className="text-warning">Not connected · Stage 3</span>
            </div>
            <div className="flex justify-between">
              <span>In-browser record store</span>
              <span className="text-success">Active · {records.length} records</span>
            </div>
          </div>
        </Panel>
      </div>
      <Panel title={`Record browser (${rows.length} / ${records.length})`}>
        <div className="mb-3 grid gap-2 md:grid-cols-4">
          <input
            className={btn.input}
            placeholder="Search content, sender, line…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select className={btn.input} value={cat} onChange={(e) => setCat(e.target.value)}>
            {["all", "call", "message", "transaction", "email", "metadata", "document"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className={btn.input} value={ev} onChange={(e) => setEv(e.target.value)}>
            <option value="all">All evidence</option>
            {evidence.map((e) => (
              <option key={e.id} value={e.id}>
                {e.id} · {e.filename}
              </option>
            ))}
          </select>
        </div>
        <div className="max-h-[32rem] overflow-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-popover text-left text-muted-foreground">
              <tr>
                <th className="p-2">Record ID</th>
                <th>Timestamp (IST)</th>
                <th>Category</th>
                <th>Sender</th>
                <th>Receiver</th>
                <th>Content</th>
                <th>Source</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-border align-top hover:bg-accent/30">
                  <td className="p-2">
                    <Mono className="text-cyan">{r.id}</Mono>
                  </td>
                  <td className={r.timestamp ? "" : "text-warning"}>
                    {fmtTime(r.timestamp)}
                    {r.sourceTz === "UTC" && <span className="ml-1 text-warning">(src UTC)</span>}
                  </td>
                  <td>{r.category}</td>
                  <td className="font-mono">{r.sender ?? "—"}</td>
                  <td className="font-mono">{r.receiver ?? "—"}</td>
                  <td className="max-w-xs">{r.content}</td>
                  <td className="text-muted-foreground">
                    {r.sourceFile}:{r.sourceLine}
                  </td>
                  <td>
                    <button
                      className={btn.ghost}
                      onClick={() => {
                        setOpen(r);
                        log("Original source line viewed", r.id);
                      }}
                    >
                      Source
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-background/70 p-4 backdrop-blur"
          onClick={() => setOpen(null)}
        >
          <div className="glass w-full max-w-2xl p-5" onClick={(e) => e.stopPropagation()}>
            <div className="text-xs text-muted-foreground">
              {open.sourceFile} · {open.evidenceId} · line {open.sourceLine}
            </div>
            <pre className="mt-2 overflow-auto rounded bg-background/70 p-3 font-mono text-xs whitespace-pre-wrap">
              {evidence
                .find((e) => e.id === open.evidenceId)
                ?.originalContent?.split("\n")
                .map((l, i) =>
                  i + 1 === open.sourceLine ? `▶ ${i + 1}  ${l}` : `  ${i + 1}  ${l}`,
                )
                .slice(Math.max(0, open.sourceLine - 4), open.sourceLine + 3)
                .join("\n")}
            </pre>
            <div className="mt-3 text-right">
              <button className={btn.ghost} onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
