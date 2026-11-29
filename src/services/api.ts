/**
 * TYPED API SERVICE LAYER
 * ------------------------------------------------------------
 * Stage 1: every function reads from src/mock and runs in the browser.
 * Stage 2+: replace the bodies with fetch(`${API_BASE}/...`) calls to FastAPI.
 * UI code only imports from here, so the swap does not touch components.
 */
import type {
  AssistantAnswer,
  Case,
  Correlation,
  Entity,
  Evidence,
  EvidenceRecord,
  Transaction,
  User,
} from "@/types";
import { CASES, CORRELATIONS, DEMO_CASE_ID, DEMO_FILES, ENTITIES, IDS, USERS } from "@/mock/data";
import { NOT_FOUND, SUGGESTED } from "@/mock/assistant";
import { parseEvidence } from "@/utils/parsers";
import { sha256Hex } from "@/utils/hash";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { searchRecords, summarizeRecords } from "./evidence-analysis";

export const API_BASE = "http://localhost:8000/api"; // FastAPI (Stage 2)
export const BACKEND_CONNECTED = false;

export async function getUsers(): Promise<User[]> {
  return USERS;
}
export async function getCases(): Promise<Case[]> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return CASES.map((c) => ({ ...c }));
  const { data, error } = await supabase.from("investigation_cases").select("data").eq("user_id", auth.user.id);
  if (error) throw error;
  const saved = (data ?? []).map((row) => row.data as unknown as Case);
  return [...saved, ...CASES.filter((c) => !saved.some((s) => s.id === c.id)).map((c) => ({ ...c }))];
}
export async function saveCase(c: Case): Promise<void> {
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Sign in to save case changes.");
  const { error } = await supabase.from("investigation_cases").upsert({ user_id: auth.user.id, case_id: c.id, data: c as unknown as Json, updated_at: new Date().toISOString() });
  if (error) throw error;
}
export async function getEntities(caseId: string): Promise<Entity[]> {
  return ENTITIES.filter((e) => e.caseId === caseId);
}
export async function getCorrelations(caseId: string): Promise<Correlation[]> {
  return CORRELATIONS.filter((c) => c.caseId === caseId);
}

/** Seed evidence; SHA-256 of each original is computed for real in the browser. */
export async function getEvidence(): Promise<Evidence[]> {
  const demo = await Promise.all(
    DEMO_FILES.map(async (f) => ({
      id: f.id,
      caseId: DEMO_CASE_ID,
      filename: f.filename,
      type: f.type,
      mime: f.mime,
      size: f.size ?? new TextEncoder().encode(f.content).length,
      uploadedAt: f.at,
      uploadedBy: "Insp. Shikha",
      status: "Parsed (demo)" as const,
      originalContent: f.content,
      workingContent: f.working ?? f.content,
      originalHash: await sha256Hex(f.content),
      ownerIdentifier: f.type === "whatsapp" ? IDS.VICTIM : undefined,
      demo: true,
    })),
  );
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return demo;
  const { data, error } = await supabase.from("investigation_evidence").select("data,storage_path").eq("user_id", auth.user.id);
  if (error) throw error;
  const saved = (data ?? []).map((row) => ({ ...(row.data as unknown as Evidence), storagePath: row.storage_path ?? undefined }));
  return [...demo.filter((e) => !saved.some((s) => s.id === e.id)), ...saved];
}

