/**
 * Shared data model for SAAKSHI-AI.
 * Every module reads these same entities – no per-module copies.
 * The FastAPI backend (Stage 2+) will return these exact shapes.
 */
export type Role = "Administrator" | "Investigating Officer" | "Forensic Analyst";
export type CaseStatus = "Open" | "Under Investigation" | "Pending Forensics" | "Closed";

export interface User { id: string; name: string; role: Role; badge: string; }

export interface Case {
  id: string; title: string; description: string;
  officerName: string; officerRank: string; officerBadge: string; station: string;
  date: string; status: CaseStatus; synthetic: boolean;
}

export type EvidenceType = "whatsapp" | "cdr" | "bank" | "image" | "email" | "pdf" | "audio" | "video" | "other";
export type ProcessingStatus = "Queued" | "Processed" | "Parsed (demo)" | "Requires backend";

export interface Evidence {
  id: string; caseId: string; filename: string; type: EvidenceType; size: number; mime: string;
  uploadedAt: string; uploadedBy: string; status: ProcessingStatus;
  /** SHA-256 recorded at intake (computed in browser via Web Crypto). */
  originalHash?: string;
  /** Last verification result. */
  lastVerified?: { at: string; currentHash: string; match: boolean };
  /** Demo text content (synthetic) – original is never modified. */
  originalContent?: string;
  /** Working copy content (may diverge – used for tamper demo). */
  workingContent?: string;
  /** Real uploaded file kept in memory for re-hashing. */
  file?: File;
  /** Identifier of the device owner (e.g. chat export from victim's phone). */
  ownerIdentifier?: string;
  demo: boolean;
}

export type RecordCategory = "call" | "message" | "transaction" | "email" | "metadata" | "document";

export interface EvidenceRecord {
  id: string; caseId: string; evidenceId: string;
  /** ISO timestamp normalised to IST, or null if missing. */
  timestamp: string | null;
  /** Original timezone as stored in source. */
  sourceTz?: "IST" | "UTC";
  sender?: string; receiver?: string; entities: string[];
  category: RecordCategory; content: string;
  sourceFile: string; sourceLine: number; originalLine: string;
  amount?: number; flags?: string[];
}

export type EntityType = "phone" | "email" | "upi" | "account" | "device" | "person";
export interface Entity { id: string; caseId: string; type: EntityType; value: string; label: string; note?: string; }

export interface Transaction {
  id: string; caseId: string; evidenceId: string; recordId: string;
  timestamp: string; from: string; to: string; amount: number; mode: "UPI" | "IMPS" | "NEFT"; reference: string; level: number;
}

export interface Correlation {
  id: string; caseId: string; title: string; description: string;
  kind: "entity-match" | "event-sequence" | "timestamp-conflict" | "repeated-identifier" | "timezone-mismatch";
  recordIds: string[]; evidenceIds: string[]; confidence: "High" | "Medium" | "Low"; confidenceNote: string;
}

export interface AuditEntry { id: string; at: string; user: string; role: Role; action: string; target: string; caseId?: string; detail?: string; }

export type StatementLabel = "Verified Fact" | "Analytical Observation" | "Unverified Lead";
export interface AssistantStatement { text: string; label: StatementLabel; recordIds: string[]; }
export interface AssistantAnswer { question: string; statements: AssistantStatement[]; notFound?: boolean; }
