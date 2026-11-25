/** Small shared building blocks used by every module. */
import type { ReactNode } from "react";
import { FlaskConical, Lock } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { StatementLabel } from "@/types";

export function DemoBadge({
  text = "DEMO DATA / SIMULATED",
  className,
}: {
  text?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border border-warning/40 bg-warning/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-warning",
        className,
      )}
    >
      <FlaskConical className="h-3 w-3" /> {text}
    </span>
  );
}

export function PageHeader({
  module,
  title,
  desc,
  actions,
  badge = true,
}: {
  module: string;
  title: string;
  desc: string;
  actions?: ReactNode;
  badge?: boolean;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan">
          {module}
        </div>
        <h1 className="text-2xl font-semibold md:text-3xl">{title}</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {badge && <DemoBadge />}
        {actions}
      </div>
    </div>
  );
}

export function Panel({
  title,
  icon,
  children,
  className,
  right,
}: {
  title?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  right?: ReactNode;
}) {
  return (
    <section className={cn("glass p-4", className)}>
      {title && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold tracking-wide">
            {icon}
            <span>{title}</span>
          </h3>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  icon,
  tone = "primary",
  sub,
}: {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  tone?: "primary" | "cyan" | "success" | "warning" | "destructive";
  sub?: string;
}) {
  const tones = {
    primary: "text-primary bg-primary/10",
    cyan: "text-cyan bg-cyan/10",
    success: "text-success bg-success/10",
    warning: "text-warning bg-warning/10",
    destructive: "text-destructive bg-destructive/10",
  };
  return (
    <div className="glass group relative overflow-hidden p-4 transition hover:glow">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
          {sub && <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div>}
        </div>
        <div className={cn("rounded-md p-2", tones[tone])}>{icon}</div>
      </div>
    </div>
  );
}

/** Disabled control for features that need the Python backend. */
export function BackendOnly({ stage, children }: { stage: number; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground opacity-70">
          <Lock className="h-3 w-3" />
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>Requires backend (Stage {stage})</TooltipContent>
    </Tooltip>
  );
}

export function LabelChip({ label }: { label: StatementLabel }) {
  const m = {
    "Verified Fact": "border-success/40 bg-success/10 text-success",
    "Analytical Observation": "border-primary/40 bg-primary/10 text-primary",
    "Unverified Lead": "border-warning/40 bg-warning/10 text-warning",
  };
  return (
    <span
      className={cn(
        "rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide",
        m[label],
      )}
    >
      {label}
    </span>
  );
}

export function LeadNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-warning",
        className,
      )}
    >
      Investigative lead, not proof. Correlations and graph positions never establish identity or
      guilt; corroborate through lawful process.
    </div>
  );
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-mono text-[11px] break-all", className)}>{children}</span>;
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-md bg-gradient-hero px-3.5 py-2 text-sm font-medium text-primary-foreground shadow transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-md border border-border bg-secondary/50 px-3 py-1.5 text-sm text-secondary-foreground transition hover:border-primary/50 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40",
  input:
    "w-full rounded-md border border-input bg-background/60 px-3 py-2 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/30",
};
