import { useGoBack } from "@/hooks/useGoBack";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { Activity, Check, ChevronDown, ChevronLeft, CircleCheck, Eye, Info, Lightbulb, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { Card, Gauge, HABIT_ICON, Tile, band, levelTone, toneCls, type Level, type PartId } from "@/components/PostureSummary";
import { OVERVIEW_META, PART_DETAIL, SESSION_META } from "@/lib/body-part-detail";

type Search = { from?: "session" | "overview"; report?: string };

export const Route = createFileRoute("/body-part/$part")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    from: s.from === "session" ? "session" : "overview",
    ...(typeof s.report === "string" ? { report: s.report } : {}),
  }),
  component: BodyPartDetail,
});

const LINE = ["#4C9BFF", "#A78BFA", "#F5B544"]; // legend order: blue, purple, amber

function LevelPill({ level, className }: { level: Level; className?: string }) {
  const Icon = level === "Balanced" ? CircleCheck : level === "Slight" ? Info : level === "Moderate" ? Eye : TriangleAlert;
  return (
    <span className={cn("inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[12px] font-semibold", toneCls[levelTone[level]], className)}>
      <Icon className="h-3.5 w-3.5" />{level}
    </span>
  );
}

function BodyPartDetail() {
  const goBack = useGoBack("/");
  const { part } = useParams({ from: "/body-part/$part" });
  const { from } = Route.useSearch();
  const d = PART_DETAIL[(part as PartId) in PART_DETAIL ? (part as PartId) : "head"];
  const session = from === "session";
  const v = session ? d.session : d.overview;
  const b = band(v.score);

  // chart rows: one per point; the x axis only labels its ends (session) or a few dates (30 days)
  const n = v.series[0].length;
  const rows = Array.from({ length: n }, (_, i) => {
    const r: Record<string, number | string> = { i };
    v.series.forEach((s, k) => { r[`s${k}`] = s[i]; });
    return r;
  });
  const tickAt = session ? { 0: SESSION_META.from, [n - 1]: SESSION_META.to } as Record<number, string>
    : { 0: OVERVIEW_META.ticks[0], [Math.floor((n - 1) / 2)]: OVERVIEW_META.ticks[1], [n - 1]: OVERVIEW_META.ticks[2] } as Record<number, string>;
  const step = v.yMax / 4;

  return (
    <div className="mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:gap-y-4 land:space-y-0">
      {/* header: back · name · level */}
      <div className="page-head !border-b-0 grid grid-cols-[40px_1fr_auto] items-center gap-2 pb-0 pt-2 land:col-span-2">
        <button aria-label="Back" onClick={goBack} className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"><ChevronLeft className="h-4 w-4" /></button>
        <h1 className="truncate text-center text-[19px] font-bold leading-tight tracking-tight">{d.name}</h1>
        <LevelPill level={d.level} />
      </div>

      {/* summary: when · score · deviation over time */}
      <section className="ps-rise glass-card relative grid gap-3 overflow-hidden px-4 pb-4 pt-3 land:sticky land:top-[var(--pin-top)]" aria-label="Area score">
        <div className="flex items-start justify-between gap-3">
          <div className="grid gap-0.5"><b className="text-base font-semibold leading-tight">{session ? SESSION_META.date : OVERVIEW_META.range}</b><span className="text-xs text-muted-foreground">{session ? SESSION_META.time : OVERVIEW_META.checks}</span></div>
          <div className="grid justify-items-end gap-0.5 text-right"><b className="text-base font-semibold leading-tight tabular-nums">{session ? SESSION_META.duration : OVERVIEW_META.total}</b><span className="text-xs text-muted-foreground">{session ? "Duration" : "Total time"}</span></div>
        </div>
        <div className="relative grid justify-items-center border-t border-border pt-3">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-6 h-28 w-48 -translate-x-1/2 rounded-full opacity-[0.22] blur-3xl" style={{ background: `var(--color-${b.tone})` }} />
          <Gauge score={v.score} tone={b.tone} caption={session ? "Area Score" : "Average Area Score"} />
        </div>
        <div className="grid gap-1 border-t border-border pt-3">
          <b className="text-[15px] font-semibold">Deviation Over Time</b>
          <p className="text-xs leading-relaxed text-muted-foreground">{session ? "Joint angle through this check (lower is better)" : "Average angle per joint, one point per check in the last 30 days (lower is better)"}</p>
          <div className="mt-2 h-[220px]" role="img" aria-label="Deviation over time chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="rgb(255 255 255 / 0.08)" strokeDasharray="3 4" vertical={false} />
                <XAxis dataKey="i" type="number" domain={[0, n - 1]} ticks={Object.keys(tickAt).map(Number)} tickFormatter={(i: number) => tickAt[i] ?? ""}
                  stroke="rgb(255 255 255 / 0.25)" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickLine={false} interval={0} padding={{ left: 4, right: 4 }} />
                <YAxis domain={[0, v.yMax]} ticks={[0, step, step * 2, step * 3, v.yMax]} tickFormatter={(t: number) => `${t}°`}
                  stroke="rgb(255 255 255 / 0.25)" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} />
                {v.series.map((_, k) => (
                  <Line key={k} dataKey={`s${k}`} name={d.joints[k]} type="monotone" stroke={LINE[k]} strokeWidth={2} isAnimationActive
                    dot={session ? false : { r: 3, fill: LINE[k], strokeWidth: 0 }} activeDot={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12.5px] text-foreground/85">
            {d.joints.map((j, k) => <span key={j} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: LINE[k] }} />{j}</span>)}
          </div>
        </div>
      </section>

      <div className="space-y-4">
        {/* insights */}
        <div className="grid gap-0.5 px-1">
          <h2 className="text-[17px] font-semibold">{session ? "Insights" : "Latest insights"}</h2>
          {!session && <p className="text-xs text-muted-foreground">From your latest check, {OVERVIEW_META.latest}</p>}
        </div>

        <Card title="Joint angles" icon={Activity}>
          <p className="-mt-1 mb-3 text-xs leading-relaxed text-muted-foreground">{session ? "Average angle in this check, compared with the one before" : "Average angle in your latest check, compared with the one before"}</p>
          <ul className="grid gap-2">
            {d.angles.map((a) => (
              <li key={a.name} className="grid gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
                <div className="flex items-center justify-between gap-2"><b className="text-[14px] font-semibold">{a.name}</b><LevelPill level={a.level} className="h-6 px-2 text-[11px]" /></div>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-muted-foreground">Average angle</span>
                  <span className="flex items-center gap-2 tabular-nums">
                    <b className="font-semibold">{a.avg}</b>
                    <span className={cn("inline-flex items-center gap-0.5 text-[12px] font-semibold", a.worse ? "text-destructive" : "text-success")}>
                      {a.worse ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}{a.delta}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* last 30 days: the moments a joint went past its limit */}
        {!session && (
          <Card title="Joints at serious moment" icon={TriangleAlert}>
            <ul className="divide-y divide-border">
              {d.overview.serious.map((m, k) => (
                <li key={k} className="flex min-h-12 items-center gap-2.5 py-2">
                  <span className="min-w-0 flex-1"><span className="block text-[14px]">{m.name}</span><span className="block truncate text-[11.5px] text-muted-foreground">{m.when}</span></span>
                  <b className="shrink-0 text-[14px] font-semibold tabular-nums">{m.deg}</b>
                  <span className={cn("inline-flex h-[22px] w-[66px] shrink-0 items-center justify-center gap-1 rounded-full text-[11px] font-semibold",
                    m.label === "Poor" ? "bg-destructive/[0.14] text-destructive" : "bg-warning/[0.14] text-warning")}>
                    {m.label === "Poor" ? <TriangleAlert className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{m.label}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* guidance (same look as the Session Report) */}
        <Card title="Smart Guidance" icon={Lightbulb}>
          <div className="grid gap-4">
            {d.workplace && (
              <div className="grid gap-2">
                <span className="text-xs font-bold text-muted-foreground">Workplace</span>
                <ul className="grid gap-2 rounded-xl border border-primary/15 bg-gradient-to-br from-primary/[0.08] to-transparent p-3 text-[13.5px]">
                  {d.workplace.map((t) => <li key={t} className="flex items-start gap-2.5"><span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary" aria-hidden><Check className="h-3 w-3" strokeWidth={3} /></span><span className="flex-1 leading-relaxed text-foreground/85">{t}</span></li>)}
                </ul>
              </div>
            )}
            <div className="grid gap-2">
              <span className="text-xs font-bold text-muted-foreground">Daily habits</span>
              <ul className="grid gap-2.5 text-[13.5px]">{d.habits.map((h) => <li key={h.k} className="flex items-start gap-2.5"><Tile icon={HABIT_ICON[h.k] ?? Check} tone="secondary" /><span className="flex-1 pt-[3px] leading-relaxed"><span className="font-semibold">{h.k}:</span> <span className="text-foreground/75">{h.v}</span></span></li>)}</ul>
            </div>
            <details className="group rounded-xl border border-destructive/25 bg-destructive/[0.08]">
              <summary className="flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/50 [&::-webkit-details-marker]:hidden">
                <TriangleAlert className="h-3.5 w-3.5 shrink-0" /><span className="min-w-0 flex-1 truncate">When to seek professional advice</span><ChevronDown className="h-3.5 w-3.5 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="-mt-1 grid gap-0 px-3 pb-2 text-[12.5px] leading-[1.45] text-foreground/85">{d.advice.map((a) => <li key={a}>• {a}</li>)}</ul>
            </details>
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">For wellness and habit awareness only. See a professional for ongoing pain.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
