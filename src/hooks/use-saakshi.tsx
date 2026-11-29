/**
 * Global investigation store (React context).
 * Holds the ONE shared data model; every module reads the selected case's
 * evidence, records, transactions, graph and audit trail from here.
 * Data lives in memory for Stage 1 (resets on reload); Stage 2 persists in SQLite.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { AuditEntry, Case, Correlation, Entity, Evidence, Role, User } from "@/types";
import * as api from "@/services/api";
import { sha256Hex } from "@/utils/hash";
import { detectType } from "@/utils/parsers";
import { DEMO_CASE_ID } from "@/mock/data";
import type { User as AccountUser } from "@supabase/supabase-js";
import type { AssistantAnswer } from "@/types";

export type Permission =
  | "case:create"
  | "case:edit"
  | "evidence:upload"
  | "evidence:verify"
  | "evidence:workingcopy"
  | "report:generate"
  | "audit:export";
const PERMS: Record<Role, Permission[]> = {
  Administrator: [
    "case:create",
    "case:edit",
    "evidence:upload",
    "evidence:verify",
    "evidence:workingcopy",
    "report:generate",
    "audit:export",
  ],
  "Investigating Officer": [
    "case:create",
    "case:edit",
    "evidence:upload",
    "evidence:verify",
    "report:generate",
  ],
  "Forensic Analyst": ["evidence:verify", "evidence:workingcopy", "report:generate"],
};
export type Lang = "English" | "हिन्दी" | "தமிழ்";

interface Ctx {
  loaded: boolean;
  account: AccountUser | null;
  user: User;
  users: User[];
  role: Role;
  setRole: (r: Role) => void;
  can: (p: Permission) => boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  cases: Case[];
  currentCase: Case | undefined;
  currentCaseId: string;
  selectCase: (id: string) => void;
  saveCase: (c: Case, isNew: boolean) => Promise<boolean>;
  askAssistant: (question: string) => Promise<AssistantAnswer>;
  reportSummary: AssistantAnswer;
  allEvidence: Evidence[];
  evidence: Evidence[];
  addFiles: (files: File[]) => Promise<void>;
  verifyEvidence: (id: string) => Promise<void>;
  resetWorkingCopy: (id: string) => void;
  records: ReturnType<typeof api.deriveRecords>;
  transactions: ReturnType<typeof api.deriveTransactions>;
  entities: Entity[];
  correlations: Correlation[];
  graph: ReturnType<typeof api.buildGraph>;
  audit: AuditEntry[];
  log: (action: string, target: string, detail?: string) => void;
}
const C = createContext<Ctx | null>(null);
let seq = 0;
const nid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

export function SaakshiProvider({ children, account }: { children: ReactNode; account: AccountUser | null }) {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRoleState] = useState<Role>("Investigating Officer");
  const [lang, setLang] = useState<Lang>("English");
  const [cases, setCases] = useState<Case[]>([]);
  const [allEvidence, setEvidence] = useState<Evidence[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [entitiesAll, setEntities] = useState<Entity[]>([]);
  const [corrAll, setCorr] = useState<Correlation[]>([]);
  const [currentCaseId, setCurrentCaseId] = useState(DEMO_CASE_ID);
  const [loaded, setLoaded] = useState(false);

  const user = account ? { id: account.id, name: account.email ?? "Investigator", role, badge: "Personal account" } : users.find((u) => u.role === role) ?? {
    id: "U-?",
    name: "Loading…",
    role,
    badge: "",
  };

  const log = useCallback(
    (action: string, target: string, detail?: string) => {
      setAudit((a) => [
        {
          id: nid("AUD"),
          at: new Date().toISOString(),
          user: user.name,
          role,
          action,
          target,
          caseId: currentCaseId,
          detail,
        },
        ...a,
      ]);
    },
    [user.name, role, currentCaseId],
  );

  useEffect(() => {
    (async () => {
      const [u, c, ev, en, co] = await Promise.all([
        api.getUsers(),
        api.getCases(),
        api.getEvidence(),
        api.getEntities(DEMO_CASE_ID),
        api.getCorrelations(DEMO_CASE_ID),
      ]);
      setUsers(u);
      setCases(c);
      setEvidence(ev);
      setEntities(en);
      setCorr(co);
      setAudit(
        ev
          .map((e) => ({
            id: nid("AUD"),
            at: e.uploadedAt,
            user: e.uploadedBy,
            role: "Investigating Officer" as Role,
            action: "Evidence registered + SHA-256 computed",
            target: e.id,
            caseId: e.caseId,
            detail: `${e.filename} · ${e.originalHash}`,
          }))
          .reverse(),
      );
      setLoaded(true);
    })().catch((e) => {
      console.error(e);
      toast.error("Could not load demo data");
    });
  }, []);

  const can = useCallback((p: Permission) => PERMS[role].includes(p) && (Boolean(account) || p === "report:generate" || p === "evidence:verify"), [role, account]);
  const setRole = (r: Role) => {
    setRoleState(r);
    setAudit((a) => [
      {
        id: nid("AUD"),
        at: new Date().toISOString(),
        user: users.find((u) => u.role === r)?.name ?? r,
        role: r,
        action: "Role switched (demo)",
        target: r,
      },
      ...a,
    ]);
    toast.info(`Now acting as ${r}`);
  };
  const selectCase = (id: string) => {
    setCurrentCaseId(id);
    log("Case opened", id);
  };

  const saveCase = async (c: Case, isNew: boolean) => {
    if (!can(isNew ? "case:create" : "case:edit")) {
      toast.error("Your role cannot modify case details");
      return false;
    }
    try {
      await api.saveCase(c);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save case changes");
      return false;
    }
    setCases((cs) => (isNew ? [c, ...cs] : cs.map((x) => (x.id === c.id ? c : x))));
    log(isNew ? "Case created" : "Case modified", c.id, c.title);
    toast.success(isNew ? `Case ${c.id} created` : `Case ${c.id} updated`);
    if (isNew) setCurrentCaseId(c.id);
    return true;
  };

  const addFiles = async (files: File[]) => {
    if (!can("evidence:upload")) {
      toast.error("Your role cannot upload evidence");
      return;
    }
    for (const f of files) {
      try {
        if (f.size > 200 * 1024 * 1024) {
          toast.error(`${f.name}: exceeds 200 MB browser limit`);
          continue;
        }
        const buf = await f.arrayBuffer();
        const hash = await sha256Hex(buf);
        const type = detectType(f.name, f.type);
        const isText = ["whatsapp", "cdr", "bank", "email"].includes(type);
        const text = isText ? new TextDecoder().decode(buf) : undefined;
        const n = allEvidence.filter((e) => e.caseId === currentCaseId).length + 1;
        const ev: Evidence = {
          id: `EV-${currentCaseId.split("-").pop()}-${String(n).padStart(3, "0")}U${(seq++).toString(36)}`,
          caseId: currentCaseId,
          filename: f.name,
          type,
          size: f.size,
          mime: f.type || "application/octet-stream",
          uploadedAt: new Date().toISOString(),
          uploadedBy: user.name,
          status: isText ? "Processed" : "Requires backend",
          originalHash: hash,
          originalContent: text,
          workingContent: text,
          file: f,
          demo: false,
        };
        const c = cases.find((item) => item.id === currentCaseId);
        if (!c) throw new Error("Select a case before uploading evidence.");
        await api.saveEvidence(ev, c);
        setEvidence((e) => [...e, ev]);
        log("Evidence uploaded + SHA-256 computed", ev.id, `${f.name} · ${hash}`);
        toast.success(`${f.name} registered`, { description: `SHA-256 ${hash.slice(0, 16)}…` });
      } catch (e) {
        console.error(e);
        toast.error(`Failed to process ${f.name}`);
      }
    }
  };

  const verifyEvidence = async (id: string) => {
    const ev = allEvidence.find((e) => e.id === id);
    if (!ev) return;
    if (!can("evidence:verify")) return;
    let current: string;
    try {
      current = await sha256Hex(await api.originalBytes(ev));
    } catch {
      toast.error("Could not retrieve the original file for verification");
      return;
    }
    const match = current === ev.originalHash;
    const at = new Date().toISOString();
    setEvidence((es) =>
      es.map((e) =>
        e.id === id ? { ...e, lastVerified: { at, currentHash: current, match } } : e,
      ),
    );
    log(
      match ? "Integrity verified – hash match" : "Integrity check – HASH MISMATCH",
      id,
      `current ${current}`,
    );
    if (match) toast.success(`${ev.filename}: hash matches original`);
    else
      toast.error(`${ev.filename}: hash MISMATCH`, {
        description: "Working copy differs from registered original.",
      });
  };

  const resetWorkingCopy = (id: string) => {
    if (!can("evidence:workingcopy")) {
      toast.error("Only Forensic Analyst / Administrator can recreate working copies");
      return;
    }
    setEvidence((es) =>
      es.map((e) =>
        e.id === id ? { ...e, workingContent: e.originalContent, lastVerified: undefined } : e,
      ),
    );
    log("Working copy recreated from read-only original", id);
    toast.success("Fresh working copy created from original");
  };

  const evidence = useMemo(
    () => allEvidence.filter((e) => e.caseId === currentCaseId),
    [allEvidence, currentCaseId],
  );
  const records = useMemo(
    () =>
      api
        .deriveRecords(evidence)
        .sort((a, b) => (a.timestamp ?? "9").localeCompare(b.timestamp ?? "9")),
    [evidence],
  );
  const transactions = useMemo(() => api.deriveTransactions(records), [records]);
  const entities = useMemo(
    () => entitiesAll.filter((e) => e.caseId === currentCaseId),
    [entitiesAll, currentCaseId],
  );
  const correlations = useMemo(
    () => corrAll.filter((c) => c.caseId === currentCaseId),
    [corrAll, currentCaseId],
  );
  const graph = useMemo(
    () => api.buildGraph(records, entities, transactions),
    [records, entities, transactions],
  );

  const value: Ctx = {
    loaded,
    account,
    askAssistant: (question) => api.askAssistant(question, records, currentCaseId === DEMO_CASE_ID && evidence.every((e) => e.demo)),
    reportSummary: api.summarizeRecords(records),
    user,
    users,
    role,
    setRole,
    can,
    lang,
    setLang,
    cases,
    currentCase: cases.find((c) => c.id === currentCaseId),
    currentCaseId,
    selectCase,
    saveCase,
    allEvidence,
    evidence,
    addFiles,
    verifyEvidence,
    resetWorkingCopy,
    records,
    transactions,
    entities,
    correlations,
    graph,
    audit,
    log,
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useSaakshi() {
  const c = useContext(C);
  if (!c) throw new Error("useSaakshi must be used inside SaakshiProvider");
  return c;
}
