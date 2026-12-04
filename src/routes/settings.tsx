import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useGoBack } from "@/hooks/useGoBack";
import { useEffect, useState } from "react";
import { Bell, BellOff, Mic, Clock, Languages, ArrowLeft, ShieldAlert, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { useDesk } from "@/desktop/useDesk";
import { PageHead } from "@/desktop/ui";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BackButton } from "@/components/BackButton";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

type SectionProps = {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
};

type RowProps = {
  label: string;
  children: React.ReactNode;
};

function SettingsPage() {
  const router = useRouter();
  const goBack = useGoBack("/");
  const [language, setLanguage] = useState("en");
  
  const [voice, setVoice] = useState(false);
  const [allowNotifications, setAllowNotifications] = useState(true);
  const [postureAlerts, setPostureAlerts] = useState(false);
  const [workoutReminders, setWorkoutReminders] = useState(false);
  const [communityNotifications, setCommunityNotifications] = useState(true);

  const desk = useDesk();
  if (desk) return (
    <DeskSettings
      language={language} setLanguage={setLanguage}
      voice={voice} setVoice={setVoice}
      allow={allowNotifications} setAllow={setAllowNotifications}
      posture={postureAlerts} setPosture={setPostureAlerts}
      workout={workoutReminders} setWorkout={setWorkoutReminders}
      community={communityNotifications} setCommunity={setCommunityNotifications}
    />
  );
  return (
    <div className="-mx-4 -mt-4 desk:mx-auto desk:mt-0 desk:max-w-[760px]">
      {desk && <PageHead title="Settings" subtitle="Language, monitoring, voice and notifications" />}
      <header className="desk:hidden h-14 sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border flex items-center px-4 gap-2">
        <BackButton onClick={goBack} />
        <h1 className="text-base font-semibold">Settings</h1>
      </header>
      <div className="p-4 flex flex-col gap-4 desk:p-0 desk:!flex desk:!columns-auto desk:gap-5 desk:[&>div]:!contents desk:[&_section]:w-full desk:[&_section]:!mb-0 fold:block fold:columns-2 fold:gap-4 fold:[&_section]:break-inside-avoid fold:[&_section]:mb-4 hinge-split land:items-start">

      <div className="contents land:block land:space-y-4">
      <Section className="order-1" icon={Languages} title="Language">
        <Row label="App language">
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="fr">Français</SelectItem>
            </SelectContent>
          </Select>
        </Row>
      </Section>

      <Section className="order-3" icon={Mic} title="Voice">
        <Row label="Wake word"><span className="text-[15px] text-muted-foreground">Motion Future</span></Row>
        <Row label="Voice activation" hint="Always listen for wake word">
          <Switch checked={voice} onCheckedChange={setVoice} />
        </Row>
      </Section>

      <Section className="order-5" icon={ShieldAlert} title="Legal Information">
        <LinkRow label="Terms Of Service" />
        <LinkRow label="Privacy Policy" />
      </Section>
      </div>
      <div className="contents land:block land:space-y-4">
      <Section className="order-2" icon={Clock} title="Monitoring">
        <Row label="Session length">
          <Select defaultValue={desk ? "30" : "40"}>
            <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="20">20 min</SelectItem>
              <SelectItem value="30">30 min</SelectItem>
              <SelectItem value="40">40 min</SelectItem>
              <SelectItem value="60">60 min</SelectItem>
            </SelectContent>
          </Select>
        </Row>
        
      </Section>

      <Section className="order-4" icon={Bell} title="Notifications">
        {desk && <p className="mb-1 rounded-xl bg-destructive/[0.08] px-3 py-2.5 text-[12.5px] leading-relaxed text-destructive ring-1 ring-inset ring-destructive/20">Notifications are currently muted by your device. Turn them on in Settings to stay informed.</p>}
        <Row label="Allow notifications"><Switch checked={allowNotifications} onCheckedChange={setAllowNotifications} /></Row>
        <Row label="Posture alerts"><Switch checked={postureAlerts} onCheckedChange={setPostureAlerts} disabled={!allowNotifications} /></Row>
        <Row label="Workout reminders"><Switch checked={workoutReminders} onCheckedChange={setWorkoutReminders} disabled={!allowNotifications} /></Row>
        <Row label="Community notifications"><Switch checked={communityNotifications} onCheckedChange={setCommunityNotifications} disabled={!allowNotifications} /></Row>
      </Section>
      </div>
      </div>
    </div>
  );
}

