/** MODULE 08 – Suspect & Contact Network Analysis. */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { LeadNotice, Mono, PageHeader, Panel } from "@/components/saakshi/ui";
import { GraphLegend, NetworkGraph } from "@/components/saakshi/NetworkGraph";
import { RecordCard } from "@/components/saakshi/RecordView";
import type { GraphEdge } from "@/services/api";
import { inr } from "@/utils/format";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Contact Network Analysis · SAAKSHI-AI" },
      {
        name: "description",
        content: "Relationship graph of phones, UPI IDs, accounts, emails and devices.",
      },
      { property: "og:title", content: "Contact Network Analysis · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Relationship graph of phones, UPI IDs, accounts, emails and devices.",
      },
    ],
  }),
  component: Network,
});
const KINDS: GraphEdge["kind"][] = ["call", "message", "transaction", "email", "mention", "linked"];

function Network() {
  const { graph, records, log } = useSaakshi();
  const [sel, setSel] = useState<string | null>(null);
  const [kinds, setKinds] = useState<GraphEdge["kind"][]>(KINDS);
  const node = graph.nodes.find((n) => n.id === sel);
  const edges = graph.edges.filter((e) => e.source === sel || e.target === sel);
  const related = node ? records.filter((r) => r.originalLine.includes(node.value)) : [];
  const name = (id: string) => graph.nodes.find((n) => n.id === id)?.value ?? id;

  return (
    <div>
      <PageHeader
        module="Module 08"
        title="Suspect & Contact Network"
        desc="Entities and their relationships, derived from parsed records. Edge thickness = interaction count. Drag nodes to rearrange; click a node to see its records."
      />
      <LeadNotice className="mb-4" />
      <div className="grid gap-4 xl:grid-cols-[1fr_24rem]">
        <Panel
          right={
            <div className="flex flex-wrap gap-1">
              {KINDS.map((k) => (
                <button
                  key={k}
                  onClick={() =>
                    setKinds((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]))
                  }
                  className={`rounded border px-1.5 py-0.5 text-[10px] ${kinds.includes(k) ? "border-cyan text-cyan" : "border-border text-muted-foreground"}`}
                >
                  {k}
                </button>
              ))}
            </div>
          }
          title="Relationship graph"
        >
          <div className="h-[560px] rounded-md bg-background/40">
            <NetworkGraph
              nodes={graph.nodes}
              edges={graph.edges}
              kinds={kinds}
              selected={sel}
              onSelect={(id) => {
                setSel(id);
                if (id) log("Graph node inspected", id);
              }}
            />
          </div>
          <div className="mt-2">
            <GraphLegend />
          </div>
        </Panel>
        <Panel title={node ? node.value : "Node details"}>
          {!node ? (
            <p className="text-xs text-muted-foreground">Select a node.</p>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-1">
                <span className="text-muted-foreground">Type</span>
                <span className="uppercase">{node.type}</span>
                <span className="text-muted-foreground">Label</span>
                <span>{node.label}</span>
                <span className="text-muted-foreground">Connections</span>
                <span>{node.degree}</span>
                <span className="text-muted-foreground">Records mentioning</span>
                <span>{related.length}</span>
              </div>
              <p className="rounded bg-muted/50 p-2 text-[11px] text-muted-foreground">
                Labels are descriptive only. Connection count does not indicate involvement in an
                offence.
              </p>
              <div>
                <div className="mb-1 font-semibold">Relationships</div>
                {edges.map((e) => (
                  <div
                    key={e.source + e.target + e.kind}
                    className="mb-1 rounded border border-border p-2"
                  >
                    <span className="uppercase text-cyan">{e.kind}</span> ·{" "}
                    <Mono>{name(e.source === sel ? e.target : e.source)}</Mono> · {e.weight}×
                    {e.amount ? ` · ${inr(e.amount)}` : ""}
                    <div className="text-[10px] text-muted-foreground">
                      evidence: {e.recordIds.slice(0, 4).join(", ")}
                      {e.recordIds.length > 4 ? ` +${e.recordIds.length - 4}` : ""}
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <div className="mb-1 font-semibold">Associated records</div>
                <div className="max-h-72 space-y-1 overflow-auto">
                  {related.map((r) => (
                    <RecordCard key={r.id} r={r} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
