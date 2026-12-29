import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity, ArrowRight, Briefcase, Building2, Camera, ChartColumn, Check, Dumbbell, Facebook, FileText, Globe, GraduationCap,
  Instagram, Linkedin, ListChecks, Mail, Menu, Monitor, Phone, Play, Quote, Smartphone, Sparkles, TrendingUp, Users, X,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Card } from "@/components/PostureSummary";
/* poscura.ca's own buttons: 12 px corners, blue top-to-bottom gradient, bold label */
const gradBtn = "inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(#3b82f6,#2563eb)] px-8 font-bold text-white shadow-[0_4px_14px_rgba(59,130,246,0.35)] transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-60";
const ghostBtn = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-8 font-bold text-foreground transition hover:border-white/30 hover:bg-white/[0.04] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";
import logo from "@/assets/poscura-logo.png";
import heroImg from "@/assets/site/hero.webp";
import realTimeImg from "@/assets/site/real-time.webp";
import understandImg from "@/assets/site/understand-what.webp";
import workoutsImg from "@/assets/site/personalized-workouts.webp";
import communityImg from "@/assets/site/community-support.webp";
import demoMp4 from "@/assets/site/poscura-demo.mp4";
import demoPoster from "@/assets/site/poscura-demo-poster.jpg";
import { ABOUT, CONTACT, DOWNLOAD, FOOTER, HERO, NAV, OUTCOMES, PRICING, PROBLEM, START, STEPS, STORY, TESTIMONIALS, WHY, type LegalDoc, type Plan } from "./content";

/* poscura.ca rebuilt in the app's "calm premium" style: tonal surfaces, hairline borders, one blue accent,
   the gradient only on the main call to action. Copy is the live site's, word for word (see content.ts). */

const IMG: Record<string, string> = { "real-time": realTimeImg, "understand-what": understandImg, "personalized-workouts": workoutsImg, "community-support": communityImg };
const FEATURE_ICON = { "real-time": Camera, "understand-what": ChartColumn, "personalized-workouts": Dumbbell, "community-support": Users } as const;
const wrap = "mx-auto w-full max-w-[1320px] px-6 max-[699px]:px-5";
const card = "glass-card relative overflow-hidden";
/* the app's gradient icon tile (as on the plan card) */
const gTile = "grid shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary/10 text-primary";
/* the app's inner tile, used inside cards */
const inner = "rounded-2xl border border-[#162035]/50 bg-[#0d1322]/60";
const Glow = () => null;

/* ---------- scrolling to a home-page section (works from any site page) ---------- */
function useGoSection() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (id: string) => {
    if (pathname === "/site" || pathname === "/site/") document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else navigate({ to: "/site", search: { s: id } });
  };
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-[12px] font-bold uppercase tracking-[0.2em] text-primary">{children}</div>;
}

function Title({ lines, as = "h2", className }: { lines: readonly string[]; as?: "h1" | "h2"; className?: string }) {
  const T = as;
  return (
    <T className={cn(as === "h1" ? "text-[60px] font-extrabold leading-[1.1] tracking-[-1.5px] max-[1099px]:text-[48px] max-[699px]:text-[38px]" : "text-[48px] font-bold leading-[1.2] tracking-[-0.01em] max-[1099px]:text-[40px] max-[699px]:text-[32px]", className)}>
      {lines[0]} {lines[1] && <>{as === "h1" && <br className="max-[699px]:hidden" />}<span className="pc-grad">{lines[1]}</span></>}
    </T>
  );
}

