/** MODULE 02 – Case Management: create / view / edit cases with validation. */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Pencil, Plus, FolderOpen, X } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, PageHeader, Panel } from "@/components/saakshi/ui";
import type { Case, CaseStatus } from "@/types";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/cases")({
  head: () => ({
    meta: [
      { title: "Case Management · SAAKSHI-AI" },
      { name: "description", content: "Create, edit and open investigation case workspaces." },
      { property: "og:title", content: "Case Management · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Create, edit and open investigation case workspaces.",
      },
    ],
  }),
  component: Cases,
});

const schema = z.object({
  id: z.string().regex(/^CASE-\d{4}-\d{4}$/, "Format: CASE-YYYY-NNNN"),
  title: z.string().trim().min(5, "At least 5 characters").max(120),
  description: z.string().trim().min(10, "At least 10 characters").max(2000),
  officerName: z.string().trim().min(3, "Required").max(80),
  officerRank: z.string().trim().min(2, "Required").max(40),
  officerBadge: z.string().trim().min(2, "Required").max(20),
  station: z.string().trim().min(3, "Required").max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  status: z.enum(["Open", "Under Investigation", "Pending Forensics", "Closed"]),
});
const STATUSES: CaseStatus[] = ["Open", "Under Investigation", "Pending Forensics", "Closed"];

function Cases() {
  const { cases, currentCaseId, selectCase, saveCase, can, allEvidence, role, account } = useSaakshi();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Case | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const current = cases.find((c) => c.id === currentCaseId);

  const startNew = () => {
    const n = String(148 + cases.length).padStart(4, "0");
    setForm({
      id: `CASE-2026-${n}`,
      title: "",
      description: "",
      officerName: "",
      officerRank: "",
      officerBadge: "",
      station: "",
      date: "",
      status: "Open",
      synthetic: false,
    });
    setIsNew(true);
    setErrors({});
  };
  const submit = async () => {
    if (!form) return;
    const r = schema.safeParse(form);
    if (!r.success) {
      setErrors(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    if (isNew && cases.some((c) => c.id === form.id)) {
      setErrors({ id: "Case ID already exists" });
      return;
    }
    setSaving(true);
    const saved = await saveCase({ ...form, ...r.data }, isNew);
    setSaving(false);
    if (saved) setForm(null);
  };
  const field = (k: keyof Case, label: string, type = "text") => (
    <label className="block text-xs">
      <span className="text-muted-foreground">{label}</span>
      {k === "description" ? (
        <textarea
          rows={3}
          className={btn.input}
          value={String(form?.[k] ?? "")}
          onChange={(e) => setForm((f) => f && { ...f, [k]: e.target.value })}
        />
      ) : k === "status" ? (
        <select
          className={btn.input}
          value={form?.status}
          onChange={(e) => setForm((f) => f && { ...f, status: e.target.value as CaseStatus })}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          disabled={k === "id" && !isNew}
          className={btn.input}
          value={String(form?.[k] ?? "")}
          onChange={(e) => setForm((f) => f && { ...f, [k]: e.target.value })}
        />
      )}
      {errors[k] && <span className="text-destructive">{errors[k]}</span>}
    </label>
  );

  return (
    <div>
      <PageHeader
        module="Module 02"
        title="Case Management"
        desc="Every case keeps its own evidence collection. Select a case to make it the active workspace for all modules."
        badge={false}
        actions={
          <button
            className={btn.primary}
            disabled={!can("case:create")}
            title={can("case:create") ? "" : `${role} cannot create cases`}
            onClick={startNew}
          >
            <Plus className="h-4 w-4" />
            New case
          </button>
        }
      />
      {!account && <Link to="/auth" className="mb-4 block text-sm text-cyan">Sign in or sign up to create cases and save officer details</Link>}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="All cases" className="lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-2">Case ID</th>
                  <th>Title</th>
                  <th>Officer</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Files</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr
                    key={c.id}
                    className={`border-t border-border ${c.id === currentCaseId ? "bg-primary/5" : ""}`}
                  >
                    <td className="py-2 font-mono text-xs text-cyan">{c.id}</td>
                    <td>
                      {c.title}
                      {c.synthetic && (
                        <span className="ml-1 text-[10px] text-warning">(synthetic)</span>
                      )}
                    </td>
                    <td className="text-xs">{c.officerName}</td>
                    <td className="text-xs">{c.date}</td>
                    <td className="text-xs">{c.status}</td>
                    <td className="text-xs">
                      {allEvidence.filter((e) => e.caseId === c.id).length}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <button className={btn.ghost} onClick={() => selectCase(c.id)}>
                        <FolderOpen className="h-3.5 w-3.5" />
                        Open
                      </button>{" "}
                      <button
                        className={btn.ghost}
                        disabled={!can("case:edit")}
                        title={can("case:edit") ? "Edit" : `${role} cannot edit case details`}
                        onClick={() => {
                          setForm({ ...c });
                          setIsNew(false);
                          setErrors({});
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        {form ? (
          <Panel
            title={isNew ? "Create case" : `Edit ${form.id}`}
            right={
              <button onClick={() => setForm(null)}>
                <X className="h-4 w-4" />
              </button>
            }
          >
            <div className="space-y-2.5">
              {field("id", "Case ID")}
              {field("title", "Title")}
              {field("description", "Description")}
              <div className="grid grid-cols-2 gap-2">
                {field("officerName", "Investigating officer")}
                {field("officerRank", "Rank")}
                {field("officerBadge", "Badge / ID")}
                {field("date", "Date", "date")}
              </div>
              {field("station", "Police station / unit")}
              {field("status", "Status")}
              <Button className="w-full" disabled={saving} onClick={() => void submit()}>
                {saving ? "Saving…" : isNew ? "Create case" : "Save changes"}
              </Button>
            </div>
          </Panel>
        ) : (
          current && (
            <Panel title="Case workspace">
              <div className="font-mono text-xs text-cyan">{current.id}</div>
              <div className="mt-1 text-lg font-semibold">{current.title}</div>
              <p className="mt-2 text-sm text-muted-foreground">{current.description}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <dt className="text-muted-foreground">Officer</dt>
                <dd>
                  {current.officerRank} {current.officerName} ({current.officerBadge})
                </dd>
                <dt className="text-muted-foreground">Unit</dt>
                <dd>{current.station}</dd>
                <dt className="text-muted-foreground">Registered</dt>
                <dd>{current.date}</dd>
                <dt className="text-muted-foreground">Status</dt>
                <dd>{current.status}</dd>
                <dt className="text-muted-foreground">Evidence</dt>
                <dd>{allEvidence.filter((e) => e.caseId === current.id).length} files</dd>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/intake" className={btn.ghost}>
                  Add evidence
                </Link>
                <Link to="/timeline" className={btn.ghost}>
                  Timeline
                </Link>
                <Link to="/assistant" className={btn.ghost}>
                  Ask assistant
                </Link>
              </div>
            </Panel>
          )
        )}
      </div>
    </div>
  );
}
