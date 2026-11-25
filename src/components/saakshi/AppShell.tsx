/** App frame: collapsible left sidebar + top bar (case, language, role, notifications). */
import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  UploadCloud,
  ShieldCheck,
  Cpu,
  Bot,
  Clock,
  Network,
  IndianRupee,
  ScanSearch,
  Sparkles,
  FileText,
  ScrollText,
  ChevronsLeft,
  ChevronsRight,
  Bell,
  Languages,
  UserCog,
  Fingerprint,
} from "lucide-react";
import { useSaakshi, type Lang } from "@/hooks/use-saakshi";
import type { Role } from "@/types";
import { cn } from "@/lib/utils";
import { fmtTime } from "@/utils/format";

export const NAV = [
  { to: "/", label: "Investigation Dashboard", icon: LayoutDashboard, n: "01" },
  { to: "/cases", label: "Case Management", icon: FolderKanban, n: "02" },
  { to: "/intake", label: "Evidence Intake", icon: UploadCloud, n: "03" },
  { to: "/vault", label: "Protection Vault", icon: ShieldCheck, n: "04" },
  { to: "/processing", label: "Processing Engine", icon: Cpu, n: "05" },
  { to: "/assistant", label: "AI Assistant", icon: Bot, n: "06" },
  { to: "/timeline", label: "Crime Timeline", icon: Clock, n: "07" },
  { to: "/network", label: "Contact Network", icon: Network, n: "08" },
  { to: "/financial", label: "Financial Trail", icon: IndianRupee, n: "09" },
  { to: "/multimedia", label: "Multimedia Lab", icon: ScanSearch, n: "10" },
  { to: "/correlation", label: "Correlation Engine", icon: Sparkles, n: "11" },
  { to: "/reports", label: "Report Studio", icon: FileText, n: "12" },
  { to: "/audit", label: "Audit & Custody", icon: ScrollText, n: "13" },
] as const;

const ROLES: Role[] = ["Administrator", "Investigating Officer", "Forensic Analyst"];
const LANGS: Lang[] = ["English", "हिन्दी", "தமிழ்"];

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [bell, setBell] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { cases, currentCaseId, selectCase, role, setRole, lang, setLang, user, audit, loaded } =
    useSaakshi();

  return (
    <div className="flex min-h-screen w-full">
      <aside
        className={cn(
          "sticky top-0 z-30 flex h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar backdrop-blur-xl transition-all duration-300",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-hero glow">
            <Fingerprint className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-display text-base font-bold tracking-wide">
                SAAKSHI<span className="text-cyan">-AI</span>
              </div>
              <div className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                Evidence Intelligence
              </div>
            </div>
          )}
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {NAV.map((item) => {
            const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={item.label}
                className={cn(
                  "group relative flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-y-1 left-0 w-0.5 rounded bg-cyan"
                  />
                )}
                <item.icon className={cn("h-4 w-4 shrink-0", active && "text-cyan")} />
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    <span className="font-mono text-[9px] text-muted-foreground">{item.n}</span>
                  </>
                )}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="m-2 flex items-center justify-center gap-2 rounded-md border border-sidebar-border py-2 text-xs text-muted-foreground hover:text-foreground"
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronsLeft className="h-4 w-4" />
              Collapse
            </>
          )}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-muted-foreground lg:inline">
              Active case
            </span>
            <select
              value={currentCaseId}
              onChange={(e) => selectCase(e.target.value)}
              className="max-w-[18rem] truncate rounded-md border border-input bg-secondary/60 px-2 py-1.5 text-sm outline-none focus:border-primary"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} · {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <label className="hidden items-center gap-1.5 rounded-md border border-input bg-secondary/60 px-2 py-1 text-xs sm:flex">
              <Languages className="h-3.5 w-3.5 text-cyan" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="bg-transparent outline-none"
              >
                {LANGS.map((l) => (
                  <option key={l} className="bg-popover">
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label
              className="flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-xs text-primary"
              title="Demo role switcher – permissions are enforced in the UI"
            >
              <UserCog className="h-3.5 w-3.5" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="bg-transparent outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} className="bg-popover text-foreground">
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <div className="relative">
              <button
                onClick={() => setBell(!bell)}
                className="relative rounded-md border border-input bg-secondary/60 p-2"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-cyan px-1 text-[9px] font-bold text-primary-foreground">
                  {Math.min(audit.length, 9)}
                </span>
              </button>
              <AnimatePresence>
                {bell && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="glass absolute right-0 mt-2 w-80 p-2 shadow-2xl"
                  >
                    <div className="px-2 py-1 text-xs font-semibold">Recent activity</div>
                    {audit.slice(0, 6).map((a) => (
                      <div key={a.id} className="rounded px-2 py-1.5 text-xs hover:bg-accent">
                        <div>{a.action}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {a.target} · {fmtTime(a.at)}
                        </div>
                      </div>
                    ))}
                    <Link
                      to="/audit"
                      onClick={() => setBell(false)}
                      className="block px-2 py-1 text-xs text-cyan"
                    >
                      Open audit trail →
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="hidden text-right leading-tight md:block">
              <div className="text-xs font-medium">{user.name}</div>
              <div className="font-mono text-[10px] text-muted-foreground">{user.badge}</div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          {loaded ? (
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              {children}
            </motion.div>
          ) : (
            <div className="grid h-[60vh] place-items-center">
              <div className="w-64">
                <div className="mb-2 text-center font-mono text-xs text-muted-foreground">
                  Loading evidence & computing SHA-256…
                </div>
                <div className="h-0.5 overflow-hidden rounded bg-muted">
                  <div className="scan-line h-full w-1/2" />
                </div>
              </div>
            </div>
          )}
        </main>
        <footer className="border-t border-border px-6 py-3 text-[11px] text-muted-foreground">
          SAAKSHI-AI · Stage 1 prototype · Synthetic data only · Runs offline · Not a substitute for
          certified forensic examination.
        </footer>
      </div>
    </div>
  );
}
