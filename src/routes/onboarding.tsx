import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Calendar as CalendarIcon, Check, Gift, Minus, Plus, Timer } from "lucide-react";
import logo from "@/assets/poscura-logo.png";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({ component: OnboardingPage });

type Gender = "female" | "male" | "others";
type Duration = "30" | "60" | "custom";

const STEPS = [
  { title: "Your profile", hint: "Basics that shape your plan" },
  { title: "Tracking preferences", hint: "How you'd like to be monitored" },
];

function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState<Gender>("female");
  const [dob, setDob] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [occupation, setOccupation] = useState("Office Worker");
  const [years, setYears] = useState("Under 1 year");
  const [hoursPerWeek, setHoursPerWeek] = useState("Under 20 h");

  // Step 2
  const [duration, setDuration] = useState<Duration>("custom");
  const [customHours, setCustomHours] = useState(2);
  const [status, setStatus] = useState("");
  const [referral, setReferral] = useState("");

  const next = () => {
    if (step === 1) {
      setStep(2);
      window.scrollTo({ top: 0 });
    } else navigate({ to: "/posture-monitor" });
  };

  return (
    <div data-ob className="relative mx-auto w-full pb-24 fold:grid fold:max-w-[980px] desk:max-w-[1080px] fold:grid-cols-[minmax(240px,0.8fr)_1.4fr] land:grid-cols-2 fold:items-start fold:gap-8 hinge-split land:gap-x-6 fold:pb-6">
      {/* ---------- side / header ---------- */}
      <aside className="relative fold:sticky fold:top-4 fold:flex fold:min-h-[calc(100dvh-2rem)] fold:flex-col fold:overflow-hidden fold:glass-card fold:p-7">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-28 hidden h-72 w-72 rounded-full bg-primary/15 blur-3xl fold:block" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-20 hidden h-72 w-72 rounded-full bg-secondary/10 blur-3xl fold:block" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={logo} alt="" className="h-8 w-8" />
            <span className="text-[15px] font-semibold tracking-tight">Poscura</span>
          </div>
          <span className="text-xs font-medium text-muted-foreground fold:hidden">Step {step} of 2</span>
        </div>

        {/* progress (phone) */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 fold:hidden">
          {[1, 2].map((n) => (
            <span key={n} className={cn("h-1 rounded-full transition-colors", n <= step ? "bg-gradient-to-r from-primary to-secondary" : "bg-muted")} />
          ))}
        </div>

        <h1 className="relative mt-5 text-[26px] font-bold leading-tight tracking-tight fold:mt-10 fold:text-[32px] fold:leading-[1.1]">
          {step === 1 ? (
            <>Welcome to <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Poscura</span></>
          ) : (
            "Tracking preferences"
          )}
        </h1>
        <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground fold:mt-3 fold:text-[14.5px]">
          {step === 1 ? "Let's set up your profile to personalise your posture plan." : "Tell us how you'd like to track your posture."}
        </p>

        {/* progress + stepper (foldable) */}
        <div className="relative mt-8 hidden fold:mt-auto fold:block fold:pt-10">
          <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-muted-foreground">
            <span>Step {step} of 2</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${step * 50}%` }} />
          </div>
        </div>
        <ol className="relative mt-6 hidden fold:block">
          {STEPS.map((s, i) => {
            const n = i + 1, done = n < step, on = n === step;
            return (
              <li key={s.title} className="relative pb-5 last:pb-0">
                {i < STEPS.length - 1 && <span aria-hidden className={cn("absolute left-[13.5px] top-9 h-[calc(100%-2.5rem)] w-px", done ? "bg-success/60" : "bg-white/10")} />}
                <button
                  type="button"
                  disabled={n > step}
                  onClick={() => setStep(n as 1 | 2)}
                  className="group flex w-full items-start gap-3.5 text-left disabled:cursor-default"
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition",
                      done ? "bg-success/15 text-success ring-1 ring-inset ring-success/40" : on ? "bg-primary text-white shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-primary)_20%,transparent)]" : "text-muted-foreground ring-1 ring-inset ring-white/12",
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : n}
                  </span>
                  <span className="min-w-0 pt-0.5">
                    <span className={cn("block text-[14px] font-semibold transition", on || done ? "text-foreground" : "text-muted-foreground", done && "group-hover:text-primary")}>{s.title}</span>
                    <span className="mt-0.5 block text-[12px] text-muted-foreground">{s.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="relative mt-8 hidden border-t border-white/[0.06] pt-5 text-[12px] leading-relaxed text-muted-foreground fold:block">Takes about a minute. You can change this later in Settings.</p>
      </aside>

      {/* ---------- form ---------- */}
      <div className="mt-6 space-y-3 fold:mt-0">
        {step === 1 ? (
          <>
            <Card title="About you">
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name" required>
                  <TextInput value={firstName} onChange={setFirstName} placeholder="John" />
                </Field>
                <Field label="Last name" required>
                  <TextInput value={lastName} onChange={setLastName} placeholder="Marc" />
                </Field>
              </div>
              <Field label="Gender">
                <Segmented value={gender} onChange={(v) => setGender(v as Gender)} options={[["female", "Female"], ["male", "Male"], ["others", "Others"]]} />
              </Field>
              <Field label="Date of birth">
                <div className="relative">
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className={cn(inputCls, "pr-10 [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:opacity-0")}
                  />
                  <CalendarIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Height">
                  <TextInput value={height} onChange={setHeight} placeholder={"5' 7\""} unit="ft-in" />
                </Field>
                <Field label="Weight">
                  <TextInput value={weight} onChange={setWeight} placeholder="65" unit="kg" inputMode="decimal" />
                </Field>
              </div>
            </Card>

            <Card title="Your work day" hint="Helps us tune alerts to how long you sit.">
              <Field label="Occupation">
                <Chips value={occupation} onChange={setOccupation} options={["Office Worker", "Student", "Driver", "Healthcare", "Other"]} min={150} />
              </Field>
              <Field label="Years in role">
                <Chips value={years} onChange={setYears} options={["Under 1 year", "1–3 years", "3–5 years", "5+ years"]} min={110} />
              </Field>
              <Field label="Hours seated per week">
                <Chips value={hoursPerWeek} onChange={setHoursPerWeek} options={["Under 20 h", "20–40 h", "40+ h"]} min={92} />
              </Field>
            </Card>
          </>
        ) : (
          <>
            <Card title="Monitoring duration">
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: "30", label: "30 min", sub: "Quick check" },
                  { id: "60", label: "1 hour", sub: "Focused block" },
                  { id: "custom", label: "Custom", sub: "Set hours" },
                ] as { id: Duration; label: string; sub: string }[]).map((d) => {
                  const on = duration === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDuration(d.id)}
                      className={cn(
                        "flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition",
                        on ? "border-transparent bg-primary/[0.12] ring-1 ring-inset ring-primary/60" : "border-transparent bg-white/[0.03] ring-1 ring-inset ring-white/[0.06] hover:bg-white/[0.05]",
                      )}
                    >
                      <Timer className={cn("h-4 w-4", on ? "text-primary" : "text-muted-foreground")} />
                      <span>
                        <span className="block text-sm font-semibold">{d.label}</span>
                        <span className="block text-[10.5px] text-muted-foreground">{d.sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {duration === "custom" && (
                <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2.5 ring-1 ring-inset ring-white/[0.06]">
                  <span className="text-sm text-muted-foreground">Hours per session</span>
                  <div className="flex items-center gap-3">
                    <StepBtn label="Fewer hours" onClick={() => setCustomHours((h) => Math.max(1, h - 1))}><Minus className="h-4 w-4" /></StepBtn>
                    <span className="w-6 text-center text-lg font-semibold tabular-nums">{customHours}</span>
                    <StepBtn label="More hours" onClick={() => setCustomHours((h) => Math.min(12, h + 1))}><Plus className="h-4 w-4" /></StepBtn>
                  </div>
                </div>
              )}
            </Card>

            <Card title="Current postural status" hint="Any recent stiffness or pain in your neck, back or shoulders?">
              <textarea
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                placeholder="e.g. Stiff neck after long meetings"
                className={cn(inputCls, "h-auto min-h-24 resize-none py-2.5 leading-relaxed")}
              />
            </Card>

            <div className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 to-secondary/5 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Gift className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Have a referral code?</p>
                <div className="mt-2 flex gap-2">
                  <input value={referral} onChange={(e) => setReferral(e.target.value.toUpperCase())} placeholder="RFC_01289" className={cn(inputCls, "h-9 bg-background/60 font-mono text-[13px]")} />
                  <button type="button" disabled={!referral.trim()} className="h-9 shrink-0 rounded-xl border border-primary/50 px-4 text-sm font-semibold text-primary transition hover:bg-primary/10 disabled:opacity-40">
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* actions */}
        <div data-ob-footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border/60 bg-background/85 px-4 pb-4 pt-3 backdrop-blur-xl fold:sticky fold:inset-x-auto fold:-mx-1 fold:mt-2 fold:rounded-[22px] fold:border-0 fold:bg-gradient-to-t fold:from-background fold:from-70% fold:to-transparent fold:px-1 fold:pb-4 fold:pt-6 fold:backdrop-blur-0">
          <div className="flex gap-3">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex h-12 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-medium text-muted-foreground ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.05] hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            )}
            <button
              type="button"
              onClick={next}
              className="group flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_28px_-14px_var(--color-primary)] transition hover:brightness-110"
            >
              {step === 1 ? "Continue" : "Start Posture Monitor"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "flex h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition hover:border-white/[0.14] focus:border-primary/60 focus:bg-white/[0.05] focus:ring-4 focus:ring-primary/10";

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="glass-card space-y-5 p-4 fold:rounded-[24px] fold:p-6">
      <div>
        <h2 className="text-[16px] font-semibold tracking-tight">{title}</h2>
        {hint && <p className="mt-1 text-[12.5px] text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="text-[12.5px] font-medium text-muted-foreground">
        {label}
        {required && <span className="text-primary"> *</span>}
      </label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, unit, inputMode }: { value: string; onChange: (v: string) => void; placeholder?: string; unit?: string; inputMode?: "decimal" }) {
  return (
    <div className="relative">
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} className={cn(inputCls, unit && "pr-12")} />
      {unit && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{unit}</span>}
    </div>
  );
}

function Segmented({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/[0.03] p-1 ring-1 ring-inset ring-white/[0.06]">
      {options.map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={cn(
            "h-9 rounded-lg text-sm font-medium transition",
            value === id ? "bg-white/[0.09] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_4px_12px_-6px_rgba(0,0,0,0.6)]" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Chips({ value, onChange, options, min = 120 }: { value: string; onChange: (v: string) => void; options: string[]; min?: number }) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o)}
            style={{ flex: `1 1 ${min}px` }}
            className={cn(
              "relative flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-[13.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
              on ? "bg-primary/[0.12] text-foreground ring-1 ring-inset ring-primary/60" : "bg-white/[0.03] text-muted-foreground ring-1 ring-inset ring-white/[0.06] hover:bg-white/[0.05] hover:text-foreground",
            )}
          >
            {on && <Check className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={3} />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

function StepBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:border-primary/50 hover:text-foreground">
      {children}
    </button>
  );
}