function Section(props: SectionProps) {
  const { icon: Icon, title, children, className } = props;

  return (
    <section className={`glass-card px-4 pt-4 pb-1 desk:rounded-[24px] desk:px-6 desk:pt-5 ${className ?? ""}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon className="h-[18px] w-[18px] text-primary" />
        <h2 className="text-[15px] font-semibold">{title}</h2>
      </div>
      <div className="divide-y divide-border">{children}</div>
    </section>
  );
}

function Row(props: RowProps & { hint?: string }) {
  const { label, children, hint } = props;

  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-3 min-h-[28px]">
        <span className="text-[15px] text-foreground">{label}</span>
        {children}
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function LinkRow({ label }: { label: string }) {
  return (
    <button type="button" className="flex w-full items-center justify-between py-3.5 text-left text-[15px] hover:text-primary transition-colors">
      {label}
      <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
    </button>
  );
}

/* ───────── Desktop: section rail on the left, one calm column of cards on the right ───────── */
const DESK_SECTIONS = [
  { id: "language", icon: Languages, title: "Language" },
  { id: "monitoring", icon: Clock, title: "Monitoring" },
  { id: "voice", icon: Mic, title: "Voice" },
  { id: "notifications", icon: Bell, title: "Notifications" },
  { id: "legal", icon: ShieldAlert, title: "Legal Information" },
] as const;
type DeskId = (typeof DESK_SECTIONS)[number]["id"];

type DeskProps = {
  language: string; setLanguage: (v: string) => void;
  voice: boolean; setVoice: (v: boolean) => void;
  allow: boolean; setAllow: (v: boolean) => void;
  posture: boolean; setPosture: (v: boolean) => void;
  workout: boolean; setWorkout: (v: boolean) => void;
  community: boolean; setCommunity: (v: boolean) => void;
};

const deskSwitch = "h-6 w-11 data-[state=unchecked]:bg-white/[0.08] data-[state=unchecked]:ring-1 data-[state=unchecked]:ring-inset data-[state=unchecked]:ring-white/10";
const deskSelect = "h-10 w-44 rounded-xl border-white/10 bg-white/[0.03] px-3.5 text-[14px] font-medium transition hover:border-white/20 hover:bg-white/[0.05]";

function DeskSettings(p: DeskProps) {
  const [active, setActive] = useState<DeskId>("language");

  useEffect(() => {
    const els = DESK_SECTIONS.map((s) => document.getElementById(`set-${s.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id.replace("set-", "") as DeskId);
    }, { rootMargin: "-120px 0px -55% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (id: DeskId) => {
    setActive(id);
    document.getElementById(`set-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <PageHead title="Settings" subtitle="Language, monitoring, voice and notifications" />
      <div className="grid grid-cols-[220px_minmax(0,1fr)] items-start gap-10 max-[899px]:grid-cols-1 max-[899px]:gap-6">
        {/* section rail */}
        <nav aria-label="Settings sections" className="sticky top-[132px] flex flex-col gap-1 max-[899px]:hidden">
          {DESK_SECTIONS.map(({ id, icon: Icon, title }) => {
            const on = active === id;
            return (
              <button key={id} type="button" onClick={() => go(id)} aria-current={on ? "true" : undefined}
                className={cn(
                  "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-left text-[13.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                  on ? "bg-white/[0.07] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]" : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                )}>
                <span className={cn("absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary shadow-[0_0_10px_var(--color-primary)] transition-opacity", on ? "opacity-100" : "opacity-0")} />
                <Icon className={cn("h-4 w-4 shrink-0 transition-colors", on ? "text-primary" : "text-muted-foreground/70 group-hover:text-foreground")} />
                {title}
              </button>
            );
          })}
        </nav>

        {/* cards */}
        <div className="flex flex-col gap-5">
          <DeskCard id="language" icon={Languages} title="Language">
            <DeskRow label="App language">
              <Select value={p.language} onValueChange={p.setLanguage}>
                <SelectTrigger className={deskSelect}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </DeskRow>
          </DeskCard>

          <DeskCard id="monitoring" icon={Clock} title="Monitoring">
            <DeskRow label="Session length">
              <Select defaultValue="30">
                <SelectTrigger className={deskSelect}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="20">20 min</SelectItem>
                  <SelectItem value="30">30 min</SelectItem>
                  <SelectItem value="40">40 min</SelectItem>
                  <SelectItem value="60">60 min</SelectItem>
                </SelectContent>
              </Select>
            </DeskRow>
          </DeskCard>

          <DeskCard id="voice" icon={Mic} title="Voice">
            <DeskRow label="Wake word">
              <span className="inline-flex h-10 w-44 items-center gap-2 rounded-xl bg-primary/[0.08] px-3.5 text-[14px] font-medium text-primary ring-1 ring-inset ring-primary/20">
                <Mic className="h-4 w-4 shrink-0" />Motion Future
              </span>
            </DeskRow>
            <DeskRow label="Voice activation" hint="Always listen for wake word">
              <Switch className={deskSwitch} checked={p.voice} onCheckedChange={p.setVoice} />
            </DeskRow>
          </DeskCard>

          <DeskCard id="notifications" icon={Bell} title="Notifications">
            <div className="mb-2 flex items-start gap-3 rounded-2xl bg-amber-400/[0.06] px-4 py-3 ring-1 ring-inset ring-amber-400/15">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-amber-300"><BellOff className="h-3.5 w-3.5" /></span>
              <p className="text-[13px] leading-relaxed text-amber-100/85">Notifications are currently muted by your device. Turn them on in Settings to stay informed.</p>
            </div>
            <DeskRow label="Allow notifications">
              <Switch className={deskSwitch} checked={p.allow} onCheckedChange={p.setAllow} />
            </DeskRow>
            <div data-group className={cn("transition-opacity", !p.allow && "opacity-45")}>
              <DeskRow label="Posture alerts" sub><Switch className={deskSwitch} checked={p.posture} onCheckedChange={p.setPosture} disabled={!p.allow} /></DeskRow>
              <DeskRow label="Workout reminders" sub><Switch className={deskSwitch} checked={p.workout} onCheckedChange={p.setWorkout} disabled={!p.allow} /></DeskRow>
              <DeskRow label="Community notifications" sub><Switch className={deskSwitch} checked={p.community} onCheckedChange={p.setCommunity} disabled={!p.allow} /></DeskRow>
            </div>
          </DeskCard>

          <DeskCard id="legal" icon={ShieldAlert} title="Legal Information">
            {["Terms Of Service", "Privacy Policy"].map((l) => (
              <button key={l} type="button" className="group -mx-3 flex w-[calc(100%+1.5rem)] items-center justify-between rounded-xl px-3 py-3.5 text-left text-[14.5px] transition hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                {l}
                <ChevronRight className="h-4 w-4 text-muted-foreground/60 transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </button>
            ))}
          </DeskCard>
        </div>
      </div>
    </div>
  );
}

function DeskCard({ id, icon: Icon, title, children }: { id: DeskId; icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <section id={`set-${id}`} data-anim-card className="scroll-mt-[132px] rounded-[24px] surface-card px-6 pb-2 pt-5 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]">
      <header className="mb-1 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-secondary/10 text-primary ring-1 ring-inset ring-primary/20"><Icon className="h-[17px] w-[17px]" /></span>
        <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
      </header>
      <div className="divide-y divide-white/[0.05] [&>[data-group]]:divide-y [&>[data-group]]:divide-white/[0.05]">{children}</div>
    </section>
  );
}

function DeskRow({ label, hint, sub, children }: { label: string; hint?: string; sub?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex min-h-[64px] items-center justify-between gap-6 py-3", sub && "pl-4")}>
      <div className="min-w-0">
        <div className="text-[14.5px] font-medium text-foreground">{label}</div>
        {hint && <div className="mt-0.5 text-[12.5px] text-muted-foreground">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