export async function saveEvidence(ev: Evidence, c: Case): Promise<void> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Sign in to save evidence.");
  await saveCase(c);
  let storagePath = ev.storagePath;
  if (ev.file && !storagePath) {
    storagePath = `${auth.user.id}/${ev.id}/${ev.filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error } = await supabase.storage.from("evidence-originals").upload(storagePath, ev.file, { upsert: false });
    if (error) throw error;
  }
  const { file: _file, ...metadata } = ev;
  const { error } = await supabase.from("investigation_evidence").upsert({ user_id: auth.user.id, evidence_id: ev.id, case_id: ev.caseId, data: metadata as unknown as Json, storage_path: storagePath ?? null });
  if (error) throw error;
  ev.storagePath = storagePath;
}

export async function originalBytes(ev: Evidence): Promise<ArrayBuffer | string> {
  if (ev.file) return ev.file.arrayBuffer();
  if (ev.storagePath) {
    const { data, error } = await supabase.storage.from("evidence-originals").download(ev.storagePath);
    if (error) throw error;
    return data.arrayBuffer();
  }
  return ev.workingContent ?? ev.originalContent ?? "";
}

/** Parse every evidence file of a case into normalised records (always from the ORIGINAL). */
export function deriveRecords(evidence: Evidence[]): EvidenceRecord[] {
  return evidence.flatMap((ev) => {
    if (!ev.originalContent) return [];
    return parseEvidence(ev, ev.originalContent).map((r) =>
      ev.type === "whatsapp" && ev.ownerIdentifier && r.sender !== ev.ownerIdentifier
        ? { ...r, receiver: ev.ownerIdentifier }
        : r,
    );
  });
}

/** Transactions from bank records. Level: 1 = victim debit, 2+ = onward layers. */
export function deriveTransactions(records: EvidenceRecord[]): Transaction[] {
  const tx = records
    .filter((r) => r.category === "transaction" && r.timestamp && r.amount)
    .map((r) => {
      const c = r.originalLine.split(",");
      return {
        id: c[0] ?? r.id,
        caseId: r.caseId,
        evidenceId: r.evidenceId,
        recordId: r.id,
        timestamp: r.timestamp as string,
        from: c[2] ?? "",
        to: c[3] ?? "",
        amount: r.amount as number,
        mode: (c[6] as Transaction["mode"]) ?? "UPI",
        reference: c[7] ?? "",
        level: 0,
        upi: c[4],
      };
    });
  // compute layer depth from the first sender
  const depth = new Map<string, number>();
  const sources = new Set(tx.map((t) => t.from).filter((f) => !tx.some((t) => t.to === f)));
  sources.forEach((s) => depth.set(s, 0));
  for (let i = 0; i < 5; i++)
    tx.forEach((t) => {
      const d = depth.get(t.from);
      if (d !== undefined) depth.set(t.to, Math.max(depth.get(t.to) ?? 0, d + 1));
    });
  return tx
    .map(({ upi: _u, ...t }) => ({ ...t, level: (depth.get(t.from) ?? 0) + 1 }))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

export interface GraphNode {
  id: string;
  label: string;
  type: Entity["type"];
  value: string;
  degree: number;
}
export interface GraphEdge {
  source: string;
  target: string;
  kind: "call" | "message" | "transaction" | "email" | "mention" | "linked";
  weight: number;
  amount?: number;
  recordIds: string[];
}

/** Graph JSON in the same shape NetworkX node_link_data will produce in Stage 2. */
export function buildGraph(
  records: EvidenceRecord[],
  entities: Entity[],
  transactions: Transaction[],
) {
  const byValue = new Map(entities.map((e) => [e.value, e]));
  const edges = new Map<string, GraphEdge>();
  const add = (
    a: string | undefined,
    b: string | undefined,
    kind: GraphEdge["kind"],
    rid: string,
    amount?: number,
  ) => {
    const ea = a ? byValue.get(a) : undefined,
      eb = b ? byValue.get(b) : undefined;
    if (!ea || !eb || ea.id === eb.id) return;
    const [s, t] =
      kind === "transaction" ? [ea.id, eb.id] : ([ea.id, eb.id].sort() as [string, string]);
    const key = `${s}|${t}|${kind}`;
    const e = edges.get(key) ?? { source: s, target: t, kind, weight: 0, amount: 0, recordIds: [] };
    e.weight++;
    if (amount) e.amount = (e.amount ?? 0) + amount;
    if (!e.recordIds.includes(rid)) e.recordIds.push(rid);
    edges.set(key, e);
  };
  records.forEach((r) => {
    if (r.category === "transaction") return;
    if (r.sender && r.receiver)
      add(
        r.sender,
        r.receiver,
        r.category === "call" ? "call" : r.category === "email" ? "email" : "message",
        r.id,
      );
    r.entities
      .filter((x) => x !== r.sender && x !== r.receiver)
      .forEach((x) => add(r.sender, x, "mention", r.id));
  });
  transactions.forEach((t) => add(t.from, t.to, "transaction", t.recordId, t.amount));
  records
    .filter((r) => r.category === "transaction")
    .forEach((r) => {
      const c = r.originalLine.split(",");
      if (c[4]) add(c[4], c[3], "linked", r.id);
    });
  const list = Array.from(edges.values());
  const deg = new Map<string, number>();
  list.forEach((e) => {
    deg.set(e.source, (deg.get(e.source) ?? 0) + 1);
    deg.set(e.target, (deg.get(e.target) ?? 0) + 1);
  });
  const nodes: GraphNode[] = entities.map((e) => ({
    id: e.id,
    label: e.label,
    type: e.type,
    value: e.value,
    degree: deg.get(e.id) ?? 0,
  }));
  return { nodes, edges: list };
}

/** AI assistant – Stage 1 returns pre-written grounded answers only. */
export async function askAssistant(question: string, records: EvidenceRecord[], demo = false): Promise<AssistantAnswer> {
  const q = question.trim().toLowerCase().replace(/[?.!]/g, "");
  const hit = SUGGESTED.find((s) => s.question.toLowerCase().replace(/[?.!]/g, "") === q);
  if (demo && hit && hit.statements.every((s) => s.recordIds.every((id) => records.some((r) => r.id === id)))) return hit;
  return searchRecords(question, records);
}
export { summarizeRecords };
export { NOT_FOUND, SUGGESTED };
