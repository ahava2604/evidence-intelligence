/**
 * Lightweight SVG force-directed graph (no external graph lib, SSR-safe, offline).
 * Renders the node-link JSON produced by services/api.buildGraph
 * (same shape as NetworkX node_link_data in Stage 2). Nodes are draggable.
 */
import { useMemo, useRef, useState, type PointerEvent } from "react";
import type { GraphEdge, GraphNode } from "@/services/api";
import { cn } from "@/lib/utils";

const W = 900,
  H = 560;
const EDGE_CLS: Record<GraphEdge["kind"], string> = {
  call: "stroke-primary",
  message: "stroke-cyan",
  transaction: "stroke-warning",
  email: "stroke-chart-3",
  mention: "stroke-muted-foreground",
  linked: "stroke-destructive",
};
const NODE_CLS: Record<GraphNode["type"], string> = {
  phone: "fill-primary/25 stroke-primary",
  upi: "fill-destructive/25 stroke-destructive",
  account: "fill-warning/20 stroke-warning",
  email: "fill-chart-3/25 stroke-chart-3",
  device: "fill-cyan/20 stroke-cyan",
  person: "fill-secondary stroke-foreground",
};

function layout(nodes: GraphNode[], edges: GraphEdge[]) {
  const p = new Map(
    nodes.map((n, i) => [
      n.id,
      {
        x: W / 2 + 220 * Math.cos((i / nodes.length) * 6.283),
        y: H / 2 + 200 * Math.sin((i / nodes.length) * 6.283),
      },
    ]),
  );
  for (let it = 0; it < 400; it++) {
    const f = new Map(nodes.map((n) => [n.id, { x: 0, y: 0 }]));
    for (const a of nodes)
      for (const b of nodes) {
        if (a.id >= b.id) continue;
        const pa = p.get(a.id)!,
          pb = p.get(b.id)!;
        const dx = pa.x - pb.x,
          dy = pa.y - pb.y,
          d2 = Math.max(dx * dx + dy * dy, 100),
          k = 9000 / d2,
          d = Math.sqrt(d2);
        f.get(a.id)!.x += (dx / d) * k;
        f.get(a.id)!.y += (dy / d) * k;
        f.get(b.id)!.x -= (dx / d) * k;
        f.get(b.id)!.y -= (dy / d) * k;
      }
    for (const e of edges) {
      const pa = p.get(e.source),
        pb = p.get(e.target);
      if (!pa || !pb) continue;
      const dx = pb.x - pa.x,
        dy = pb.y - pa.y,
        d = Math.max(Math.hypot(dx, dy), 1),
        k = (d - 130) * 0.03;
      f.get(e.source)!.x += (dx / d) * k;
      f.get(e.source)!.y += (dy / d) * k;
      f.get(e.target)!.x -= (dx / d) * k;
      f.get(e.target)!.y -= (dy / d) * k;
    }
    for (const n of nodes) {
      const pn = p.get(n.id)!,
        fn = f.get(n.id)!;
      fn.x += (W / 2 - pn.x) * 0.01;
      fn.y += (H / 2 - pn.y) * 0.01;
      pn.x = Math.min(W - 40, Math.max(40, pn.x + Math.max(-20, Math.min(20, fn.x))));
      pn.y = Math.min(H - 40, Math.max(40, pn.y + Math.max(-20, Math.min(20, fn.y))));
    }
  }
  return p;
}

function Shape({ type, r, cls }: { type: GraphNode["type"]; r: number; cls: string }) {
  if (type === "account")
    return (
      <rect x={-r} y={-r} width={r * 2} height={r * 2} rx={3} className={cls} strokeWidth={2} />
    );
  if (type === "upi")
    return (
      <polygon
        points={`0,${-r * 1.3} ${r * 1.3},0 0,${r * 1.3} ${-r * 1.3},0`}
        className={cls}
        strokeWidth={2}
      />
    );
  if (type === "email")
    return (
      <polygon
        points={[0, 1, 2, 3, 4, 5]
          .map((i) => `${r * 1.15 * Math.cos(i * 1.047)},${r * 1.15 * Math.sin(i * 1.047)}`)
          .join(" ")}
        className={cls}
        strokeWidth={2}
      />
    );
  if (type === "device")
    return (
      <polygon
        points={`0,${-r * 1.2} ${r * 1.1},${r * 0.8} ${-r * 1.1},${r * 0.8}`}
        className={cls}
        strokeWidth={2}
      />
    );
  return <circle r={r} className={cls} strokeWidth={2} />;
}

