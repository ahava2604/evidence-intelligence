import type { AssistantAnswer, EvidenceRecord } from "@/types";

/** Deterministic extraction only: never infer guilt or invent case facts. */
export function summarizeRecords(records: EvidenceRecord[], question = "Generate an investigation summary."): AssistantAnswer {
  if (!records.length) return { question, statements: [], notFound: true };
  const categories = [...new Set(records.map((r) => r.category))];
  return {
    question,
    statements: categories.map((category) => {
      const group = records.filter((r) => r.category === category);
      const amounts = group.filter((r) => r.amount !== undefined && Number.isFinite(r.amount));
      const total = amounts.reduce((sum, r) => sum + (r.amount ?? 0), 0);
      return {
        label: "Analytical Observation" as const,
        text: `${group.length} ${category} records extracted from ${new Set(group.map((r) => r.evidenceId)).size} supplied file(s).${amounts.length ? ` Recorded transaction amounts sum to INR ${total.toLocaleString("en-IN")}; this is not a net loss calculation.` : ""} First record: ${group[0]?.content ?? ""}`,
        recordIds: group.map((r) => r.id),
      };
    }),
  };
}

export function searchRecords(question: string, records: EvidenceRecord[]): AssistantAnswer {
  const q = question.toLowerCase();
  if (/summary|summari[sz]e|what happened|overview/.test(q)) return summarizeRecords(records, question);
  let matches: EvidenceRecord[];
  if (/money|payment|financial|transfer|transaction/.test(q)) {
    matches = records.filter((r) => r.category === "transaction" || r.flags?.includes("money-related") || /money|payment|transfer|upi|₹|\brs\b/i.test(r.content));
  } else if (/conversation|message|chat/.test(q)) {
    matches = records.filter((r) => r.category === "message" || r.category === "email");
    if (/suspicious/.test(q)) matches = matches.filter((r) => /arrest|threat|secret|warrant|giraft|mat batana|transfer|upi/i.test(r.content));
  } else if (/entities.*multiple|identifiers.*multiple/.test(q)) {
    const values = [...new Set(records.flatMap((r) => r.entities))].filter((value) => new Set(records.filter((r) => r.entities.includes(value)).map((r) => r.evidenceId)).size > 1);
    return { question, statements: values.map((value) => ({ label: "Analytical Observation", text: `${value} appears in multiple supplied files; this does not establish identity.`, recordIds: records.filter((r) => r.entities.includes(value)).map((r) => r.id) })), ...(!values.length ? { notFound: true } : {}) };
  } else {
    const ignore = new Set(["what", "which", "where", "when", "show", "find", "tell", "about", "does", "have", "with", "from", "this", "that", "case", "evidence", "available", "records", "please", "involving"]);
    const words = (q.match(/[\p{L}\p{N}@.+-]+/gu) ?? []).filter((w) => w.length > 2 && !ignore.has(w));
    matches = words.length ? records.filter((r) => words.some((w) => `${r.content} ${r.sender ?? ""} ${r.receiver ?? ""} ${r.entities.join(" ")}`.toLowerCase().includes(w))) : [];
  }
  return {
    question,
    statements: matches.slice(0, 30).map((r) => ({ label: "Analytical Observation", text: `Source record: ${r.content}`, recordIds: [r.id] })),
    ...(!matches.length ? { notFound: true } : {}),
  };
}