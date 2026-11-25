/** MODULE 01 – Investigation Dashboard: case-wide stats and analytics. */
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  Briefcase,
  FileStack,
  FolderOpen,
  Network,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { useSaakshi } from "@/hooks/use-saakshi";
import { PageHeader, Panel, Stat } from "@/components/saakshi/ui";
import { fmtTime, inr } from "@/utils/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Investigation Dashboard · SAAKSHI-AI" },
      {
        name: "description",
        content: "Overview of investigations, evidence integrity and financial analytics.",
      },
      { property: "og:title", content: "Investigation Dashboard · SAAKSHI-AI" },
      {
        property: "og:description",
        content: "Overview of investigations, evidence integrity and financial analytics.",
      },
    ],
  }),
  component: Dashboard,
});

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--muted-foreground)",
];
const tip = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
  },
};

function Dashboard() {
  const {
    cases,
    allEvidence,
    evidence,
    records,
    transactions,
    graph,
    audit,
    selectCase,
    currentCase,
  } = useSaakshi();
  const verified = allEvidence.filter((e) => e.lastVerified?.match).length;
  const mismatched = allEvidence.filter((e) => e.lastVerified && !e.lastVerified.match).length;
  const pending = allEvidence.filter(
    (e) => ["image", "audio", "video", "pdf"].includes(e.type) || e.status === "Requires backend",
  ).length;

  const byStatus = ["Open", "Under Investigation", "Pending Forensics", "Closed"].map((s) => ({
    name: s,
    value: cases.filter((c) => c.status === s).length,
  }));
  const byType = Object.entries(
    evidence.reduce<Record<string, number>>((a, e) => ((a[e.type] = (a[e.type] ?? 0) + 1), a), {}),
  ).map(([name, value]) => ({ name, value }));
  const hours: Record<string, number> = {};
  records.forEach((r) => {
    if (r.timestamp) {
      const d = new Date(r.timestamp);
      const k = d.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        hour12: false,
      });
      hours[k] = (hours[k] ?? 0) + 1;
    }
  });
  const activity = Object.entries(hours).map(([t, n]) => ({ t, n }));
  const txData = transactions.map((t) => ({ id: t.id, amount: t.amount, level: t.level }));
  const verif = [
    { name: "Verified", value: verified },
    { name: "Mismatch", value: mismatched },
    { name: "Not yet verified", value: allEvidence.length - verified - mismatched },
  ];

  return (
    <div>
      <PageHeader
        module="Module 01"
        title="Investigation Dashboard"
        desc={`Command overview. Active workspace: ${currentCase?.id ?? "—"} – ${currentCase?.title ?? ""}`}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Total investigations"
          value={cases.length}
          icon={<Briefcase className="h-4 w-4" />}
        />
        <Stat
          label="Active cases"
          value={cases.filter((c) => c.status !== "Closed").length}
          icon={<FolderOpen className="h-4 w-4" />}
          tone="cyan"
        />
        <Stat
          label="Total evidence files"
          value={allEvidence.length}
          icon={<FileStack className="h-4 w-4" />}
        />
        <Stat
          label="Verified evidence"
          value={`${verified}/${allEvidence.length}`}
          sub={mismatched ? `${mismatched} mismatch` : "Run checks in the Vault"}
          icon={<ShieldCheck className="h-4 w-4" />}
          tone="success"
        />
        <Stat
          label="Suspicious transactions"
          value={transactions.length}
          sub={
            inr(transactions.filter((t) => t.level === 1).reduce((s, t) => s + t.amount, 0)) +
            " from victim"
          }
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="warning"
        />
        <Stat
          label="Connected entities"
          value={graph.nodes.filter((n) => n.degree > 0).length}
          icon={<Network className="h-4 w-4" />}
          tone="cyan"
        />
        <Stat
          label="Pending forensic analysis"
          value={pending}
          sub="Media / PDF need backend"
          icon={<Timer className="h-4 w-4" />}
          tone="destructive"
        />
        <Stat
          label="Recent activity"
          value={audit.length}
          sub="audit entries"
          icon={<Activity className="h-4 w-4" />}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Investigation activity timeline (records / hour)" className="lg:col-span-2">
          <div className="h-56">
            <ResponsiveContainer>
              <AreaChart data={activity}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <YAxis
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  allowDecimals={false}
                />
                <Tooltip {...tip} />
                <Area
                  type="monotone"
                  dataKey="n"
                  name="records"
                  stroke="var(--chart-2)"
                  fill="url(#g1)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Evidence verification status">
          <div className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={verif}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {verif.map((_, i) => (
                    <Cell
                      key={i}
                      fill={
                        ["var(--success)", "var(--destructive)", "var(--muted)"][i] ??
                        "var(--muted)"
                      }
                      stroke="none"
                    />
                  ))}
                </Pie>
                <Tooltip {...tip} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-3 text-[11px] text-muted-foreground">
            {verif.map((v) => (
              <span key={v.name}>
                {v.name}: {v.value}
              </span>
            ))}
          </div>
        </Panel>
        <Panel title="Case statistics">
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={byStatus}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                />
                <Tooltip {...tip} />
                <Bar dataKey="value" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Evidence distribution (active case)">
          <div className="h-52">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={byType}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={75}
                  label={{ fontSize: 10, fill: "var(--foreground)" }}
                >
                  {byType.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip {...tip} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Transaction analytics (₹)">
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={txData}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="id" tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} />
                <YAxis
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <Tooltip {...tip} formatter={(v) => inr(Number(v))} />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {txData.map((t, i) => (
                    <Cell key={i} fill={t.level === 1 ? "var(--chart-5)" : "var(--chart-4)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">Recent cases</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {cases.map((c) => (
          <Link
            key={c.id}
            to="/cases"
            onClick={() => selectCase(c.id)}
            className="glass block p-4 transition hover:-translate-y-0.5 hover:glow"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-cyan">{c.id}</span>
              <span className="rounded bg-accent px-2 py-0.5 text-[10px]">{c.status}</span>
            </div>
            <div className="mt-2 font-medium">{c.title}</div>
            <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.description}</div>
            <div className="mt-3 flex justify-between text-[11px] text-muted-foreground">
              <span>{c.officerName}</span>
              <span>
                {allEvidence.filter((e) => e.caseId === c.id).length} files ·{" "}
                {fmtTime(c.date + "T00:00:00+05:30", true).split(",")[0]}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