export function NetworkGraph({
  nodes,
  edges,
  selected,
  onSelect,
  highlight,
  kinds,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  highlight?: string[];
  kinds?: GraphEdge["kind"][];
}) {
  const base = useMemo(() => layout(nodes, edges), [nodes, edges]);
  const [over, setOver] = useState<Record<string, { x: number; y: number }>>({});
  const drag = useRef<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pos = (id: string) => over[id] ?? base.get(id) ?? { x: 0, y: 0 };
  const visible = edges.filter((e) => !kinds || kinds.includes(e.kind));
  const maxW = Math.max(1, ...visible.map((e) => e.weight));
  const linked = selected
    ? new Set(
        visible
          .filter((e) => e.source === selected || e.target === selected)
          .flatMap((e) => [e.source, e.target]),
      )
    : null;

  const move = (ev: PointerEvent) => {
    if (!drag.current || !svg.current) return;
    const pt = svg.current.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const m = svg.current.getScreenCTM();
    if (!m) return;
    const l = pt.matrixTransform(m.inverse());
    const id = drag.current;
    setOver((o) => ({ ...o, [id]: { x: l.x, y: l.y } }));
  };

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full touch-none select-none"
      onPointerMove={move}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
      onClick={() => onSelect?.(null)}
    >
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="22"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" className="fill-warning" />
        </marker>
      </defs>
      {visible.map((e) => {
        const a = pos(e.source),
          b = pos(e.target);
        const dim =
          linked &&
          !(
            linked.has(e.source) &&
            linked.has(e.target) &&
            (e.source === selected || e.target === selected)
          );
        return (
          <line
            key={`${e.source}${e.target}${e.kind}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            className={cn(
              EDGE_CLS[e.kind],
              "transition-opacity",
              dim ? "opacity-10" : "opacity-70",
            )}
            strokeWidth={1 + (e.weight / maxW) * 4}
            strokeDasharray={e.kind === "mention" || e.kind === "linked" ? "5 4" : undefined}
            markerEnd={e.kind === "transaction" ? "url(#arrow)" : undefined}
          />
        );
      })}
      {nodes.map((n) => {
        const p = pos(n.id);
        const r = 10 + Math.min(n.degree, 8) * 1.6;
        const dim = linked && !linked.has(n.id);
        const hi = highlight?.includes(n.id);
        return (
          <g
            key={n.id}
            transform={`translate(${p.x},${p.y})`}
            className={cn("cursor-pointer transition-opacity", dim && "opacity-25")}
            onPointerDown={(ev) => {
              ev.stopPropagation();
              drag.current = n.id;
            }}
            onClick={(ev) => {
              ev.stopPropagation();
              onSelect?.(n.id);
            }}
          >
            {(selected === n.id || hi) && (
              <circle
                r={r + 8}
                className="fill-none stroke-cyan"
                strokeWidth={1.5}
                strokeDasharray="3 3"
              />
            )}
            <Shape type={n.type} r={r} cls={NODE_CLS[n.type]} />
            <text y={r + 14} textAnchor="middle" className="fill-foreground font-mono text-[10px]">
              {n.value.length > 22 ? n.value.slice(0, 20) + "…" : n.value}
            </text>
            <text y={r + 26} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function GraphLegend() {
  const items: [string, string][] = [
    ["Phone ●", "text-primary"],
    ["UPI ◆", "text-destructive"],
    ["Account ■", "text-warning"],
    ["Email ⬢", "text-chart-3"],
    ["Device ▲", "text-cyan"],
  ];
  const e: [string, string][] = [
    ["call", "bg-primary"],
    ["message", "bg-cyan"],
    ["transaction →", "bg-warning"],
    ["email", "bg-chart-3"],
    ["mention / linked (dashed)", "bg-muted-foreground"],
  ];
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
      {items.map(([t, c]) => (
        <span key={t} className={c}>
          {t}
        </span>
      ))}
      {e.map(([t, c]) => (
        <span key={t} className="flex items-center gap-1">
          <span className={`h-0.5 w-4 ${c}`} />
          {t}
        </span>
      ))}
    </div>
  );
}
