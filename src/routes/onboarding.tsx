import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Briefcase, Calendar as CalendarIcon, Car, Check, Gift, GraduationCap, Minus, Clock3, Clock6, Clock9, Leaf, Mars, MoreHorizontal, NonBinary, Sprout, TreeDeciduous, Trees, Plus, Ruler, Stethoscope, Timer, UserRound, Venus, Weight } from "lucide-react";
import { LightArcs } from "@/components/LightArcs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import logo from "@/assets/poscura-logo.png";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({ component: OnboardingPage });

type Gender = "female" | "male" | "others";
type Duration = "30" | "60" | "custom";

// one card per step; the side stepper uses the cards' own titles and hints
const STEPS = [
  { title: "About you", hint: "Basics that shape your plan" },
  { title: "Your work day", hint: "Helps us tune alerts to how long you sit." },
  { title: "Monitoring duration", hint: "How you'd like to be monitored" },
  { title: "Current postural status", hint: "Any recent stiffness or pain in your neck, back or shoulders?" },
];
type Step = 1 | 2 | 3 | 4;

function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);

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
    if (step < 4) {
      setStep((step + 1) as Step);
      window.scrollTo({ top: 0 });
    } else navigate({ to: "/posture-monitor" });
  };

  return (
    <div data-ob className="relative mx-auto w-full pb-28 fold:grid fold:max-w-[980px] desk:max-w-[1080px] fold:grid-cols-[minmax(240px,0.8fr)_1.4fr] land:grid-cols-2 fold:items-start fold:gap-8 hinge-split land:gap-x-6 fold:pb-6">
      {/* ambient light (phones): the same deep navy and light curves as Sign in, quieter */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden opacity-60 fold:hidden">
        <div className="absolute -right-24 -top-32 h-[380px] w-[380px] rounded-full bg-primary/[0.08] blur-[110px]" />
        <LightArcs />
      </div>

      {/* ---------- side / header ---------- */}
      <aside className="relative fold:sticky fold:top-4 fold:flex fold:min-h-[calc(100dvh-2rem)] fold:flex-col fold:overflow-hidden fold:glass-card fold:p-7">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-28 hidden h-72 w-72 rounded-full bg-primary/15 blur-3xl fold:block" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-20 hidden h-72 w-72 rounded-full bg-secondary/10 blur-3xl fold:block" />
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden opacity-40 fold:block"><LightArcs /></div>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LogoTile />
            <span className="text-[15px] font-semibold tracking-tight">Poscura</span>
          </div>
          <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11.5px] font-semibold text-foreground/80 ring-1 ring-inset ring-white/[0.08] fold:hidden">Step {step} of 4</span>
        </div>

        {/* progress (phone) */}
        <div className="mt-4 grid grid-cols-4 gap-1.5 fold:hidden">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={cn("h-1.5 rounded-full transition-colors", n <= step ? "bg-gradient-to-r from-primary to-secondary shadow-[0_0_12px_-2px_var(--color-primary)]" : "bg-white/[0.07]")} />
          ))}
        </div>

        <h1 className="relative mt-6 text-[28px] font-bold leading-tight tracking-tight fold:mt-10 fold:text-[34px] fold:leading-[1.1]">
          {step <= 2 ? (
            <>Welcome to <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, var(--primary), var(--secondary))" }}>Poscura</span></>
          ) : (
            "Tracking preferences"
          )}
        </h1>
        <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground fold:mt-3 fold:text-[14.5px]">
          {step <= 2 ? "Let's set up your profile to personalise your posture plan." : "Tell us how you'd like to track your posture."}
        </p>

        {/* progress + stepper (foldable) */}
        <div className="relative mt-8 hidden fold:mt-10 fold:block">
          <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-muted-foreground">
            <span>Step {step} of 4</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <span className="block h-full rounded-full bg-gradient-to-r from-primary to-secondary shadow-[0_0_12px_-2px_var(--color-primary)] transition-[width] duration-500" style={{ width: `${step * 25}%` }} />
          </div>
        </div>
        <ol className="relative mt-6 hidden fold:block">
          {STEPS.map((s, i) => {
            const n = i + 1, done = n < step, on = n === step;
            return (
              <li key={s.title} className="relative pb-6 last:pb-0">
                {i < STEPS.length - 1 && <span aria-hidden className={cn("absolute left-[13.5px] top-9 h-[calc(100%-2.5rem)] w-px", done ? "bg-success/60" : "bg-white/10")} />}
                <button
                  type="button"
                  disabled={n > step}
                  onClick={() => setStep(n as Step)}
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
        <p className="relative mt-auto hidden border-t border-white/[0.06] pt-5 text-[12px] leading-relaxed text-muted-foreground fold:block">Takes about a minute. You can change this later in Settings.</p>
      </aside>

      {/* ---------- form ---------- */}
      <div className="mt-6 space-y-3 fold:mt-0">
        <div key={step} className="ps-rise space-y-3">
        {step === 1 && (<>
            <Card title="About you" icon={UserRound}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name" required>
                  <TextInput value={firstName} onChange={setFirstName} placeholder="John" />
                </Field>
                <Field label="Last name" required>
                  <TextInput value={lastName} onChange={setLastName} placeholder="Marc" />
                </Field>
              </div>
              <Field label="Gender">
                <Segmented value={gender} onChange={(v) => setGender(v as Gender)} options={[["female", "Female", Venus], ["male", "Male", Mars], ["others", "Others", NonBinary]]} />
              </Field>
              <Field label="Date of birth">
                <DobField value={dob} onChange={setDob} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Height">
                  <TextInput value={height} onChange={setHeight} placeholder={"5' 7\""} unit="ft-in" icon={Ruler} />
                </Field>
                <Field label="Weight">
                  <TextInput value={weight} onChange={setWeight} placeholder="65" unit="kg" inputMode="decimal" icon={Weight} />
                </Field>
              </div>
            </Card>

        </>)}
        {step === 2 && (<>
            <Card title="Your work day" icon={Briefcase} hint="Helps us tune alerts to how long you sit.">
              <Field label="Occupation">
                <Chips value={occupation} onChange={setOccupation} options={["Office Worker", "Student", "Driver", "Healthcare", "Other"]} min={150}
                  icons={{ "Office Worker": Briefcase, Student: GraduationCap, Driver: Car, Healthcare: Stethoscope, Other: MoreHorizontal }} />
              </Field>
              <Field label="Years in role">
                <Chips value={years} onChange={setYears} options={["Under 1 year", "1–3 years", "3–5 years", "5+ years"]} min={110}
                  icons={{ "Under 1 year": Sprout, "1–3 years": Leaf, "3–5 years": TreeDeciduous, "5+ years": Trees }} />
              </Field>
              <Field label="Hours seated per week">
                <Chips value={hoursPerWeek} onChange={setHoursPerWeek} options={["Under 20 h", "20–40 h", "40+ h"]} min={84}
                  icons={{ "Under 20 h": Clock3, "20–40 h": Clock6, "40+ h": Clock9 }} />
              </Field>
            </Card>
        </>)}
        {step === 3 && (<>
            <Card title="Monitoring duration" icon={Timer}>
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

        </>)}
        {step === 4 && (<>
            <Card title="Current postural status" icon={Activity} hint="Any recent stiffness or pain in your neck, back or shoulders?">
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
        </>)}
        </div>

        {/* actions: floats over a soft fade, full width of the form */}
        <div data-ob-footer className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-background via-background/90 to-transparent px-4 pb-4 pt-8 fold:sticky fold:inset-x-auto fold:mt-2 fold:!px-0 fold:pb-4 fold:pt-8">
          <div className="flex w-full gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => { setStep((step - 1) as Step); window.scrollTo({ top: 0 }); }}
                className="flex h-[52px] items-center justify-center gap-1.5 rounded-full bg-white/[0.04] px-5 text-sm font-medium text-muted-foreground ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.07] hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            )}
            <button
              type="button"
              onClick={next}
              className="group relative flex h-[52px] min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#4fb8ff] via-primary to-[#1a5cff] px-6 text-[15.5px] font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_16px_36px_-12px_rgb(31_139_255/0.85)] transition hover:brightness-110 active:scale-[0.98]"
            >
              <span aria-hidden className="lg-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              {step < 4 ? "Continue" : "Start Posture Monitor"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "flex h-12 w-full rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.02] px-4 text-[14.5px] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] placeholder:text-muted-foreground/60 outline-none transition hover:border-white/[0.14] focus:border-primary/60 focus:bg-primary/[0.06] focus:ring-4 focus:ring-primary/10";

function Card({ title, hint, icon: Icon, children }: { title: string; hint?: string; icon?: typeof Timer; children: React.ReactNode }) {
  return (
    <section className="ps-rise relative space-y-5 overflow-hidden rounded-[24px] bg-gradient-to-b from-white/[0.055] to-white/[0.02] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_50px_-30px_rgba(0,0,0,0.9)] ring-1 ring-inset ring-white/[0.08] backdrop-blur-md fold:p-6">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/[0.12] text-primary ring-1 ring-inset ring-primary/20">
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
        <div className="min-w-0 pt-0.5">
          <h2 className="text-[16px] font-semibold tracking-tight">{title}</h2>
          {hint && <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/* date of birth: tapping anywhere on the field opens a calendar (month and year dropdowns for quick jumps) */
function DobField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const date = value ? new Date(value + "T00:00:00") : undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  const shown = date ? `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}` : "";
  const today = new Date();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label="Date of birth" className={cn(inputCls, "items-center justify-between text-left", open && "border-primary/60 bg-primary/[0.06] ring-4 ring-primary/10")}>
          <span className={cn("tabular-nums", !shown && "text-muted-foreground/60")}>{shown || "dd/mm/yyyy"}</span>
          <CalendarIcon className={cn("h-4 w-4 shrink-0", open ? "text-primary" : "text-muted-foreground")} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} className="w-auto rounded-2xl border-white/[0.08] bg-[#121a2b] p-2 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          selected={date}
          defaultMonth={date ?? new Date(today.getFullYear() - 30, today.getMonth(), 1)}
          startMonth={new Date(today.getFullYear() - 100, 0)}
          endMonth={today}
          disabled={{ after: today }}
          onSelect={(d) => { if (d) { onChange(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`); setOpen(false); } }}
        />
      </PopoverContent>
    </Popover>
  );
}

/* the app icon as a small glowing tile (same look as Sign in) */
function LogoTile() {
  return (
    <span className="relative rounded-[13px] bg-gradient-to-b from-[#9ad4ff] via-[#2f7dff] to-[#1a4fd6] p-px shadow-[0_0_14px_0_rgb(56_140_255/0.45)]">
      <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-[12px] bg-gradient-to-b from-[#16408a] to-[#0a1636]">
        <img src={logo} alt="" className="h-6 w-6" />
      </span>
    </span>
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

function TextInput({ value, onChange, placeholder, unit, inputMode, icon: Icon }: { value: string; onChange: (v: string) => void; placeholder?: string; unit?: string; inputMode?: "decimal"; icon?: typeof Timer }) {
  return (
    <div className="group relative">
      {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-muted-foreground/80 transition-colors group-focus-within:text-primary" />}
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} className={cn(inputCls, unit && "pr-12", Icon && "pl-10")} />
      {unit && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{unit}</span>}
    </div>
  );
}

function Segmented({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string, (typeof Timer)?][] }) {
  return (
    <div className="grid grid-cols-3 gap-1 rounded-2xl bg-white/[0.03] p-1 ring-1 ring-inset ring-white/[0.06]">
      {options.map(([id, label, Icon]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={cn(
            "flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-medium transition",
            value === id ? "bg-primary/[0.16] text-foreground ring-1 ring-inset ring-primary/50 shadow-[0_6px_16px_-8px_var(--color-primary)]" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {Icon && <Icon className={cn("h-4 w-4 shrink-0", value === id ? "text-primary" : "text-muted-foreground/80")} />}
          {label}
        </button>
      ))}
    </div>
  );
}

function Chips({ value, onChange, options, min = 120, icons }: { value: string; onChange: (v: string) => void; options: string[]; min?: number; icons?: Record<string, typeof Timer> }) {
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
              "relative flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-3 text-[13.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
              on ? "bg-primary/[0.14] text-foreground ring-1 ring-inset ring-primary/60 shadow-[0_6px_16px_-10px_var(--color-primary)]" : "bg-white/[0.03] text-muted-foreground ring-1 ring-inset ring-white/[0.06] hover:bg-white/[0.05] hover:text-foreground",
            )}
          >
            {icons?.[o] ? (() => { const I = icons[o]; return <I className={cn("h-4 w-4 shrink-0", on ? "text-primary" : "text-muted-foreground/80")} />; })()
              : on && <Check className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={3} />}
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
