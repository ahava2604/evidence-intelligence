/** MODULE 03 – Evidence Intake Centre: drag-and-drop upload with real in-browser SHA-256. */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Eye, UploadCloud, X } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, Mono, PageHeader, Panel } from "@/components/saakshi/ui";
import type { Evidence } from "@/types";
import { bytes, fmtTime } from "@/utils/format";

export const Route = createFileRoute("/intake")({
  head: () => ({
    meta: [
      { title: "Evidence Intake Centre · SAAKSHI-AI" },
      {
        name: "description",
        content: "Upload digital evidence and register SHA-256 fingerprints.",
      },
      { property: "og:title", content: "Evidence Intake Centre · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Upload digital evidence and register SHA-256 fingerprints.",
      },
    ],
  }),
  component: Intake,
});

const ACCEPT = ".txt,.csv,.jpg,.jpeg,.png,.eml,.pdf,audio/*,video/*";

function Preview({ ev, onClose }: { ev: Evidence; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!ev.file) return;
    const u = URL.createObjectURL(ev.file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [ev.file]);
  return (
    <Panel
      title={`Preview · ${ev.filename}`}
      right={
        <button onClick={onClose}>
          <X className="h-4 w-4" />
        </button>
      }
    >
      {url && ev.type === "image" && (
        <img src={url} alt={ev.filename} className="max-h-96 rounded" />
      )}
      {url && ev.type === "audio" && <audio controls src={url} className="w-full" />}
      {url && ev.type === "video" && (
        <video controls src={url} className="max-h-96 w-full rounded" />
      )}
      {url && ev.type === "pdf" && (
        <iframe src={url} title={ev.filename} className="h-96 w-full rounded bg-background" />
      )}
      {ev.originalContent && (
        <pre className="max-h-96 overflow-auto rounded bg-background/60 p-3 font-mono text-[11px] whitespace-pre-wrap">
          {ev.originalContent}
        </pre>
      )}
      {!url && !ev.originalContent && (
        <p className="text-sm text-muted-foreground">
          Demo placeholder – no binary content in Stage 1.
        </p>
      )}
      <p className="mt-2 text-[11px] text-muted-foreground">
        Read-only view of the original. Preview never modifies evidence.
      </p>
    </Panel>
  );
}

function Intake() {
  const { evidence, addFiles, can, role, log } = useSaakshi();
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Evidence | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const allowed = can("evidence:upload");
  const handle = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    await addFiles(Array.from(files));
    setBusy(false);
  };

  return (
    <div>
      <PageHeader
        module="Module 03"
        title="Evidence Intake Centre"
        desc="Files are fingerprinted with SHA-256 in your browser (Web Crypto API) at the moment of intake. Text formats (WhatsApp .txt, CDR/bank .csv, .eml) are parsed immediately; media and PDF parsing need the backend."
        badge={false}
      />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (allowed) void handle(e.dataTransfer.files);
        }}
        onClick={() => allowed && input.current?.click()}
        className={`glass flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed p-10 text-center transition ${drag ? "border-cyan bg-cyan/5 glow" : ""} ${!allowed ? "cursor-not-allowed opacity-50" : ""}`}
      >
        <UploadCloud className={`h-10 w-10 text-cyan ${busy ? "animate-pulse" : ""}`} />
        <div className="font-medium">
          {busy
            ? "Hashing & registering…"
            : allowed
              ? "Drop evidence files here or click to browse"
              : `${role} cannot upload evidence`}
        </div>
        <div className="text-xs text-muted-foreground">
          WhatsApp .txt · CDR .csv · UPI/bank .csv · JPG/PNG · .eml · PDF · audio · video (max 200
          MB each)
        </div>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            void handle(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <Panel title={`Evidence register (${evidence.length})`} className="mt-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-2">Evidence ID</th>
                <th>Filename</th>
                <th>Type</th>
                <th>Size</th>
                <th>Uploaded</th>
                <th>Status</th>
                <th>SHA-256</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {evidence.map((e) => (
                <tr key={e.id} className="border-t border-border align-top">
                  <td className="py-2 font-mono text-xs text-cyan">{e.id}</td>
                  <td className="text-xs">
                    {e.filename}
                    {e.demo && <span className="ml-1 text-[10px] text-warning">demo</span>}
                  </td>
                  <td className="text-xs uppercase">{e.type}</td>
                  <td className="text-xs">{bytes(e.size)}</td>
                  <td className="text-xs">{fmtTime(e.uploadedAt)}</td>
                  <td className="text-xs">
                    <span
                      className={`rounded px-1.5 py-0.5 ${e.status === "Requires backend" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}
                    >
                      {e.status}
                    </span>
                  </td>
                  <td className="max-w-[16rem]">
                    <Mono className="text-muted-foreground">{e.originalHash}</Mono>
                  </td>
                  <td>
                    <button
                      className={btn.ghost}
                      onClick={() => {
                        setPreview(e);
                        log("Evidence accessed (preview)", e.id);
                      }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {preview && (
        <div className="mt-4">
          <Preview ev={preview} onClose={() => setPreview(null)} />
        </div>
      )}
    </div>
  );
}