function Head({ eyebrow, lines, sub, center = true }: { eyebrow?: string; lines: readonly string[]; sub?: string; center?: boolean }) {
  return (
    <div className={cn("max-w-[720px]", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Title lines={lines} className="mt-3" />
      {sub && <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Checks({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 text-[15px] text-foreground/90">
          <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={2.5} />{t}
        </li>
      ))}
    </ul>
  );
}

/* ---------- brand marks for the store buttons and socials (lucide has none) ---------- */
const AppleMark = (p: { className?: string }) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.24-.02 2.02-1.12 2.77-2.23.88-1.28 1.24-2.52 1.26-2.59-.03-.01-2.41-.92-2.42-3.66ZM14.1 5.86c.63-.77 1.06-1.83.94-2.9-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.27Z" /></svg>;
const PlayMark = (p: { className?: string }) => <svg viewBox="0 0 24 24" {...p}><path d="M4.2 2.6 13.6 12l-9.4 9.4a1.6 1.6 0 0 1-.6-1.3V3.9c0-.5.2-1 .6-1.3Z" fill="#34A853" /><path d="m16.8 8.8-3.2 3.2 3.2 3.2 3.6-2c.9-.5.9-1.9 0-2.4l-3.6-2Z" fill="#FBBC04" /><path d="M13.6 12 4.2 2.6c.4-.3 1-.4 1.6-.1l11 6.3-3.2 3.2Z" fill="#4285F4" /><path d="m13.6 12 3.2 3.2-11 6.3c-.6.3-1.2.2-1.6-.1l9.4-9.4Z" fill="#EA4335" /></svg>;
const WinMark = (p: { className?: string }) => <svg viewBox="0 0 24 24" {...p}><path fill="#F35325" d="M3 3h8.5v8.5H3z" /><path fill="#81BC06" d="M12.5 3H21v8.5h-8.5z" /><path fill="#05A6F0" d="M3 12.5h8.5V21H3z" /><path fill="#FFBA08" d="M12.5 12.5H21V21h-8.5z" /></svg>;
const XMark = (p: { className?: string }) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58l11.09 14.47Z" /></svg>;

function StoreBtn({ mark, small, big }: { mark: ReactNode; small: string; big: string }) {
  return (
    <button type="button" className="inline-flex h-[54px] min-w-[200px] items-center justify-center gap-2.5 rounded-full border-2 border-[#3b82f6]/40 bg-white px-5 text-left text-[#0b0f1a] shadow-[0_6px_18px_-8px_rgba(59,130,246,0.6)] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
      <span className="grid h-6 w-6 place-items-center">{mark}</span>
      <span className="leading-tight"><span className="block text-[10.5px] text-[#475569]">{small}</span><span className="block text-[16px] font-bold">{big}</span></span>
    </button>
  );
}

/* ---------- shell: sticky top bar + footer ---------- */
export function SiteShell({ children }: { children: ReactNode }) {
  const go = useGoSection();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); setOpen(false); }, [pathname]);
  const navLink = "px-3.5 py-1.5 text-[14.4px] font-medium text-muted-foreground transition hover:text-foreground";
  const item = (n: (typeof NAV)[number]) => "to" in n
    ? <Link key={n.label} to={n.to} className={cn(navLink, pathname === n.to && "text-foreground")}>{n.label}</Link>
    : <button key={n.label} onClick={() => { setOpen(false); go(n.section); }} className={navLink}>{n.label}</button>;
  return (
    <div className="pc-site min-h-screen bg-background text-foreground">
      <header className={cn("sticky top-0 z-50 border-b bg-[#0b0f1a]/80 backdrop-blur-xl transition-colors", scrolled ? "border-[#162035]" : "border-transparent")}>
        <div className="flex h-[65px] w-full items-center gap-4 px-10 max-[699px]:px-5">
          <Link to="/site" search={{ s: undefined }} className="flex items-center gap-2.5" aria-label="Poscura home">
            <img src={logo} alt="" className="h-9 w-9 object-contain" />
            <span className="-ml-1.5 text-[24px] font-extrabold tracking-[0.01em]">OSCURA</span>
          </Link>
          <nav className="mx-auto flex items-center gap-1 max-[1023px]:hidden">{NAV.map(item)}</nav>
          <span aria-label="English" title="English" className="h-[18px] w-[26px] shrink-0 overflow-hidden rounded-[3px] bg-[repeating-linear-gradient(#b22234_0_1.4px,#fff_1.4px_2.8px)] relative max-[1023px]:ml-auto"><span className="absolute left-0 top-0 h-[10px] w-[11px] bg-[#3c3b6e]" /></span>
          <button onClick={() => go("contact")} className={cn(gradBtn, "h-[34px] rounded-lg px-4 text-[14px]")}>Book A Demo</button>
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" className="hidden h-10 w-10 place-items-center rounded-full border border-white/10 max-[1023px]:grid">{open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</button>
        </div>
        {open && <nav className={cn(wrap, "grid gap-1 pb-4 min-[1024px]:hidden")}>{NAV.map(item)}</nav>}
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-white/[0.06]">
        <div className={cn(wrap, "grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 py-14 max-[899px]:grid-cols-2 max-[499px]:grid-cols-1")}>
          <div>
            <Link to="/site" search={{ s: undefined }} className="flex items-center gap-2.5"><img src={logo} alt="" className="h-8 w-8 rounded-lg object-contain" /><span className="text-[16px] font-bold tracking-[0.1em]">POSCURA</span></Link>
            <p className="mt-4 max-w-[280px] text-[14px] leading-relaxed text-muted-foreground">{FOOTER.tagline}</p>
            <div className="mt-5 flex gap-2">
              {FOOTER.social.map(([n, href]) => {
                const I = n === "LinkedIn" ? Linkedin : n === "Facebook" ? Facebook : n === "Instagram" ? Instagram : XMark;
                return <a key={n} href={href} target="_blank" rel="noreferrer" aria-label={n} className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] text-muted-foreground transition hover:border-white/20 hover:text-foreground"><I className="h-4 w-4" /></a>;
              })}
            </div>
          </div>
          {[FOOTER.product, FOOTER.company, FOOTER.legal].map((g) => (
            <div key={g.title}>
              <div className="text-[12px] font-semibold tracking-[0.18em] text-muted-foreground">{g.title}</div>
              <ul className="mt-4 grid gap-2.5">
                {g.links.map(([label, to]) => (
                  <li key={label}>{to.startsWith("/") ? <Link to={to as "/site/about"} className="text-[14px] text-foreground/80 transition hover:text-foreground">{label}</Link>
                    : <button onClick={() => go(to)} className="text-[14px] text-foreground/80 transition hover:text-foreground">{label}</button>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/[0.06]"><div className={cn(wrap, "py-6 text-[13px] text-muted-foreground")}>{FOOTER.copy}</div></div>
      </footer>
    </div>
  );
}

/* ---------- Home ---------- */
export function SiteHome({ section }: { section?: string }) {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    if (!section) return;
    const t = setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    return () => clearTimeout(t);
  }, [section]);
  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div className={cn(wrap, "relative grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center gap-10 pb-16 pt-14 max-[1023px]:grid-cols-1")}>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-[14px] font-semibold text-primary"><span className="h-2 w-2 rounded-full bg-[#22c55e]" />{HERO.eyebrow}</span>
            <Title as="h1" lines={HERO.title} className="mt-5" />
            <p className="mt-6 max-w-[560px] text-[24px] font-semibold leading-[1.4]">{HERO.lead}</p>
            {HERO.body.map((p) => <p key={p} className="mt-5 max-w-[560px] text-[16px] font-medium leading-[1.7] text-muted-foreground">{p}</p>)}
            <div className="mt-7 text-[14px] font-bold tracking-[0.2em] text-primary">{HERO.tagline}</div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/login" className={cn(gradBtn, "h-[45px] text-[16px]")}>{HERO.primary}<ArrowRight className="h-4 w-4" /></Link>
              <button onClick={() => setDemo(true)} className={cn(ghostBtn, "h-[45px] text-[16px]")}><Play className="h-4 w-4 fill-current" />{HERO.secondary}</button>
            </div>
          </div>
          <img src={heroImg} alt="Your AI Personalized-hero" className="w-[118%] max-w-none min-[1024px]:-mr-[10%] max-[1023px]:w-full" width={1416} height={825} />
        </div>
      </section>

      {/* outcomes */}
      <section className={cn(wrap, "pt-20")}>
        <Head eyebrow={OUTCOMES.eyebrow} lines={OUTCOMES.title} sub={OUTCOMES.sub} />
        <div className="mt-14 grid gap-20">
          {OUTCOMES.features.map((f, i) => {
            const I = FEATURE_ICON[f.key as keyof typeof FEATURE_ICON];
            return (
              <div key={f.key} className="grid grid-cols-2 items-center gap-14 max-[899px]:grid-cols-1 max-[899px]:gap-6">
                <div className={cn(i % 2 && "order-2 max-[899px]:order-none")}>
                  <span className={cn(gTile, "h-14 w-14")}><I className="h-6 w-6" /></span>
                  <h3 className="mt-5 text-[30px] font-bold leading-[1.2] max-[699px]:text-[24px]">{f.title}</h3>
                  <p className="mt-4 text-[15.5px] leading-relaxed text-muted-foreground">{f.body}</p>
                  <div className="mt-6"><Checks items={f.points} /></div>
                </div>
                <img src={IMG[f.key]} alt={f.title} className="w-full" width={1300} height={1000} loading="lazy" />
              </div>
            );
          })}
        </div>
      </section>

      {/* how it works */}
      <section id="how-it-works" className={cn(wrap, "scroll-mt-24 pt-28")}>
        <Head eyebrow={STEPS.eyebrow} lines={STEPS.title} sub={STEPS.sub} />
        <ol className="mt-12 grid grid-cols-4 gap-4 max-[1023px]:grid-cols-2 max-[599px]:grid-cols-1">
          {STEPS.items.map((s, i) => {
            const I = [Activity, FileText, Dumbbell, TrendingUp][i];
            return (
              <li key={s.title} className={cn(card, "p-5")}>
                <Glow />
                <div className="relative flex items-center justify-between">
                  <span className={cn(gTile, "h-12 w-12")}><I className="h-5 w-5" /></span>
                  <span className="text-[56px] font-extrabold leading-none tabular-nums text-white/[0.06]">{i + 1}</span>
                </div>
                <h3 className="relative mt-5 text-[20px] font-bold">{s.title}</h3>
                <p className="relative mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* the invisible problem */}
      <section className={cn(wrap, "pt-28")}>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 max-[899px]:grid-cols-1">
          <div>
            <Eyebrow>{PROBLEM.eyebrow}</Eyebrow>
            <Title lines={PROBLEM.title} className="mt-3" />
            <p className="mt-5 text-[16px] leading-relaxed text-muted-foreground">{PROBLEM.body}</p>
            <figure className="mt-7 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/[0.12] to-secondary/[0.06] px-5 py-4">
              <Quote className="h-5 w-5 text-primary" />
              <blockquote className="mt-2 text-[19px] font-medium leading-snug">"{PROBLEM.quote}"</blockquote>
            </figure>
          </div>
          <div className="grid gap-4">
            {PROBLEM.audiences.map((a, i) => {
              const I = [Briefcase, GraduationCap, Building2][i];
              return (
                <Card key={a.title} title={a.title} icon={I}>
                  <p className="text-[14.5px] leading-relaxed text-muted-foreground">{a.body}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* why poscura */}
      <section id="why-poscura" className={cn(wrap, "scroll-mt-24 pt-28")}>
        <Head eyebrow={WHY.eyebrow} lines={WHY.title} sub={WHY.sub} />
        <div className="mt-12 grid grid-cols-5 gap-4 max-[1099px]:grid-cols-3 max-[699px]:grid-cols-1">
          {WHY.items.map((w) => (
            <div key={w.title} className={cn(card, "p-4")}>
              <Glow />
              <span className={cn(gTile, "relative h-10 w-10")}><Sparkles className="h-4 w-4" /></span>
              <h3 className="relative mt-4 text-[16px] font-semibold leading-snug">{w.title}</h3>
              <p className="relative mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      <Pricing />

      {/* testimonials */}
      <section className={cn(wrap, "pt-28")}>
        <Head lines={[TESTIMONIALS.title]} sub={TESTIMONIALS.sub} />
        <div className="mt-12 grid grid-cols-3 gap-4 max-[899px]:grid-cols-1">
          {TESTIMONIALS.items.map((t) => (
            <figure key={t.name} className={cn(card, "flex flex-col p-5")}>
              <Glow />
              <Quote className="relative h-6 w-6 text-primary" />
              <blockquote className="relative mt-4 flex-1 text-[15.5px] leading-relaxed text-foreground/90">"{t.quote}"</blockquote>
              <figcaption className={cn(inner, "relative mt-5 flex items-center gap-3 p-3")}>
                <span className={cn(gTile, "h-10 w-10 rounded-full text-[13px] font-semibold")}>{t.name.split(" ").map((x) => x[0]).join("")}</span>
                <span><span className="block text-[15px] font-semibold">{t.name}</span><span className="block text-[13px] text-muted-foreground">{t.role}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* download */}
      <section className={cn(wrap, "pt-28")}>
        <div className={cn(card, "p-8 max-[699px]:p-5")}>
          <Glow />
          <div className="relative grid grid-cols-[0.85fr_1.1fr_1.1fr] gap-5 max-[1023px]:grid-cols-1">
            <div className="self-center"><h2 className="text-[36px] font-bold leading-[1.2]">{DOWNLOAD.title}</h2><p className="mt-3 text-[15.5px] leading-relaxed text-muted-foreground">{DOWNLOAD.sub}</p></div>
            {[{ ...DOWNLOAD.mobile, I: Smartphone, btns: [<StoreBtn key="a" mark={<AppleMark className="h-6 w-6" />} small="Download on the" big="App Store" />, <StoreBtn key="g" mark={<PlayMark className="h-5 w-5" />} small="GET IT ON" big="Google Play" />] },
              { ...DOWNLOAD.desktop, I: Monitor, btns: [<StoreBtn key="m" mark={<AppleMark className="h-6 w-6" />} small="Download for" big="Mac OS" />, <StoreBtn key="w" mark={<WinMark className="h-5 w-5" />} small="Download for" big="Windows" />] }].map((d) => (
              <div key={d.title} className={cn(inner, "p-5")}>
                <span className={cn(gTile, "h-12 w-12")}><d.I className="h-5 w-5" /></span>
                <h3 className="mt-4 text-[19px] font-semibold">{d.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{d.body}</p>
                <div className="mt-5 flex flex-wrap gap-2.5">{d.btns}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* start today */}
      <section className={cn(wrap, "pt-28")}>
        <div className="grid grid-cols-[1.2fr_1fr] items-center gap-12 max-[899px]:grid-cols-1">
          <div>
            <Eyebrow>{START.eyebrow}</Eyebrow>
            <Title lines={START.title} className="mt-3" />
            <p className="mt-5 text-[16px] leading-relaxed text-muted-foreground">{START.body}</p>
            <Link to="/login" className={cn(gradBtn, "mt-8 h-[45px] text-[16px]")}>{START.cta}<ArrowRight className="h-4 w-4" /></Link>
          </div>
          <Card title={START.getTitle} icon={ListChecks}>
            <Checks items={START.get} />
          </Card>
        </div>
      </section>

      <Contact />

      <Dialog open={demo} onOpenChange={setDemo}>
        <DialogContent className="max-w-[min(1100px,calc(100vw-48px))] gap-0 overflow-hidden rounded-[24px] border-white/[0.08] bg-black p-0">
          <DialogTitle className="sr-only">Poscura demo</DialogTitle>
          <DialogDescription className="sr-only">A walkthrough of the Poscura app</DialogDescription>
          {demo && <video src={demoMp4} poster={demoPoster} controls autoPlay playsInline className="block aspect-[1920/1024] w-full" />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, ReactNode][] }) {
  return (
    <div role="radiogroup" className="inline-flex rounded-full bg-white/[0.04] p-1 ring-1 ring-inset ring-white/[0.06]">
      {options.map(([v, label]) => (
        <button key={v} role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={cn("inline-flex h-10 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition", value === v ? "bg-[#3b82f6] text-white" : "text-muted-foreground hover:text-foreground")}>{label}</button>
      ))}
    </div>
  );
}

function Pricing() {
  const [who, setWho] = useState<"personal" | "business">("personal");
  const [term, setTerm] = useState<"monthly" | "annual">("monthly");
  const plans: Plan[] = PRICING[who][term];
  return (
    <section id="pricing" className={cn(wrap, "scroll-mt-24 pt-28")}>
      <Head eyebrow={PRICING.eyebrow} lines={PRICING.title} sub={PRICING.sub} />
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Seg value={who} onChange={setWho} options={[["personal", "Personal"], ["business", "Business"]]} />
        <Seg value={term} onChange={setTerm} options={[["monthly", "Monthly"], ["annual", <>Annual <span className="rounded-md bg-success/15 px-1.5 py-0.5 text-[10.5px] font-bold text-success">{PRICING.save[who]}</span></>]]} />
      </div>
      <div className={cn("mt-10 grid gap-4", plans.length === 3 ? "grid-cols-3 max-[1023px]:grid-cols-1" : "mx-auto max-w-[820px] grid-cols-2 max-[799px]:grid-cols-1")}>
        {plans.map((p) => (
          <div key={p.name} className={cn("relative flex flex-col rounded-2xl border bg-[#0d1322]/60 p-8", p.popular ? "border-primary/40 shadow-[0_0_40px_-10px_rgba(59,130,246,0.3)]" : "border-[#162035]/50")}>
            {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#3b82f6] px-4 py-0.5 text-[12px] font-bold text-white">Most Popular</span>}
            <div className="text-[17px] font-bold tracking-[0.06em]">{p.name}</div>
            {p.tag && <div className="mt-1 text-[13px] text-foreground/75">{p.tag}</div>}
            {p.range && <div className="mt-1 text-[13px] text-foreground/75">{p.range}</div>}
            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {p.old && <span className="text-[16px] text-muted-foreground line-through">{p.old}</span>}
              {p.save && <span className="rounded-2xl bg-[#ffd981] px-2 py-0.5 text-[12.5px] font-semibold text-[#0b0f1a]">{p.save}</span>}
            </div>
            <div className="mt-1 text-[36px] font-extrabold tracking-[-0.02em] tabular-nums">{p.price}</div>
            <div className="text-[13.5px] text-muted-foreground">{p.unit}</div>
            <div className="my-6 h-px bg-white/[0.06]" />
            {p.biz && <div className="mb-3 text-[12px] font-semibold tracking-[0.16em] text-muted-foreground">Member Benefits</div>}
            <Checks items={p.points} />
            {p.biz && <><div className="mb-3 mt-6 text-[12px] font-semibold tracking-[0.16em] text-muted-foreground">Business Benefits</div><Checks items={p.biz} /></>}
            <div className="flex-1" />
            <Link to="/subscribe" className={cn(p.popular ? gradBtn : ghostBtn, "mt-8 h-12 w-full text-[15px]")}>{PRICING.cta}</Link>
          </div>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  const f = CONTACT.fields;
  const field = "relative h-[53px] w-full rounded-lg border border-[#1d293d] bg-[#0f1628] px-4 text-[15px] text-foreground placeholder:text-muted-foreground/70 transition focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/30";
  return (
    <section id="contact" className={cn(wrap, "scroll-mt-24 pt-28")}>
      <div className="grid grid-cols-[1fr_1.3fr] gap-12 max-[899px]:grid-cols-1">
        <div>
          <Eyebrow>{CONTACT.eyebrow}</Eyebrow>
          <Title lines={CONTACT.title} className="mt-3" />
          <p className="mt-5 text-[16px] leading-relaxed text-muted-foreground">{CONTACT.sub}</p>
          <ul className="mt-8 grid max-w-[360px] gap-2.5">
            {[[Globe, CONTACT.web, "https://www.poscura.ca"], ...CONTACT.phones.map((p) => [Phone, p, "tel:" + p.replace(/[^+\d]/g, "")]), [Mail, CONTACT.email, "mailto:" + CONTACT.email]].map(([I, label, href]) => {
              const Icon = I as typeof Globe;
              return <li key={label as string}><a href={href as string} className={cn(inner, "flex items-center gap-3 p-2.5 pr-4 text-[15px] text-foreground/85 transition hover:border-white/[0.14] hover:text-foreground")}><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/[0.13] text-primary"><Icon className="h-4 w-4" /></span>{label as string}</a></li>;
            })}
          </ul>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className={cn(card, "grid grid-cols-2 gap-3 p-5 max-[599px]:grid-cols-1")}>
          <input required placeholder={f.first} className={field} />
          <input required placeholder={f.last} className={field} />
          <input required type="email" placeholder={f.email} className={field} />
          <input placeholder={f.business} className={field} />
          <input placeholder={f.phone} className={cn(field, "col-span-2 max-[599px]:col-span-1")} />
          <textarea placeholder={f.message} rows={5} className={cn(field, "col-span-2 h-auto py-3 max-[599px]:col-span-1")} />
          <button className={cn(gradBtn, "col-span-2 h-12 text-[15px] max-[599px]:col-span-1")} disabled={sent}>{sent ? <Check className="h-4 w-4" /> : CONTACT.submit}</button>
        </form>
      </div>
    </section>
  );
}

/* ---------- About Us ---------- */
export function SiteAbout() {
  return (
    <div className={cn(wrap, "pt-14")}>
      <Title as="h1" lines={ABOUT.title} className="text-center" />
      <div className="mx-auto mt-12 max-w-[860px] text-[16.5px] leading-relaxed text-muted-foreground">
        {ABOUT.intro.map((p) => <p key={p} className="mt-4">{p}</p>)}
        <p className="mt-6">{ABOUT.missionLead}</p>
        <p className="mt-3 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/[0.12] to-secondary/[0.06] px-5 py-4 text-[19px] font-medium leading-snug text-foreground">{ABOUT.missionLine}</p>
        {ABOUT.body.map((p) => <p key={p} className="mt-4">{p}</p>)}
      </div>
      <div className="mx-auto mt-14 grid max-w-[1000px] grid-cols-2 gap-4 max-[799px]:grid-cols-1">
        {[ABOUT.mission, ABOUT.vision].map((m, i) => (
          <Card key={m.title} title={m.title} icon={i ? TrendingUp : Sparkles}>
            <p className="text-[15.5px] leading-relaxed text-muted-foreground">{m.body}</p>
          </Card>
        ))}
      </div>
      <div className="mt-24"><Head lines={[ABOUT.teamTitle]} sub={ABOUT.teamSub} /></div>
      <ul className="mx-auto mt-12 grid max-w-[1000px] grid-cols-3 gap-4 max-[899px]:grid-cols-2 max-[499px]:grid-cols-1">
        {ABOUT.team.map((m) => <TeamCard key={m.name} {...m} />)}
      </ul>
    </div>
  );
}

function TeamCard({ name, role, img }: { name: string; role: string; img: string }) {
  const [broken, setBroken] = useState(false);
  const check = (el: HTMLImageElement | null) => { if (el && el.complete && el.naturalWidth === 0) setBroken(true); };
  return (
    <li className={cn(card, "p-2")}>
      <div className="aspect-square overflow-hidden rounded-[16px] bg-white/[0.03]">
        {broken ? <div className="grid h-full place-items-center text-[40px] font-semibold text-primary/70">{name.split(" ").map((x) => x[0]).join("")}</div>
          /* the real team photos stay on poscura.ca; the prototype shows them from there */
          : <img ref={check} src={`https://poscura.ca/assets/about-us/team/${img}.jpg`} alt="" loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover" />}
      </div>
      <div className="px-3 pb-2 pt-3"><div className="text-[16px] font-semibold">{name}</div><div className="mt-0.5 text-[14px] text-muted-foreground">{role}</div></div>
    </li>
  );
}

/* ---------- Our Story ---------- */
export function SiteStory() {
  return (
    <div className={cn(wrap, "pt-14")}>
      <Title as="h1" lines={STORY.title} className="text-center" />
      <article className={cn(card, "mx-auto mt-12 max-w-[900px] p-10 max-[699px]:p-6")}>
        <Glow />
        <span className={cn(gTile, "relative h-12 w-12")}><Quote className="h-5 w-5" /></span>
        <div className="relative mt-5 text-[16.5px] leading-[1.75] text-foreground/80">{STORY.paragraphs.map((p) => <p key={p.slice(0, 20)} className="mt-5 first:mt-0">{p}</p>)}</div>
        <div className={cn(inner, "relative mt-8 flex items-center gap-4 p-3")}>
          <span className={cn(gTile, "h-12 w-12 rounded-full text-[15px] font-semibold")}>{STORY.author.initials}</span>
          <span><span className="block text-[16px] font-semibold">{STORY.author.name}</span><span className="block text-[14px] text-muted-foreground">{STORY.author.role}</span></span>
        </div>
      </article>
    </div>
  );
}

/* ---------- Privacy / Terms / Data deletion ---------- */
export function SiteLegal({ doc }: { doc: LegalDoc }) {
  return (
    <div className={cn(wrap, "max-w-[900px] pt-14")}>
      <Eyebrow>{doc.eyebrow}</Eyebrow>
      <h1 className="mt-3 text-[46px] font-semibold tracking-[-0.025em] max-[699px]:text-[34px]">{doc.title}</h1>
      {doc.date && <div className="mt-3 inline-flex rounded-full bg-white/[0.05] px-3 py-1 text-[13px] text-muted-foreground">{doc.date}</div>}
      {doc.intro?.map((p) => <p key={p} className="mt-5 text-[16px] leading-relaxed text-muted-foreground">{p}</p>)}
      <ol className="mt-10 grid gap-3">
        {doc.sections.map((s, i) => (
          <li key={s.title} className={cn(card, "px-5 pb-5 pt-3.5")}>
            <Glow />
            <h2 className="relative -mx-5 mb-1 flex items-center gap-3 border-b border-border px-5 pb-3 text-[14px] font-semibold tracking-[0.06em] text-foreground/90">
              <span className={cn(gTile, "h-7 w-7 rounded-lg text-[12px] tabular-nums")}>{String(i + 1).padStart(2, "0")}</span>{s.title}
            </h2>
            <div className="relative">
              {s.blocks.map((b, j) => (
                <div key={j} className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  {b.h && <h3 className="mb-2 mt-4 text-[15px] font-semibold text-foreground/90">{b.h}</h3>}
                  {b.p?.map((p) => <p key={p} className="mt-2 whitespace-pre-line">{p}</p>)}
                  {b.list && <ul className="mt-3 grid gap-2">{b.list.map((x) => <li key={x} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />{x}</li>)}</ul>}
                  {b.note && <p className="mt-4 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/[0.12] to-secondary/[0.06] px-4 py-3 text-foreground/90">{b.note}</p>}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
