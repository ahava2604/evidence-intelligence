/** MODULE 04 – Evidence Protection Vault: integrity verification & chain of custody. */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, CopyPlus, Lock, ShieldAlert, ShieldQuestion, RefreshCw } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, Mono, PageHeader, Panel } from "@/components/saakshi/ui";
import { fmtTime } from "@/utils/format";

export const Route = createFileRoute("/vault")({
  head: () => ({
    meta: [
      { title: "Evidence Protection Vault · SAAKSHI-AI" },
      {
        name: "description",
        content: "SHA-256 integrity verification, working copies and chain of custody.",
      },
      { property: "og:title", content: "Evidence Protection Vault · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "SHA-256 integrity verification, working copies and chain of custody.",
      },
    ],
  }),
  component: Vault,
});

function Vault() {
  const { evidence, verifyEvidence, resetWorkingCopy, audit, can } = useSaakshi();
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (id: string) => {
    setBusy(id);
    await verifyEvidence(id);
    setBusy(null);
  };
  const runAll = async () => {
    for (const e of evidence) await run(e.id);
  };

  return (
    <div>
      <PageHeader
        module="Module 04"
        title="Evidence Protection Vault"
        desc="Originals are read-only and never modified. Verification recomputes SHA-256 over the current working copy (or uploaded file) and compares it with the hash registered at intake. The bank statement's working copy is deliberately altered to demonstrate a mismatch."
        actions={
          <button
            className={btn.primary}
            disabled={!can("evidence:verify") || !!busy}
            onClick={runAll}
          >
            <RefreshCw className="h-4 w-4" />
            Verify all
          </button>
        }
      />
      <div className="mb-4 grid gap-3 text-xs md:grid-cols-3">
        <div className="glass flex items-center gap-2 p-3">
          <Lock className="h-4 w-4 text-cyan" />
          Original: read-only, stored in <Mono>storage/originals</Mono> (Stage 2)
        </div>
        <div className="glass flex items-center gap-2 p-3">
          <CopyPlus className="h-4 w-4 text-primary" />
          Analysis runs on working copies only
        </div>
        <div className="glass flex items-center gap-2 p-3">
          <ShieldAlert className="h-4 w-4 text-warning" />
          Hashes here are real SHA-256 of the synthetic demo contents
        </div>
      </div>
      <div className="space-y-3">
        {evidence.map((e) => {
          const v = e.lastVerified;
          const state = !v ? "unverified" : v.match ? "verified" : "mismatch";
          return (
            <Panel
              key={e.id}
              className={
                state === "verified"
                  ? "border-success/50"
                  : state === "mismatch"
                    ? "border-destructive/60"
                    : ""
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {state === "verified" ? (
                    <CheckCircle2 className="h-6 w-6 text-success" />
                  ) : state === "mismatch" ? (
                    <ShieldAlert className="h-6 w-6 text-destructive" />
                  ) : (
                    <ShieldQuestion className="h-6 w-6 text-muted-foreground" />
                  )}
                  <div>
                    <div className="font-medium">{e.filename}</div>
                    <div className="font-mono text-[11px] text-cyan">{e.id}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-2 py-1 font-mono text-[10px] uppercase ${state === "verified" ? "bg-success/15 text-success" : state === "mismatch" ? "bg-destructive/15 text-destructive" : "bg-muted text-muted-foreground"}`}
                  >
                    {state === "verified"
                      ? "Verified · match"
                      : state === "mismatch"
                        ? "Mismatch · altered"
                        : "Not yet verified"}
                  </span>
                  {state === "mismatch" && (
                    <button
                      className={btn.ghost}
                      disabled={!can("evidence:workingcopy")}
                      title={
                        can("evidence:workingcopy") ? "" : "Forensic Analyst / Administrator only"
                      }
                      onClick={() => resetWorkingCopy(e.id)}
                    >
                      <CopyPlus className="h-3.5 w-3.5" />
                      New working copy
                    </button>
                  )}
                  <button
                    className={btn.primary}
                    disabled={!can("evidence:verify") || busy === e.id}
                    onClick={() => run(e.id)}
                  >
                    {busy === e.id ? "Hashing…" : "Verify Evidence"}
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-xs md:grid-cols-2">
                <div>
                  <div className="text-muted-foreground">
                    Original hash (registered {fmtTime(e.uploadedAt)})
                  </div>
                  <Mono>{e.originalHash}</Mono>
                </div>
                <div>
                  <div className="text-muted-foreground">
                    Current hash {v && `(verified ${fmtTime(v.at)})`}
                  </div>
                  <Mono className={state === "mismatch" ? "text-destructive" : ""}>
                    {v?.currentHash ?? "—"}
                  </Mono>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
      <Panel title="Chain of custody (this case)" className="mt-4">
        <ol className="relative space-y-2 border-l border-border pl-4">
          {audit
            .filter((a) => evidence.some((e) => e.id === a.target))
            .slice(0, 25)
            .map((a) => (
              <li key={a.id} className="text-xs">
                <span className="absolute -left-1 mt-1 h-2 w-2 rounded-full bg-cyan" />
                <span className="text-muted-foreground">{fmtTime(a.at)}</span> ·{" "}
                <span className="font-mono text-cyan">{a.target}</span> · {a.action} · {a.user} (
                {a.role})
              </li>
            ))}
        </ol>
      </Panel>
    </div>
  );
}
