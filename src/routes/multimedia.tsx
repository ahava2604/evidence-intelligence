/** MODULE 10 – Multimedia Forensics Lab: image EXIF/ELA, audio transcript, video frames. */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Film, ImageIcon, Mic, ChevronLeft, ChevronRight } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, DemoBadge, PageHeader, Panel } from "@/components/saakshi/ui";

export const Route = createFileRoute("/multimedia")({
  head: () => ({
    meta: [
      { title: "Multimedia Forensics Lab · SAAKSHI-AI" },
      {
        name: "description",
        content: "EXIF, error level analysis prototype, audio transcript and video frame tools.",
      },
      { property: "og:title", content: "Multimedia Forensics Lab · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "EXIF, error level analysis prototype, audio transcript and video frame tools.",
      },
    ],
  }),
  component: Lab,
});

/** Synthetic stand-in for the warrant screenshot (no real document is used). */
const DEMO_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="720"><rect width="540" height="720" fill="#f4f1e8"/><rect x="20" y="20" width="500" height="680" fill="none" stroke="#333" stroke-width="3"/><text x="270" y="80" font-size="22" text-anchor="middle" font-family="serif" font-weight="bold">ARREST WARRANT</text><text x="270" y="110" font-size="13" text-anchor="middle" font-family="serif">SYNTHETIC DEMO – NOT A REAL DOCUMENT</text><g font-family="serif" font-size="14"><text x="50" y="180">Case No: CBI/ML/2026/7781</text><text x="50" y="215">Name: Smt. K. D. (victim)</text><text x="50" y="250">Offence: Money Laundering</text><text x="50" y="285">Issued: 14/03/2026</text></g><rect x="300" y="520" width="170" height="40" fill="#fff" /><text x="385" y="545" font-size="16" text-anchor="middle" fill="#a00" font-family="sans-serif">NON-BAILABLE</text><circle cx="140" cy="560" r="55" fill="none" stroke="#2a3a8a" stroke-width="4"/><text x="140" y="565" font-size="12" text-anchor="middle" fill="#2a3a8a">SEAL</text></svg>`,
  );

function useImageUrl(file?: File) {
  const [u, setU] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setU(null);
      return;
    }
    const x = URL.createObjectURL(file);
    setU(x);
    return () => URL.revokeObjectURL(x);
  }, [file]);
  return u;
}

/** Error Level Analysis prototype: re-encode as JPEG q=0.9 and amplify the per-pixel difference. */
async function ela(src: string, scale = 18): Promise<string> {
  const load = (s: string) =>
    new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = s;
    });
  const img = await load(src);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth || 540;
  c.height = img.naturalHeight || 720;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const a = ctx.getImageData(0, 0, c.width, c.height);
  const re = await load(c.toDataURL("image/jpeg", 0.9));
  ctx.drawImage(re, 0, 0, c.width, c.height);
  const b = ctx.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < a.data.length; i += 4)
    for (let k = 0; k < 3; k++)
      b.data[i + k] = Math.min(255, Math.abs((a.data[i + k] ?? 0) - (b.data[i + k] ?? 0)) * scale);
  ctx.putImageData(b, 0, 0);
  return c.toDataURL("image/png");
}

const Limit = ({ children }: { children: string }) => (
  <div className="mt-2 rounded border border-warning/30 bg-warning/5 p-2 text-[11px] text-warning">
    <AlertTriangle className="mr-1 inline h-3 w-3" />
    <b>Confidence limitations:</b> {children}
  </div>
);

function Lab() {
  const { evidence, log } = useSaakshi();
  const [tab, setTab] = useState<"image" | "audio" | "video">("image");
  const imgs = evidence.filter((e) => e.type === "image");
  const [imgId, setImgId] = useState(imgs[0]?.id ?? "");
  const cur = imgs.find((e) => e.id === imgId);
  const fileUrl = useImageUrl(cur?.file);
  const src = fileUrl ?? DEMO_IMG;
  const [elaUrl, setElaUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cmp, setCmp] = useState<File | undefined>();
  const cmpUrl = useImageUrl(cmp);
  const [dims, setDims] = useState("");

  const audio = evidence.find((e) => e.type === "audio");
  const [tq, setTq] = useState("");
  const transcript = (audio?.originalContent ?? "").split("\n").filter((l) => /^\d{2}:/.test(l));
  const wave = useMemo(
    () =>
      Array.from(
        { length: 160 },
        (_, i) => 0.15 + Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)) * 0.85,
      ),
    [],
  );

  const vid = useRef<HTMLVideoElement>(null);
  const [vFile, setVFile] = useState<File | undefined>();
  const vUrl = useImageUrl(vFile);
  const [frames, setFrames] = useState<{ t: number; url: string }[]>([]);
  const [vt, setVt] = useState(0);
  const videoEv = evidence.find((e) => e.type === "video");

  const runEla = async () => {
    setBusy(true);
    try {
      setElaUrl(await ela(src));
      log("ELA prototype run", cur?.id ?? "demo image");
    } catch {
      setElaUrl(null);
    }
    setBusy(false);
  };
  const extract = async () => {
    const v = vid.current;
    if (!v || !v.duration) return;
    const out: { t: number; url: string }[] = [];
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = Math.round((240 * v.videoHeight) / (v.videoWidth || 1)) || 135;
    for (let i = 0; i < 8; i++) {
      const t = (v.duration * i) / 8;
      await new Promise<void>((r) => {
        v.onseeked = () => r();
        v.currentTime = t;
      });
      c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
      out.push({ t, url: c.toDataURL("image/jpeg", 0.7) });
    }
    setFrames(out);
    log("Video frames extracted", vFile?.name ?? "local video", `${out.length} frames`);
  };
  const exif = (cur?.originalContent ?? "")
    .split("\n")
    .map((l) => l.split(/:\s(.+)/))
    .filter((p) => p[1]);

  return (
    <div>
      <PageHeader
        module="Module 10"
        title="Multimedia Forensics Lab"
        desc="Indicators for an examiner – never conclusions. No manipulation or deepfake verdicts are produced."
      />
      <div className="mb-4 flex gap-2">
        {(
          [
            ["image", ImageIcon],
            ["audio", Mic],
            ["video", Film],
          ] as const
        ).map(([k, I]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`${btn.ghost} capitalize ${tab === k ? "border-cyan text-cyan" : ""}`}
          >
            <I className="h-4 w-4" />
            {k}
          </button>
        ))}
      </div>

      {tab === "image" && (
        <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
          <Panel
            title="Side-by-side comparison"
            right={
              <div className="flex items-center gap-2">
                <select
                  className={`${btn.input} w-auto py-1 text-xs`}
                  value={imgId}
                  onChange={(e) => {
                    setImgId(e.target.value);
                    setElaUrl(null);
                  }}
                >
                  {imgs.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.filename}
                    </option>
                  ))}
                </select>
                <button className={btn.primary} onClick={runEla} disabled={busy}>
                  {busy ? "Analysing…" : "Run ELA (prototype)"}
                </button>
              </div>
            }
          >
            <div className="grid gap-3 md:grid-cols-2">
              <figure>
                <img
                  src={src}
                  alt="Evidence"
                  onLoad={(e) =>
                    setDims(`${e.currentTarget.naturalWidth}×${e.currentTarget.naturalHeight}`)
                  }
                  className="w-full rounded border border-border"
                />
                <figcaption className="mt-1 text-[11px] text-muted-foreground">
                  Original (working copy view){!fileUrl && " – synthetic stand-in image"}
                </figcaption>
              </figure>
              <figure>
                {elaUrl ? (
                  <img src={elaUrl} alt="ELA" className="w-full rounded border border-border" />
                ) : cmpUrl ? (
                  <img
                    src={cmpUrl}
                    alt="Comparison"
                    className="w-full rounded border border-border"
                  />
                ) : (
                  <div className="grid aspect-[3/4] place-items-center rounded border border-dashed border-border text-xs text-muted-foreground">
                    Run ELA or load a comparison image
                  </div>
                )}
                <figcaption className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  {elaUrl ? "ELA map (difference ×18)" : "Comparison"}
                  <label className="cursor-pointer text-cyan">
                    load image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        setCmp(e.target.files?.[0]);
                        setElaUrl(null);
                      }}
                    />
                  </label>
                </figcaption>
              </figure>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              <b className="text-foreground">How ELA works:</b> the image is re-saved as JPEG and
              the difference is amplified. Regions compressed differently can appear brighter.
            </div>
            <Limit>
              ELA is a browser prototype. Brightness differences arise from text edges, resaving,
              resizing and screenshots. ELA and metadata alone never prove manipulation.
            </Limit>
          </Panel>
          <div className="space-y-4">
            <Panel
              title="EXIF / file metadata"
              right={cur?.demo ? <DemoBadge text="Placeholder EXIF" /> : undefined}
            >
              {exif.length ? (
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                  {exif.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd
                        className={
                          /Photoshop|differs|ModifyDate/.test(`${k}${v}`) ? "text-warning" : ""
                        }
                      >
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-xs text-muted-foreground">
                  EXIF extraction for uploaded files requires ExifTool (Stage 2). Rendered size:{" "}
                  {dims}
                </p>
              )}
              <div className="mt-2 text-[11px] text-muted-foreground">
                Rendered dimensions: {dims || "—"}
              </div>
            </Panel>
            <Panel title="Suspicious metadata indicators">
              <ul className="space-y-1.5 text-xs">
                <li className="rounded border border-warning/30 p-2">
                  Editing software recorded: Adobe Photoshop
                </li>
                <li className="rounded border border-warning/30 p-2">
                  ModifyDate (14 Mar 10:58) is 2 days after DateTimeOriginal (12 Mar)
                </li>
                <li className="rounded border border-warning/30 p-2">
                  No camera make/model – consistent with a screenshot or export
                </li>
                <li className="rounded border border-warning/30 p-2">
                  Embedded thumbnail differs from main image
                </li>
              </ul>
              <Limit>
                Each indicator has innocent explanations. Refer to a certified examiner for opinion.
              </Limit>
            </Panel>
          </div>
        </div>
      )}

      {tab === "audio" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title={audio?.filename ?? "No audio evidence"}
            right={<DemoBadge text="Demo transcript" />}
          >
            <div className="text-xs text-muted-foreground">
              {audio?.id} · {audio?.mime} · placeholder waveform
            </div>
            <div className="mt-3 flex h-28 items-center gap-px rounded bg-background/50 p-2">
              {wave.map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-sm bg-cyan/70"
                  style={{ height: `${h * 100}%` }}
                />
              ))}
            </div>
            <Limit>
              Waveform and transcript are synthetic placeholders. Real transcription (Whisper,
              offline) arrives in Stage 2 and will still need human review, especially for
              Hindi-English code-mixing.
            </Limit>
          </Panel>
          <Panel title="Timestamped transcript">
            <input
              className={btn.input}
              placeholder="Search transcript…"
              value={tq}
              onChange={(e) => setTq(e.target.value)}
            />
            <div className="mt-2 space-y-1">
              {transcript
                .filter((l) => l.toLowerCase().includes(tq.toLowerCase()))
                .map((l) => (
                  <div key={l} className="rounded border border-border p-2 text-xs">
                    <span className="font-mono text-cyan">{l.slice(0, 8)}</span> {l.slice(9)}
                  </div>
                ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === "video" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
          <Panel
            title="Frame viewer"
            right={
              <label className={`${btn.ghost} cursor-pointer`}>
                Open local video
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => {
                    setVFile(e.target.files?.[0]);
                    setFrames([]);
                  }}
                />
              </label>
            }
          >
            {vUrl ? (
              <>
                <video
                  ref={vid}
                  src={vUrl}
                  controls
                  className="w-full rounded"
                  onTimeUpdate={(e) => setVt(e.currentTarget.currentTime)}
                />
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <button
                    className={btn.ghost}
                    onClick={() =>
                      vid.current &&
                      (vid.current.currentTime = Math.max(0, vid.current.currentTime - 1 / 30))
                    }
                  >
                    <ChevronLeft className="h-4 w-4" />
                    frame
                  </button>
                  <span className="font-mono">{vt.toFixed(3)} s</span>
                  <button
                    className={btn.ghost}
                    onClick={() => vid.current && (vid.current.currentTime += 1 / 30)}
                  >
                    frame
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button className={btn.primary} onClick={extract}>
                    Extract 8 frames
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {frames.map((f) => (
                    <button
                      key={f.t}
                      onClick={() => vid.current && (vid.current.currentTime = f.t)}
                    >
                      <img
                        src={f.url}
                        alt={`frame ${f.t}`}
                        className="rounded border border-border"
                      />
                      <div className="font-mono text-[10px]">{f.t.toFixed(2)}s</div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                The demo video is a placeholder with no footage. Open any local video to try real
                in-browser frame extraction (the file stays on this device).
              </p>
            )}
            <Limit>
              Frame extraction is real, but no deepfake or authenticity judgement is made. A
              validated detection model is not part of this prototype.
            </Limit>
          </Panel>
          <Panel title="Video metadata" right={<DemoBadge text="Demo" />}>
            <pre className="whitespace-pre-wrap font-mono text-[11px]">
              {videoEv?.originalContent}
            </pre>
            <div className="mt-2 text-[11px] text-warning">
              CreationTime is in UTC (05:50Z = 11:20 IST), the same minute as the UPI demand
              message.
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
