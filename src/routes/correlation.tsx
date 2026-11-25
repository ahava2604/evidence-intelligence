/** MODULE 11 – AI Evidence Correlation Engine (signature feature). */
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Link2, Sparkles } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { LeadNotice, Mono, PageHeader, Panel } from "@/components/saakshi/ui";
import { RecordCard } from "@/components/saakshi/RecordView";
import { NetworkGraph } from "@/components/saakshi/NetworkGraph";
import type { Correlation } from "@/types";

export const Route = createFileRoute("/correlation")({
  head: () => ({
    meta: [
      { title: "Evidence Correlation Engine · SAAKSHI-AI" },
      {
        name: "description",
        content: "Cross-file links between chats, calls, transactions, emails and media.",
      },
      { property: "og:title", content: "Evidence Correlation Engine · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Cross-file links between chats, calls, transactions, emails and media.",
      },
    ],
  }),
  component: CorrelationPage,
});
const KIND_LABEL: Record<Correlation["kind"], string> = {
  "entity-match": "Entity match",
  "event-sequence": "Event correlation",
  "timestamp-conflict": "Timestamp conflict",
  "repeated-identifier": "Repeated identifier",
  "timezone-mismatch": "Timezone mismatch",
};

function CorrelationPage() {
  const { correlations, records, evidence, graph, entities } = useSaakshi();
  const [sel, setSel] = useState<string>(correlations[0]?.id ?? "");
  const c = correlations.find((x) => x.id === sel);
  const recs = c
    ? c.recordIds
        .map((id) => records.find((r) => r.id === id))
        .filter((r): r is NonNullable<typeof r> => !!r)
    : [];

  // Repeated identifiers computed live from all records (works for uploaded evidence too)
  const repeated = useMemo(() => {
    const m = new Map<string, Set<string>>();
    records.forEach((r) =>
      r.entities.forEach((e) => {
        if (!m.has(e)) m.set(e, new Set());
        m.get(e)!.add(r.evidenceId);
      }),
    );
    return Array.from(m.entries())
      .filter(([, s]) => s.size > 1)
      .map(([v, s]) => ({ v, files: Array.from(s) }))
      .sort((a, b) => b.files.length - a.files.length);
  }, [records]);

  const hl = c
    ? entities.filter((e) => recs.some((r) => r.originalLine.includes(e.value))).map((e) => e.id)
    : [];
  const sub = {
    nodes: graph.nodes.filter((n) => hl.includes(n.id)),
    edges: graph.edges.filter((e) => hl.includes(e.source) && hl.includes(e.target)),
  };

  return (
    <div>
      <PageHeader
        module="Module 11 · Signature"
        title="AI Evidence Correlation Engine"
        desc="Links across WhatsApp, calls, transactions, emails and media. Each relationship lists its supporting records and a confidence note."
      />
      <LeadNotice className="mb-4" />
      {c?.id === "COR-01" && (
        <Panel className="mb-4 border-cyan/50 glow">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-cyan" />
            Headline correlation
          </div>
          <div className="grid items-stretch gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
            {recs.map((r, i) => (
              <div key={r.id} className="contents">
                <div className="rounded-md border border-border bg-background/50 p-3 text-xs">
                  <div className="mb-1 font-mono text-[10px] uppercase text-cyan">
                    {r.category} · {r.sourceFile}
                  </div>
                  <div>{r.content}</div>
                  <div className="mt-1 text-muted-foreground">{r.id}</div>
                </div>
                {i < recs.length - 1 && (
                  <div className="grid place-items-center">
                    <Link2 className="h-5 w-5 text-cyan" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      )}
      <div className="grid gap-4 xl:grid-cols-[20rem_1fr]">
        <Panel title={`Correlations (${correlations.length})`}>
          <div className="space-y-1.5">
            {correlations.map((x) => (
              <button
                key={x.id}
                onClick={() => setSel(x.id)}
                className={`block w-full rounded border p-2 text-left text-xs transition ${sel === x.id ? "border-cyan bg-accent/40" : "border-border hover:bg-accent/20"}`}
              >
                <div className="flex justify-between">
                  <span className="font-mono text-cyan">{x.id}</span>
                  <span
                    className={
                      x.confidence === "High"
                        ? "text-success"
                        : x.confidence === "Medium"
                          ? "text-warning"
                          : "text-destructive"
                    }
                  >
                    {x.confidence}
                  </span>
                </div>
                <div className="mt-0.5 font-medium">{x.title}</div>
                <div className="text-[10px] text-muted-foreground">
                  {KIND_LABEL[x.kind]} · {x.evidenceIds.length} files
                </div>
              </button>
            ))}
          </div>
        </Panel>
        {c && (
          <div className="space-y-4">
            <Panel
              title={c.title}
              right={
                <span className="rounded bg-warning/10 px-2 py-0.5 text-[10px] text-warning">
                  Investigative lead, not proof
                </span>
              }
            >
              <p className="text-sm">{c.description}</p>
              <div className="mt-2 rounded bg-muted/40 p-2 text-xs">
                <b>Confidence {c.confidence}:</b> {c.confidenceNote}
              </div>
              <div className="mt-3 text-xs font-semibold">Supporting source records</div>
              <div className="mt-1 space-y-1">
                {recs.map((r) => (
                  <RecordCard key={r.id} r={r} />
                ))}
              </div>
              <div className="mt-2 text-[11px] text-muted-foreground">
                Related evidence group:{" "}
                {c.evidenceIds
                  .map((id) => evidence.find((e) => e.id === id)?.filename ?? id)
                  .join(" · ")}
              </div>
            </Panel>
            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Linked entities">
                <div className="h-72 rounded bg-background/40">
                  {sub.nodes.length ? (
                    <NetworkGraph nodes={sub.nodes} edges={sub.edges} />
                  ) : (
                    <p className="p-4 text-xs text-muted-foreground">
                      No graph entities in these records.
                    </p>
                  )}
                </div>
              </Panel>
              <Panel title="Repeated identifiers across files (live)">
                <div className="max-h-72 space-y-1 overflow-auto">
                  {repeated.map((r) => (
                    <div
                      key={r.v}
                      className="flex justify-between rounded border border-border p-1.5 text-xs"
                    >
                      <Mono>{r.v}</Mono>
                      <span className="text-muted-foreground">{r.files.length} files</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
