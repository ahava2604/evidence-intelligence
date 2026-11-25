/** Shows one normalised record with its link back to the original source line. */
import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import type { EvidenceRecord } from "@/types";
import { fmtTime } from "@/utils/format";
import { Mono } from "./ui";

export function RecordCard({ r, compact = false }: { r: EvidenceRecord; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-md border border-border bg-background/40 p-2.5 text-xs">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-start justify-between gap-2 text-left"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
            <FileText className="h-3 w-3 text-cyan" />
            <span className="text-foreground">{r.sourceFile}</span>
            <Mono>{r.evidenceId}</Mono>
            <span>line {r.sourceLine}</span>
            <span>{fmtTime(r.timestamp)}</span>
          </div>
          {!compact && <div className="mt-1 text-foreground/90">{r.content}</div>}
          {r.flags?.map((f) => (
            <span
              key={f}
              className="mr-1 mt-1 inline-block rounded bg-warning/10 px-1.5 py-0.5 text-[10px] text-warning"
            >
              {f}
            </span>
          ))}
        </div>
        <ChevronDown className={`h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-2 rounded border border-primary/30 bg-primary/5 p-2">
          <div className="mb-1 text-[10px] uppercase tracking-wider text-primary">
            Original source line · {r.id}
          </div>
          <Mono className="text-foreground/90">{r.originalLine}</Mono>
          {r.sourceTz === "UTC" && (
            <div className="mt-1 text-[10px] text-warning">
              Source timestamp in UTC – displayed converted to IST (+05:30).
            </div>
          )}
        </div>
      )}
    </div>
  );
}
