/** MODULE 06 – AI Investigation Assistant (Stage 1: grounded mock answers, Ollama not connected). */
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { Bot, Send, User } from "lucide-react";
import { motion } from "framer-motion";
import { useSaakshi } from "@/hooks/use-saakshi";
import { NOT_FOUND, SUGGESTED } from "@/services/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { btn, DemoBadge, LabelChip, PageHeader, Panel } from "@/components/saakshi/ui";
import { RecordCard } from "@/components/saakshi/RecordView";
import type { AssistantAnswer } from "@/types";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Investigation Assistant · SAAKSHI-AI" },
      {
        name: "description",
        content: "Evidence-grounded investigation Q&A with source citations.",
      },
      { property: "og:title", content: "AI Investigation Assistant · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Evidence-grounded investigation Q&A with source citations.",
      },
    ],
  }),
  component: Assistant,
});

const NOT_FOUND_I18N: Record<string, string> = {
  English: NOT_FOUND,
  हिन्दी: "उपलब्ध साक्ष्य में नहीं मिला। (Not found in available evidence.)",
  தமிழ்: "கிடைக்கக்கூடிய சான்றுகளில் காணப்படவில்லை. (Not found in available evidence.)",
};

function Assistant() {
  const { currentCaseId } = useSaakshi();
  return <AssistantChat key={currentCaseId} />;
}
function AssistantChat() {
  const { records, log, lang, setLang, currentCaseId, askAssistant, evidence } = useSaakshi();
  const [msgs, setMsgs] = useState<{ q: string; a?: AssistantAnswer }[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);
  const demoCase = currentCaseId === "CASE-2026-0147" && evidence.every((e) => e.demo);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    if (question.length > 500) return;
    setInput("");
    setBusy(true);
    setMsgs((m) => [...m, { q: question }]);
    try {
    const a = await askAssistant(question);
    setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, a } : x)));
    log(
      "AI question asked",
      currentCaseId,
      `Q: ${question} → ${a.notFound ? "Not found" : `${a.statements.length} cited statements`}`,
    );
    } catch {
      toast.error("Could not answer this question. Please try again.");
      setMsgs((m) => m.map((x, i) => i === m.length - 1 ? { ...x, a: { question, statements: [], notFound: true } } : x));
    } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader
        module="Module 06"
        title="AI Investigation Assistant"
        desc="Answers use only the evidence in the active case. Every statement is labelled and cited back to the source record."
        badge={false}
        actions={
          <>
            <DemoBadge text={demoCase ? "SIMULATED – Ollama not connected" : "LOCAL EVIDENCE SEARCH – No AI model"} />
            <select
              className={`${btn.input} w-auto`}
              value={lang}
              onChange={(e) => setLang(e.target.value as typeof lang)}
            >
              {["English", "हिन्दी", "தமிழ்"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <Panel className="flex h-[70vh] flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {msgs.length === 0 && (
              <div className="grid h-full place-items-center text-center text-sm text-muted-foreground">
                <div>
                  <Bot className="mx-auto mb-2 h-10 w-10 text-cyan" />
                  Ask about the evidence, or pick a suggested question.
                  <br />
                  <span className="text-xs">Unsupported questions return "{NOT_FOUND}"</span>
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-end gap-2">
                  <div className="max-w-[80%] rounded-lg bg-primary/15 px-3 py-2 text-sm">
                    {m.q}
                  </div>
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div className="flex gap-2">
                  <Bot className="h-6 w-6 shrink-0 text-cyan" />
                  <div className="min-w-0 flex-1 rounded-lg border border-border bg-background/40 p-3 text-sm">
                    {!m.a ? (
                      <div className="flex gap-1">
                        {[0, 1, 2].map((d) => (
                          <motion.span
                            key={d}
                            className="h-2 w-2 rounded-full bg-cyan"
                            animate={{ opacity: [0.2, 1, 0.2] }}
                            transition={{ repeat: Infinity, duration: 1, delay: d * 0.2 }}
                          />
                        ))}
                      </div>
                    ) : m.a.notFound ? (
                      <span>{NOT_FOUND_I18N[lang]}</span>
                    ) : (
                      <div className="space-y-3">
                        {lang !== "English" && (
                          <div className="rounded bg-warning/10 px-2 py-1 text-[11px] text-warning">
                            Hindi/Tamil generation requires the local LLM (Stage 3). Showing the
                            English answer.
                          </div>
                        )}
                        {m.a.statements.map((s, j) => (
                          <div key={j}>
                            <div className="mb-1 flex items-start gap-2">
                              <LabelChip label={s.label} />
                              <span>{s.text}</span>
                            </div>
                            <div className="space-y-1 pl-2">
                              {s.recordIds.map((rid) => {
                                const r = records.find((x) => x.id === rid);
                                return r ? (
                                  <RecordCard key={rid} r={r} compact />
                                ) : (
                                  <div key={rid} className="text-[11px] text-destructive">
                                    Citation {rid} not found
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                        <div className="text-[10px] text-muted-foreground">
                          {demoCase ? "Simulated demo response; no AI model connected." : "Extracted from supplied source records; not generated by an AI model. Source claims are not independently verified."}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={end} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(input);
            }}
            className="mt-3 flex gap-2"
          >
            <input
              className={btn.input}
              maxLength={500}
              placeholder="Ask about the case evidence…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button size="icon" aria-label="Send question" disabled={busy || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Panel>
        <div className="space-y-4">
          <Panel title="Suggested questions">
            <div className="space-y-1.5">
              {SUGGESTED.map((s) => (
                <Button variant="outline"
                  key={s.question}
                  onClick={() => ask(s.question)}
                  disabled={busy}
                  className="h-auto w-full justify-start whitespace-normal text-left text-xs"
                >
                  {s.question}
                </Button>
              ))}
            </div>
          </Panel>
          <Panel title="Planned RAG pipeline (Stage 3)">
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• Ollama local LLM (offline)</li>
              <li>• SQL tool → structured records (SQLite)</li>
              <li>• Semantic search → conversations (ChromaDB/FAISS)</li>
              <li>• Timeline, graph & transaction tools</li>
              <li>• Citation enforcement: uncited claims are dropped</li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
