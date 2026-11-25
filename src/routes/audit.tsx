/** MODULE 13 – Audit & Chain of Custody, with role-based permissions matrix. */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Download, X } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, Mono, PageHeader, Panel } from "@/components/saakshi/ui";
import { fmtTime } from "@/utils/format";

export const Route = createFileRoute("/audit")({
  head: () => ({
    meta: [
      { title: "Audit & Chain of Custody · SAAKSHI-AI" },
      {
        name: "description",
        content: "Searchable audit trail of every action, with role-based access control.",
      },
      { property: "og:title", content: "Audit & Chain of Custody · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Searchable audit trail of every action, with role-based access control.",
      },
    ],
  }),
  component: Audit,
});

const MATRIX: [string, boolean, boolean, boolean][] = [
  ["Create / edit case details", true, true, false],
  ["Upload evidence", true, true, false],
  ["Verify integrity (hash)", true, true, true],
  ["Recreate working copy", true, false, true],
  ["Generate reports", true, true, true],
  ["Export audit log", true, false, false],
  ["Modify original evidence", false, false, false],
];

function Audit() {
  const { audit, can, log, role } = useSaakshi();
  const [q, setQ] = useState("");
  const rows = audit.filter(
    (a) =>
      !q ||
      `${a.action} ${a.target} ${a.user} ${a.role} ${a.detail ?? ""}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const exportCsv = () => {
    const csv = [
      "timestamp,user,role,action,target,case,detail",
      ...audit.map((a) =>
        [a.at, a.user, a.role, a.action, a.target, a.caseId ?? "", a.detail ?? ""]
          .map((x) => `"${String(x).replace(/"/g, '""')}"`)
          .join(","),
      ),
    ].join("\n");
    const u = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const el = document.createElement("a");
    el.href = u;
    el.download = "saakshi_audit_log.csv";
    el.click();
    URL.revokeObjectURL(u);
    log("Audit log exported", "audit");
  };
  return (
    <div>
      <PageHeader
        module="Module 13"
        title="Audit & Chain of Custody"
        desc="Every action taken in this session is logged with time, user and role. Entries are append-only in the UI. Tamper-evident storage arrives with SQLite in Stage 2."
        badge={false}
        actions={
          <button
            className={btn.ghost}
            disabled={!can("audit:export")}
            title={can("audit:export") ? "" : "Administrator only"}
            onClick={exportCsv}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        <Panel title={`Audit trail (${rows.length})`}>
          <input
            className={`${btn.input} mb-3`}
            placeholder="Search actions, users, evidence IDs…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="max-h-[36rem] overflow-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-popover text-left text-muted-foreground">
                <tr>
                  <th className="p-2">Time (IST)</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className="border-t border-border align-top">
                    <td className="whitespace-nowrap p-2">{fmtTime(a.at)}</td>
                    <td>{a.user}</td>
                    <td className="text-muted-foreground">{a.role}</td>
                    <td>{a.action}</td>
                    <td>
                      <Mono className="text-cyan">{a.target}</Mono>
                    </td>
                    <td className="max-w-xs">
                      <Mono className="text-muted-foreground">{a.detail}</Mono>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Role permissions">
          <table className="w-full text-xs">
            <thead className="text-muted-foreground">
              <tr>
                <th className="text-left">Action</th>
                <th>Admin</th>
                <th>IO</th>
                <th>Analyst</th>
              </tr>
            </thead>
            <tbody>
              {MATRIX.map(([a, ...r]) => (
                <tr key={a} className="border-t border-border">
                  <td className="py-1.5">{a}</td>
                  {r.map((v, i) => (
                    <td key={i} className="text-center">
                      {v ? (
                        <Check className="mx-auto h-3.5 w-3.5 text-success" />
                      ) : (
                        <X className="mx-auto h-3.5 w-3.5 text-destructive" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-muted-foreground">
            You are acting as <b className="text-foreground">{role}</b>. Switch roles in the top bar
            to see controls enable or disable. Nobody can modify original evidence.
          </p>
        </Panel>
      </div>
    </div>
  );
}
