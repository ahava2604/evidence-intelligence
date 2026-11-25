/** MODULE 09 – Financial Trail Tracker: transactions, money flow & common destination. */
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ResponsiveContainer, Sankey, Tooltip } from "recharts";
import { Landmark, Target } from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { btn, Mono, PageHeader, Panel, Stat } from "@/components/saakshi/ui";
import { fmtTime, inr } from "@/utils/format";

export const Route = createFileRoute("/financial")({
  head: () => ({
    meta: [
      { title: "Financial Trail Tracker · SAAKSHI-AI" },
      {
        name: "description",
        content: "Trace money flow across accounts from supplied bank evidence.",
      },
      { property: "og:title", content: "Financial Trail Tracker · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Trace money flow across accounts from supplied bank evidence.",
      },
    ],
  }),
  component: Financial,
});

function Financial() {
  const { transactions, entities } = useSaakshi();
  const [acct, setAcct] = useState("");
  const [lvl, setLvl] = useState("all");
  const label = (v: string) => entities.find((e) => e.value === v)?.label ?? "";
  const accounts = Array.from(new Set(transactions.flatMap((t) => [t.from, t.to])));
  const rows = transactions.filter(
    (t) =>
      (!acct || t.from === acct || t.to === acct) && (lvl === "all" || String(t.level) === lvl),
  );
  const victimTotal = transactions.filter((t) => t.level === 1).reduce((s, t) => s + t.amount, 0);
  const sinks = accounts.filter((a) => !transactions.some((t) => t.from === a));
  const common = sinks
    .map((a) => ({
      a,
      total: transactions.filter((t) => t.to === a).reduce((s, t) => s + t.amount, 0),
      n: new Set(transactions.filter((t) => t.to === a).map((t) => t.from)).size,
    }))
    .sort((x, y) => y.total - x.total)[0];

  const sankey = useMemo(() => {
    const nodes = accounts.map((name) => ({ name }));
    const agg = new Map<string, number>();
    transactions.forEach((t) =>
      agg.set(`${t.from}|${t.to}`, (agg.get(`${t.from}|${t.to}`) ?? 0) + t.amount),
    );
    const links = Array.from(agg.entries()).map(([k, value]) => {
      const [s, d] = k.split("|");
      return { source: accounts.indexOf(s ?? ""), target: accounts.indexOf(d ?? ""), value };
    });
    return { nodes, links };
  }, [transactions]); // eslint-disable-line react-hooks/exhaustive-deps

  const per = accounts.map((a) => ({
    a,
    in: transactions.filter((t) => t.to === a).reduce((s, t) => s + t.amount, 0),
    out: transactions.filter((t) => t.from === a).reduce((s, t) => s + t.amount, 0),
  }));

  return (
    <div>
      <PageHeader
        module="Module 09"
        title="Financial Trail Tracker"
        desc="Works only on the bank/UPI statements supplied as evidence. No access to live banking systems."
      />
      <div className="mb-4 rounded-md border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        <Landmark className="mr-1 inline h-3.5 w-3.5" />
        Disclaimer: figures reflect only uploaded evidence files (EV-0147-003, EV-0147-004).
        Untraced amounts are reported, not assumed.
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Debited from victim"
          value={inr(victimTotal)}
          sub={`${transactions.filter((t) => t.level === 1).length} UPI transfers`}
          icon={<Landmark className="h-4 w-4" />}
          tone="destructive"
        />
        <Stat
          label="Accounts in trail"
          value={accounts.length}
          icon={<Landmark className="h-4 w-4" />}
        />
        <Stat
          label="Common destination"
          value={<span className="font-mono text-base">{common?.a ?? "—"}</span>}
          sub={common ? `${inr(common.total)} from ${common.n} accounts` : ""}
          icon={<Target className="h-4 w-4" />}
          tone="warning"
        />
        <Stat
          label="Not traced further"
          value={inr(victimTotal - (common?.total ?? 0))}
          sub="in available evidence"
          icon={<Target className="h-4 w-4" />}
          tone="cyan"
        />
      </div>
      <Panel title="Money-flow (Sankey)" className="mb-4">
        <div className="h-80">
          <ResponsiveContainer>
            <Sankey
              data={sankey}
              nodePadding={30}
              margin={{ left: 10, right: 140, top: 10, bottom: 10 }}
              link={{ stroke: "var(--chart-2)", strokeOpacity: 0.3 }}
              node={({
                x,
                y,
                width,
                height,
                payload,
              }: {
                x: number;
                y: number;
                width: number;
                height: number;
                payload: { name: string; value: number };
              }) => (
                <g>
                  <rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    fill={payload.name === common?.a ? "var(--warning)" : "var(--chart-1)"}
                    rx={2}
                  />
                  <text
                    x={x + width + 6}
                    y={y + height / 2}
                    fontSize={11}
                    fill="var(--foreground)"
                    dominantBaseline="middle"
                  >
                    {payload.name} · {inr(payload.value)}
                  </text>
                </g>
              )}
            >
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  fontSize: 12,
                }}
                formatter={(v) => inr(Number(v))}
              />
            </Sankey>
          </ResponsiveContainer>
        </div>
      </Panel>
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <Panel
          title={`Transactions (${rows.length})`}
          right={
            <div className="flex gap-2">
              <select
                className={`${btn.input} w-auto py-1 text-xs`}
                value={acct}
                onChange={(e) => setAcct(e.target.value)}
              >
                <option value="">All accounts</option>
                {accounts.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
              <select
                className={`${btn.input} w-auto py-1 text-xs`}
                value={lvl}
                onChange={(e) => setLvl(e.target.value)}
              >
                <option value="all">All layers</option>
                {[1, 2, 3].map((l) => (
                  <option key={l} value={l}>
                    Layer {l}
                  </option>
                ))}
              </select>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2">Txn</th>
                  <th>Time</th>
                  <th>From</th>
                  <th>To</th>
                  <th className="text-right">Amount</th>
                  <th>Mode</th>
                  <th>Layer</th>
                  <th>Record</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id} className="border-t border-border">
                    <td className="py-1.5 font-mono text-cyan">{t.id}</td>
                    <td>{fmtTime(t.timestamp)}</td>
                    <td>
                      <Mono>{t.from}</Mono>
                      <div className="text-[10px] text-muted-foreground">{label(t.from)}</div>
                    </td>
                    <td>
                      <Mono>{t.to}</Mono>
                      <div className="text-[10px] text-muted-foreground">{label(t.to)}</div>
                    </td>
                    <td className="text-right font-mono">{inr(t.amount)}</td>
                    <td>{t.mode}</td>
                    <td>L{t.level}</td>
                    <td>
                      <Mono className="text-muted-foreground">{t.recordId}</Mono>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Per-account in / out">
          <div className="space-y-1.5">
            {per.map((p) => (
              <button
                key={p.a}
                onClick={() => setAcct(p.a === acct ? "" : p.a)}
                className={`block w-full rounded border p-2 text-left text-xs ${acct === p.a ? "border-cyan" : "border-border"}`}
              >
                <div className="flex justify-between">
                  <Mono>{p.a}</Mono>
                  <span className="text-muted-foreground">{label(p.a)}</span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span className="text-success">in {inr(p.in)}</span>
                  <span className="text-destructive">out {inr(p.out)}</span>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
