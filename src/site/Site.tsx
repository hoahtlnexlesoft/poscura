import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import {
  Activity, ArrowRight, ArrowUp, Building, User, Briefcase, Building2, Camera, ChartColumn, Check, CircleCheck, Dumbbell, Eye, Facebook, FileSearch, FileText, Globe, GraduationCap,
  Instagram, Linkedin, ListChecks, Mail, Menu, Monitor, MonitorSmartphone, Phone, Play, Quote, Send, Shield, Smartphone, Sparkles, Star, TabletSmartphone, Target, TrendingUp, Users, X, Zap,
  ArrowUpRight,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Card } from "@/components/PostureSummary";
/* poscura.ca's own buttons: 12 px corners, blue top-to-bottom gradient, bold label */
const gradBtn = "inline-flex items-center justify-center gap-2 rounded-[12px] bg-[linear-gradient(#3b82f6,#2563eb)] px-8 font-bold text-white shadow-[0_4px_14px_rgba(59,130,246,0.35)] transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-60";
const ghostBtn = "inline-flex items-center justify-center gap-2 rounded-[12px] border border-white/15 px-8 font-bold text-foreground transition hover:border-white/30 hover:bg-white/[0.04] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";
import logo from "@/assets/poscura-logo.png";
import heroImg from "@/assets/site/hero.webp";
import realTimeImg from "@/assets/site/real-time.webp";
import understandImg from "@/assets/site/understand-what.webp";
import workoutsImg from "@/assets/site/personalized-workouts.webp";
import communityImg from "@/assets/site/community-support.webp";
import demoMp4 from "@/assets/site/poscura-demo.mp4";
import demoPoster from "@/assets/site/poscura-demo-poster.jpg";
import bannerImg from "@/assets/site/download-banner.jpg";
import dlPhone from "@/assets/site/dl-phone.webp";
import dlDesk from "@/assets/site/dl-desk.webp";
import devicesImg from "@/assets/site/devices.webp";
import { ABOUT, CONTACT, DOWNLOAD, FOOTER, HERO, TRIAL, NAV, OUTCOMES, PRICING, PROBLEM, START, STEPS, STORY, TESTIMONIALS, WHY, type LegalDoc, type Plan } from "./content";

/* poscura.ca rebuilt in the app's "calm premium" style: tonal surfaces, hairline borders, one blue accent,
   the gradient only on the main call to action. Copy is the live site's, word for word (see content.ts). */

const IMG: Record<string, string> = { "real-time": realTimeImg, "understand-what": understandImg, "personalized-workouts": workoutsImg, "community-support": communityImg };
const FEATURE_ICON = { "real-time": Camera, "understand-what": ChartColumn, "personalized-workouts": Dumbbell, "community-support": Users } as const;
/* the live site's containers: 1400 px wide; sections inset 32 px, the hero 24 px, the header 36 px, the footer 16 px */
const wrap = "mx-auto w-full max-w-[1400px] px-8 max-[699px]:px-5";
const card = "glass-card relative overflow-hidden";
/* the app's gradient icon tile (as on the plan card) */
const siteTile = "grid shrink-0 place-items-center rounded-lg border border-[#3b82f6]/20 bg-[#3b82f6]/10 text-[#3b82f6]";
const gTile = "grid shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary/10 text-primary";
/* the app's inner tile, used inside cards */
const inner = "rounded-2xl border border-[#162035]/50 bg-[#0d1322]/60";
// a light lift + soft blue glow on hover, shared by every card on the landing and its subpages
const glowHover = "transition duration-300 hover:-translate-y-0.5 hover:border-[#3b82f6]/30 hover:shadow-[0_14px_40px_-18px_rgba(59,130,246,0.35),0_0_40px_-24px_rgba(34,211,238,0.25)]";
const Glow = () => null;

/* ---------- scrolling to a home-page section (works from any site page) ---------- */
function useGoSection() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (id: string) => {
    if (pathname === "/landing" || pathname === "/landing/") document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else navigate({ to: "/landing", search: { s: id } });
  };
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-[12px] font-bold uppercase tracking-[0.2em] text-primary">{children}</div>;
}

function Title({ lines, as = "h2", className, br = false }: { lines: readonly string[]; as?: "h1" | "h2"; className?: string; br?: boolean }) {
  const T = as;
  return (
    <T className={cn(as === "h1" ? "text-[60px] font-extrabold leading-[1.1] tracking-[-1.5px] max-[1099px]:text-[48px] max-[699px]:text-[38px]" : "text-[clamp(26px,3.3vw,48px)] font-bold leading-[1.2] tracking-[-0.01em] min-[700px]:whitespace-nowrap", className)}>
      {lines[0]} {lines[1] && <>{(as === "h1" || br) && <br className="max-[699px]:hidden" />}<span className="pc-grad">{lines[1]}</span></>}
    </T>
  );
}

function Head({ eyebrow, lines, sub, center = true }: { eyebrow?: string; lines: readonly string[]; sub?: string; center?: boolean }) {
  return (
    <div className={cn("max-w-[1100px]", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Title lines={lines} className="mt-3" />
      {sub && <p className={cn("mt-4 max-w-[720px] text-[18px] leading-relaxed text-muted-foreground", center && "mx-auto")}>{sub}</p>}
    </div>
  );
}

function Checks({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 text-[16px] text-foreground/90">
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
  /* a white store badge — the brightest thing on its card, so it reads as the action */
  return (
    <button type="button" className="inline-flex h-[46px] items-center gap-2.5 rounded-xl bg-white px-4 text-left text-[#0b0f1a] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.8)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-12px_rgba(255,255,255,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60">
      <span className="grid h-5 w-5 shrink-0 place-items-center [&_svg]:h-5 [&_svg]:w-5">{mark}</span>
      <span className="leading-tight"><span className="block text-[9.5px] font-medium text-[#64748b]">{small}</span><span className="block text-[14.5px] font-bold tracking-[-0.01em]">{big}</span></span>
    </button>
  );
}

/* ---------- shell: sticky top bar + footer ---------- */
export function SiteShell({ children }: { children: ReactNode }) {
  const go = useGoSection();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [far, setFar] = useState(false);
  useEffect(() => {
    const f = () => { setScrolled(window.scrollY > 8); setFar(window.scrollY > 500); };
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
        <div className="mx-auto flex h-[65px] w-full max-w-[1400px] items-center gap-4 px-9 max-[699px]:px-5">
          <Link to="/landing" search={{ s: undefined }} className="flex items-center gap-2.5" aria-label="Poscura home">
            <img src={logo} alt="" className="h-9 w-9 object-contain" />
            <span className="-ml-1.5 text-[24px] font-extrabold tracking-[0.01em]">OSCURA</span>
          </Link>
          <nav className="mx-auto flex items-center gap-1 max-[1023px]:hidden">{NAV.map(item)}</nav>
          <span aria-label="English" title="English" className="h-[18px] w-[26px] shrink-0 overflow-hidden rounded-[3px] bg-[repeating-linear-gradient(#b22234_0_1.4px,#fff_1.4px_2.8px)] relative max-[1023px]:ml-auto"><span className="absolute left-0 top-0 h-[10px] w-[11px] bg-[#3c3b6e]" /></span>
          <button onClick={() => go("contact")} className={cn(gradBtn, "h-[34px] rounded-[8px] px-4 text-[14px]")}>Book A Demo</button>
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" className="hidden h-10 w-10 place-items-center rounded-full border border-white/10 max-[1023px]:grid">{open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</button>
        </div>
        {open && <nav className={cn(wrap, "grid gap-1 pb-4 min-[1024px]:hidden")}>{NAV.map(item)}</nav>}
      </header>
      <main>{children}</main>
      {/* back to top, as on poscura.ca */}
      <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={cn("fixed bottom-20 right-14 z-50 grid h-10 w-10 place-items-center rounded-full bg-[#3b82f6] text-white shadow-[0_6px_20px_rgba(59,130,246,0.45)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 max-[699px]:bottom-6 max-[699px]:right-5", far ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0")}>
        <ArrowUp className="h-5 w-5" />
      </button>
      <footer className="mt-24 border-t border-[#162035] bg-[#0d1322]/30 pb-7 pt-16">
        <div className={cn(wrap, "grid grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] gap-8 max-[899px]:grid-cols-2 max-[499px]:grid-cols-1")}>
          <div>
            <Link to="/landing" search={{ s: undefined }} className="flex items-center" aria-label="Poscura home"><img src={logo} alt="" className="h-9 w-9 object-contain" /><span className="-ml-1.5 text-[24px] font-extrabold">OSCURA</span></Link>
            <p className="mt-5 max-w-[260px] text-[16px] leading-[1.7] text-muted-foreground">{FOOTER.tagline}</p>
          </div>
          {[FOOTER.product, FOOTER.company, FOOTER.legal].map((g) => (
            <div key={g.title}>
              <div className="text-[12px] font-bold tracking-[0.2em]">{g.title}</div>
              <ul className="mt-5 grid gap-3">
                {g.links.map(([label, to]) => (
                  <li key={label}>{to.startsWith("/") ? <Link to={to as "/landing/about"} className="text-[15px] text-muted-foreground transition hover:text-foreground">{label}</Link>
                    : <button onClick={() => go(to)} className="text-[15px] text-muted-foreground transition hover:text-foreground">{label}</button>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={cn(wrap, "mt-12")}><div className="flex items-center justify-between gap-4 border-t border-[#162035] pt-7">
          <span className="text-[16px] text-muted-foreground">{FOOTER.copy}</span>
          <div className="flex gap-3">
            {FOOTER.social.map(([n, href]) => {
              const I = n === "LinkedIn" ? Linkedin : n === "Facebook" ? Facebook : n === "Instagram" ? Instagram : XMark;
              const bg = n === "LinkedIn" ? "bg-[#0a66c2]/25 text-[#5aa0e6]" : n === "Facebook" ? "bg-[#1877f2]/25 text-[#6ea4f5]" : n === "Instagram" ? "bg-[linear-gradient(45deg,#f58529,#dd2a7b,#8134af)] text-white" : "bg-white/10 text-white";
              return <a key={n} href={href} target="_blank" rel="noreferrer" aria-label={n} className={cn("grid h-[30px] w-[30px] place-items-center rounded-full transition hover:brightness-125", bg)}><I className="h-4 w-4" /></a>;
            })}
          </div>
        </div></div>
      </footer>
    </div>
  );
}

/* ---------- Home ---------- */
export function SiteHome({ section }: { section?: string }) {
  const [demo, setDemo] = useState(false);
  const [trial, setTrial] = useState(false);
  useEffect(() => {
    if (!section) return;
    const t = setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    return () => clearTimeout(t);
  }, [section]);
  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div className={cn(wrap, "relative grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center gap-10 px-6 pb-16 pt-14 max-[1023px]:grid-cols-1")}>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-[14px] font-semibold text-primary"><span className="h-2 w-2 rounded-full bg-[#22c55e]" />{HERO.eyebrow}</span>
            <Title as="h1" lines={HERO.title} className="mt-5" />
            <p className="mt-6 max-w-[560px] text-[24px] font-semibold leading-[1.4]">{HERO.lead}</p>
            {HERO.body.map((p) => <p key={p} className="mt-5 max-w-[560px] text-[16px] font-medium leading-[1.7] text-muted-foreground">{p}</p>)}
            <div className="mt-7 text-[14px] font-bold tracking-[0.2em] text-primary">{HERO.tagline}</div>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => setTrial(true)} className={cn(gradBtn, "h-[45px] text-[16px]")}>{HERO.primary}<ArrowRight className="h-4 w-4" /></button>
              <button onClick={() => setDemo(true)} className={cn(ghostBtn, "h-[45px] text-[16px]")}><Play className="h-4 w-4 fill-current" />{HERO.secondary}</button>
            </div>
          </div>
          <img src={heroImg} alt="Your AI Personalized-hero" className="w-[112%] max-w-none min-[1024px]:-translate-x-[7%] max-[1023px]:w-full" width={1416} height={825} />
        </div>
      </section>

      {/* outcomes */}
      <section className={cn(wrap, "pt-12")}>
        <Head eyebrow={OUTCOMES.eyebrow} lines={OUTCOMES.title} sub={OUTCOMES.sub} />
        <div className="mt-14 grid gap-20">
          {OUTCOMES.features.map((f, i) => {
            const I = FEATURE_ICON[f.key as keyof typeof FEATURE_ICON];
            return (
              <div key={f.key} className="grid grid-cols-2 items-center gap-14 max-[899px]:grid-cols-1 max-[899px]:gap-6">
                <div className={cn(i % 2 && "order-2 max-[899px]:order-none")}>
                  <span className={cn(gTile, "h-14 w-14")}><I className="h-6 w-6" /></span>
                  <h3 className="mt-5 text-[30px] font-bold leading-[1.2] max-[699px]:text-[24px]">{f.title}</h3>
                  <p className="mt-4 text-[18px] leading-[1.7] text-muted-foreground">{f.body}</p>
                  <div className="mt-6"><Checks items={f.points} /></div>
                </div>
                <img src={IMG[f.key]} alt={f.title} className="w-full" width={1300} height={1000} loading="lazy" />
              </div>
            );
          })}
        </div>
      </section>

      {/* how it works — as on poscura.ca */}
      <section id="how-it-works" className={cn(wrap, "scroll-mt-24 pt-28")}>
        <Head eyebrow={STEPS.eyebrow} lines={STEPS.title} sub={STEPS.sub} />
        <ol className="mt-14 grid grid-cols-4 gap-6 max-[1023px]:grid-cols-2 max-[599px]:grid-cols-1">
          {STEPS.items.map((s, i) => {
            const I = [Eye, FileSearch, Dumbbell, TrendingUp][i];
            return (
              <li key={s.title} className={cn("relative rounded-2xl border border-[#162035]/50 bg-[#0d1322]/60 p-8", glowHover)}>
                <span className="absolute right-6 top-4 text-[64px] font-extrabold leading-none text-white/[0.05]">{i + 1}</span>
                <span className={cn(siteTile, "h-14 w-14")}><I className="h-6 w-6" /></span>
                <h3 className="mt-6 text-[20px] font-bold">{s.title}</h3>
                <p className="mt-3 text-[16px] leading-[1.7] text-muted-foreground">{s.body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* the invisible problem */}
      <section className={cn(wrap, "pt-28")}>
        <div className="mx-auto max-w-[1100px] text-center">
          <Eyebrow>{PROBLEM.eyebrow}</Eyebrow>
          <Title lines={PROBLEM.title} className="mt-3" />
          <p className="mx-auto mt-5 max-w-[640px] text-[18px] leading-[1.6] text-muted-foreground">{PROBLEM.body}</p>
          <p className="mt-10 text-[22px] font-semibold italic leading-snug text-foreground/90">"{PROBLEM.quote}"</p>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-6 max-[899px]:grid-cols-1">
          {PROBLEM.audiences.map((a, i) => {
            const I = [Monitor, GraduationCap, Briefcase][i];
            const tone = ["border-[#3b82f6]/30 bg-[#3b82f6]/10 text-[#3b82f6]", "border-[#22c55e]/30 bg-[#22c55e]/10 text-[#22c55e]", "border-[#f59e0b]/30 bg-[#f59e0b]/10 text-[#f59e0b]"][i];
            return (
              <div key={a.title} className={cn("rounded-2xl border border-[#162035]/50 bg-[#0d1322]/60 p-8 text-center", glowHover)}>
                <span className={cn("mx-auto grid h-16 w-16 place-items-center rounded-xl border", tone)}><I className="h-7 w-7" /></span>
                <h3 className="mt-5 text-[17.6px] font-bold">{a.title}</h3>
                <p className="mt-3 text-[16px] leading-[1.7] text-muted-foreground">{a.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* why poscura */}
      <section id="why-poscura" className={cn(wrap, "scroll-mt-24 pt-20")}>
        <Head eyebrow={WHY.eyebrow} lines={WHY.title} sub={WHY.sub} />
        <div className="mx-auto mt-12 grid max-w-[900px] grid-cols-3 gap-6 max-[899px]:grid-cols-2 max-[599px]:grid-cols-1">
          {WHY.items.map((w, i) => {
            const I = [Zap, Activity, Shield, Target, TrendingUp][i];
            return (
              <div key={w.title} className={cn("rounded-2xl border border-[#162035]/50 bg-[#0d1322]/60 p-7", glowHover)}>
                <span className={cn(siteTile, "h-12 w-12")}><I className="h-5 w-5" /></span>
                <h3 className="mt-5 text-[16px] font-bold leading-snug">{w.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-muted-foreground">{w.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <Pricing />

      {/* testimonials */}
      <section className={cn(wrap, "pt-28")}>
        <div className="mx-auto max-w-[760px] text-center">
          <Quote className="mx-auto h-10 w-10 fill-[#3b82f6]/40 text-[#3b82f6]/0" />
          <h2 className="mt-4 text-[48px] font-bold leading-[1.2] max-[699px]:text-[32px]">{TESTIMONIALS.title}</h2>
          <p className="mt-4 text-[18px] leading-[1.45] text-muted-foreground">{TESTIMONIALS.sub}</p>
        </div>
        <div className="mt-14 grid grid-cols-3 gap-6 max-[899px]:grid-cols-1">
          {TESTIMONIALS.items.map((t) => (
            <figure key={t.name} className={cn("flex flex-col rounded-2xl border border-[#162035]/50 bg-[#0d1322]/60 p-8", glowHover)}>
              <div className="flex gap-1 text-[#f59e0b]">{[0, 1, 2, 3, 4].map((k) => <Star key={k} className="h-5 w-5 fill-current" />)}</div>
              <blockquote className="mt-5 flex-1 text-[16px] font-medium leading-[1.7] text-foreground/95">"{t.quote}"</blockquote>
              <figcaption className="mt-6 border-t border-white/[0.06] pt-5"><span className="block text-[15.2px] font-semibold">{t.name}</span><span className="block text-[14px] text-muted-foreground">{t.role}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* download: the title over the starry banner, then one glowing card per kind of device (blue for mobile,
          amber for desktop, no border), each with its words and dark store badges on the left and the app itself bleeding off the
          card's lower right corner — a phone running a live check, a desktop window with the report. No borders */}
      <section className="relative mt-16 overflow-hidden pb-4 pt-20 max-[699px]:pt-14">
        <div aria-hidden className="absolute inset-0 bg-cover bg-center opacity-70 [mask-image:linear-gradient(180deg,transparent,black_18%,black_82%,transparent)]" style={{ backgroundImage: `url(${bannerImg})` }} />
        <div className={cn(wrap, "relative")}>
          <div className="mx-auto max-w-[780px] text-center">
            <h2 className="text-[44px] font-bold leading-[1.12] tracking-[-0.025em] max-[699px]:text-[30px]">{DOWNLOAD.title}</h2>
            <p className="mx-auto mt-5 max-w-[620px] text-[17px] leading-[1.65] text-white/70">{DOWNLOAD.sub}</p>
          </div>
          <div className="mx-auto mt-12 grid max-w-[1080px] grid-cols-2 gap-6 max-[999px]:grid-cols-1">
            {[{ ...DOWNLOAD.mobile, I: TabletSmartphone, bg: "#3b82f6", glow: "#3b82f6",
                art: <img src={dlPhone} alt="" className="absolute -bottom-[46%] right-[8%] w-[27%] min-w-[120px] rotate-[8deg] rounded-[22px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9),0_0_0_5px_rgba(10,14,24,0.95)] transition duration-500 group-hover:-translate-y-2 max-[699px]:-bottom-[30%] max-[699px]:w-[36%]" />,
                btns: [<StoreBtn key="a" mark={<AppleMark className="h-6 w-6" />} small="Download on the" big="App Store" />, <StoreBtn key="g" mark={<PlayMark className="h-6 w-6" />} small="GET IT ON" big="Google Play" />] },
              { ...DOWNLOAD.desktop, I: MonitorSmartphone, bg: "#f5a524", glow: "#f5a524",
                art: <img src={dlDesk} alt="" className="absolute -bottom-[22%] -right-[10%] w-[50%] min-w-[220px] -rotate-[4deg] rounded-[12px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9),0_0_0_5px_rgba(10,14,24,0.95)] transition duration-500 group-hover:-translate-y-2 max-[699px]:-bottom-[10%] max-[699px]:w-[70%]" />,
                btns: [<StoreBtn key="m" mark={<AppleMark className="h-6 w-6" />} small="Download for" big="Mac OS" />, <StoreBtn key="w" mark={<WinMark className="h-6 w-6" />} small="Download for" big="Windows" />] }].map((d) => (
              <div key={d.title} className="group relative isolate min-h-[250px] overflow-hidden rounded-[22px] p-7 transition duration-300 hover:-translate-y-0.5 max-[699px]:min-h-[420px] max-[699px]:p-6"
                style={{ background: `linear-gradient(135deg, ${d.bg}47 0%, ${d.bg}14 38%, #0d1322 70%)`, boxShadow: `0 40px 80px -40px ${d.bg}66, inset 0 1px 0 rgba(255,255,255,0.08)` }}>
                <div aria-hidden className="pointer-events-none absolute -left-20 -top-28 -z-10 h-72 w-72 rounded-full opacity-[0.45] blur-3xl" style={{ background: d.glow }} />
                <div aria-hidden className="pointer-events-none absolute -bottom-24 right-0 -z-10 h-56 w-56 rounded-full opacity-[0.25] blur-3xl" style={{ background: d.glow }} />
                {d.art}
                <div className="relative max-w-[64%] max-[699px]:max-w-none">
                  <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: `${d.bg}33`, color: d.bg, boxShadow: `0 0 24px -4px ${d.bg}99` }}><d.I className="h-5 w-5" strokeWidth={1.8} /></span>
                  <h3 className="mt-4 text-[22px] font-bold tracking-[-0.015em]">{d.title}</h3>
                  <p className="mt-2 max-w-[280px] text-[14.5px] leading-[1.6] text-muted-foreground">{d.body}</p>
                  <div className="mt-6 flex flex-wrap gap-2.5 min-[1000px]:flex-nowrap">{d.btns}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* start today */}
      <section className="mt-20 border-y border-[#162035]/60 bg-[#0d1322]/40 py-16">
        <div className="mx-auto w-[min(900px,calc(100%-40px))] rounded-2xl border border-[#162035]/50 bg-[#0d1322]/60 p-16 text-center max-[699px]:p-7">
          <Eyebrow>{START.eyebrow}</Eyebrow>
          <Title lines={START.title} br className="mt-3" />
          <p className="mx-auto mt-5 max-w-[560px] text-[18px] leading-[1.6] text-muted-foreground">{START.body}</p>
          <div className="mt-10 text-[12px] font-bold tracking-[0.2em] text-muted-foreground">{START.getTitle}</div>
          <ul className="mx-auto mt-5 grid max-w-[560px] grid-cols-2 gap-x-10 gap-y-3 text-left max-[599px]:grid-cols-1">
            {START.get.map((g) => <li key={g} className="flex items-center gap-2.5 text-[14.4px]"><CircleCheck className="h-[18px] w-[18px] shrink-0 text-[#3b82f6]" />{g}</li>)}
          </ul>
          <button onClick={() => setTrial(true)} className={cn(gradBtn, "mt-10 h-[45px] rounded-[8px] text-[16px]")}>{START.cta} <ArrowRight className="h-4 w-4" /></button>
        </div>
      </section>

      <Contact />

      <TrialDialog open={trial} onOpenChange={setTrial} />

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

function Pricing() {
  const [who, setWho] = useState<"personal" | "business">("personal");
  const [term, setTerm] = useState<"monthly" | "annual">("monthly");
  const plans: Plan[] = PRICING[who][term];
  const pill = "rounded-full bg-[#1d293d] px-4 py-1 text-[16px] font-medium";
  return (
    <section id="pricing" className={cn(wrap, "scroll-mt-24 pt-20")}>
      <Head eyebrow={PRICING.eyebrow} lines={PRICING.title} sub={PRICING.sub} />
      <div className="mt-8 flex justify-center">
        {(["personal", "business"] as const).map((v) => (
          <button key={v} onClick={() => setWho(v)} className={cn("border-b-2 px-5 py-2.5 text-[14px] font-semibold capitalize transition", who === v ? "border-[#3b82f6] text-[#3b82f6]" : "border-transparent text-muted-foreground hover:text-foreground")}>{v}</button>
        ))}
      </div>
      <div className="mt-5 flex justify-center">
        <div role="radiogroup" className="inline-flex rounded-full border border-[#162035] bg-[#101829] p-1">
          {(["monthly", "annual"] as const).map((v) => (
            <button key={v} role="radio" aria-checked={term === v} onClick={() => setTerm(v)} className={cn("inline-flex items-center gap-2 rounded-full px-5 py-2 text-[14px] font-semibold capitalize transition", term === v ? "bg-[#3b82f6] text-white" : "text-muted-foreground hover:text-foreground")}>
              {v}{v === "annual" && <span className="rounded-md bg-[#22c55e]/15 px-1.5 py-0.5 text-[10.5px] font-bold normal-case text-[#22c55e]">{PRICING.save[who]}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className={cn("mx-auto mt-12 grid gap-6", plans.length === 3 ? "max-w-[960px] grid-cols-3 max-[899px]:grid-cols-1" : "max-w-[632px] grid-cols-2 max-[699px]:grid-cols-1")}>
        {plans.map((p) => {
          const trial = p.points[0] === "3 months free trial";
          const points = trial ? p.points.slice(1) : p.points;
          return (
            <div key={p.name} className={cn("relative flex flex-col rounded-2xl border bg-[#0d1322]/60 p-8", glowHover, p.popular ? "border-[#3b82f6]/40 shadow-[0_0_40px_-10px_rgba(59,130,246,0.3)]" : "border-[#162035]/50")}>
              {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3b82f6] px-4 py-0.5 text-[11.2px] font-bold text-white">Most Popular</span>}
              <div className="text-[16px] font-extrabold tracking-[0.04em]">{p.name}</div>
              {p.tag && <div className={cn(pill, "mt-2 self-start text-muted-foreground")}>{p.tag}</div>}
              {p.range && <div className="mt-1 text-[14px] text-muted-foreground">{p.range}</div>}
              {p.old && <div className="mt-3 flex items-center gap-2"><span className="text-[15px] font-semibold text-muted-foreground line-through">{p.old}</span>{p.save && <span className="rounded-2xl bg-[#ffd981] px-2 py-0.5 text-[12px] font-medium text-[#0b0f1a]">{p.save}</span>}</div>}
              <div className={cn("text-[35.2px] font-black leading-tight tracking-[-0.01em]", !p.old && "mt-1")}>{p.price}</div>
              <div className="text-[14px] text-muted-foreground">{p.unit}</div>
              {trial && <div className={cn(pill, "mt-4 self-start font-bold text-[#93c5fd]")}>3 months free trial</div>}
              <div className="my-6 h-px bg-white/[0.07]" />
              {p.biz && <div className="mb-3 text-[12px] font-bold tracking-[0.14em] text-muted-foreground">MEMBER BENEFITS</div>}
              <ul className="grid gap-3.5">{points.map((t) => <li key={t} className="flex items-start gap-3 text-[14px]"><CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#22c55e]" />{t}</li>)}</ul>
              {p.biz && <><div className="mb-3 mt-6 text-[12px] font-bold tracking-[0.14em] text-muted-foreground">BUSINESS BENEFITS</div><ul className="grid gap-3.5">{p.biz.map((t) => <li key={t} className="flex items-start gap-3 text-[14px]"><CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#22c55e]" />{t}</li>)}</ul></>}
              <div className="flex-1" />
              <Link to="/subscribe" className={cn("mt-10 flex h-[45px] items-center justify-center rounded-[8px] text-[16px] font-bold transition", p.popular ? "bg-[linear-gradient(#3b82f6,#2563eb)] text-white shadow-[0_4px_14px_rgba(59,130,246,0.35)] hover:brightness-110" : "border border-[#3b82f6]/70 bg-[#0f1a33] text-[#3b82f6] hover:bg-[#13213f]")}>{PRICING.cta}</Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  const f = CONTACT.fields;
  const field = "h-[52px] w-full rounded-[12px] border border-white/[0.06] bg-[#0a0f1c] px-4.5 text-[14.5px] font-medium text-foreground placeholder:text-muted-foreground/80 transition hover:border-white/[0.14] focus:border-[#3b82f6]/70 focus:bg-white/[0.05] focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/15";
  return (
    <section id="contact" className={cn(wrap, "scroll-mt-24 pt-20")}>
      <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-16 max-[999px]:grid-cols-1 max-[999px]:gap-10">
        {/* the heading and the ways to reach us, on the page itself */}
        <div>
          <Eyebrow>{CONTACT.eyebrow}</Eyebrow>
          <Title lines={CONTACT.title} br className="mt-3 !whitespace-normal" />
          <p className="mt-5 max-w-[420px] text-[17px] leading-[1.65] text-muted-foreground">{CONTACT.sub}</p>
          {/* no panel here — the form is the only framed thing in this section; one open row per way to reach us,
              the tinted icon on the left, the value, and an arrow that slides in on hover */}
          <ul className="mt-10 grid max-w-[460px] gap-3">
            {([[Globe, [[CONTACT.web, "https://www.poscura.ca"]], "#3b82f6"],
               [Phone, CONTACT.phones.map((p) => [p, "tel:" + p.replace(/[^+\d]/g, "")]), "#14b8a6"],
               [Mail, [[CONTACT.email, "mailto:" + CONTACT.email]], "#8b5cf6"]] as [typeof Globe, string[][], string][]).map(([Icon, links, tone]) => (
              <li key={links[0][0]} className="flex items-center gap-4 rounded-[14px] bg-white/[0.015] px-3.5 py-3 transition hover:bg-white/[0.04]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-white" style={{ background: `linear-gradient(145deg, ${tone}, color-mix(in oklab, ${tone} 55%, #0b0f1a))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.25), 0 8px 18px -10px ${tone}` }}><Icon className="h-4 w-4" strokeWidth={2} /></span>
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 max-[699px]:gap-x-1.5">
                  {links.map(([label, href], i) => (
                    <Fragment key={label}>{i > 0 && <span aria-hidden className="text-[17px] font-medium text-white/30 max-[699px]:text-[14px]">/</span>}
                    <a href={href} className="group relative inline-flex w-fit min-w-0 items-center text-[17px] font-semibold tracking-[-0.01em] text-white/90 transition hover:text-white max-[699px]:text-[14px]">
                      <span className="truncate">{label}</span>
                      <ArrowUpRight className="pointer-events-none absolute -right-5 top-1/2 h-3.5 w-3.5 -translate-x-1 -translate-y-1/2 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" style={{ color: tone }} />
                    </a></Fragment>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
        {/* the form, raised on its own glass card */}
        <div className="relative">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(60%_60%_at_70%_30%,rgba(59,130,246,0.18),transparent_70%)] blur-2xl" />
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="relative grid grid-cols-2 gap-4 overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#13203a_0%,#0e1628_45%,#0c1222_100%)] p-9 shadow-[0_50px_100px_-50px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(120,160,255,0.10)] max-[599px]:grid-cols-1 max-[599px]:p-5">
            <div aria-hidden className="absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,#3b82f6,#0fa968,transparent)] opacity-70" />
            <input required placeholder={f.first} className={field} />
            <input required placeholder={f.last} className={field} />
            <input required type="email" placeholder={f.email} className={cn(field, "col-span-2 max-[599px]:col-span-1")} />
            <input placeholder={f.business} className={field} />
            <input placeholder={f.phone} className={field} />
            <textarea placeholder={f.message} rows={4} className={cn(field, "col-span-2 h-[132px] resize-none py-3.5 max-[599px]:col-span-1")} />
            <div className="col-span-2 mt-2 flex justify-end max-[599px]:col-span-1">
              <button className={cn(gradBtn, "h-[45px] rounded-[12px] px-8 text-[16px] max-[599px]:w-full")} disabled={sent}>{sent ? <Check className="h-4 w-4" /> : <>{CONTACT.submit} <Send className="h-4 w-4" /></>}</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ---------- "Start Free Trial": who you are, and (for individuals) what to improve ---------- */
function TrialDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const navigate = useNavigate();
  const go = useGoSection();
  const [who, setWho] = useState<"individual" | "business">("individual");
  const [goals, setGoals] = useState<string[]>([]);
  useEffect(() => { if (open) { setWho("individual"); setGoals([]); } }, [open]);
  const ready = who === "business" || goals.length > 0;
  const choose = (k: "individual" | "business", I: typeof User, t: { title: string; sub: string }) => {
    const on = who === k;
    return (
      <button type="button" role="radio" aria-checked={on} onClick={() => setWho(k)}
        className={cn("group relative flex items-center gap-3.5 rounded-2xl border p-4 pr-11 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]/60",
          on ? "border-[#3b82f6]/70 bg-[linear-gradient(160deg,rgba(59,130,246,0.18),rgba(59,130,246,0.04))] shadow-[0_0_0_1px_rgba(59,130,246,0.25),0_18px_40px_-18px_rgba(59,130,246,0.6)]" : "border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]")}>
        <span className={cn("absolute right-4 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full border-2 transition", on ? "border-[#3b82f6]" : "border-white/25")}>
          <span className={cn("h-2.5 w-2.5 rounded-full bg-[#3b82f6] transition", on ? "scale-100" : "scale-0")} />
        </span>
        <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl transition", on ? "bg-[linear-gradient(135deg,#3b82f6,#2563eb)] text-white shadow-[0_10px_24px_-8px_rgba(59,130,246,0.8)]" : "bg-white/[0.06] text-muted-foreground")}><I className="h-5 w-5" /></span>
        <span className="min-w-0"><span className="block text-[16px] font-bold">{t.title}</span><span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t.sub}</span></span>
      </button>
    );
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="pc-site max-h-[calc(100dvh-32px)] w-[min(680px,calc(100vw-24px))] max-w-none gap-0 overflow-y-auto !rounded-[28px] border border-[#3b82f6]/30 bg-[#0b1020] p-0 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9),0_0_80px_-30px_rgba(59,130,246,0.5)]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(59,130,246,0.22),transparent)]" />
        <div className="relative px-7 pb-7 pt-7 max-[599px]:px-5">
          <img src={logo} alt="" className="mx-auto h-9 w-9 object-contain" />
          <DialogTitle className="mt-3 text-center text-[24px] font-bold leading-tight tracking-[-0.01em] max-[599px]:text-[23px]">{TRIAL.title}</DialogTitle>
          <DialogDescription className="mt-1 text-center text-[15px] text-muted-foreground">{TRIAL.who}</DialogDescription>
          <div role="radiogroup" className="mt-5 grid grid-cols-2 gap-3 max-[519px]:grid-cols-1">
            {choose("individual", User, TRIAL.individual)}
            {choose("business", Building, TRIAL.business)}
          </div>
          <div className={cn("grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out", who === "individual" ? "mt-5 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0")}>
            <div className="overflow-hidden">
              <div className="text-center text-[15px] font-semibold">{TRIAL.goalsTitle} <span className="text-[#f87171]">*</span></div>
              <div role="group" className="mt-3 grid grid-cols-2 gap-2 max-[519px]:grid-cols-1">
                {TRIAL.goals.map((g) => {
                  const on = goals.includes(g);
                  return (
                    <button key={g} type="button" role="checkbox" aria-checked={on} data-last={g === TRIAL.goals[TRIAL.goals.length - 1] || undefined} onClick={() => setGoals((v) => on ? v.filter((x) => x !== g) : [...v, g])}
                      className={cn("flex min-h-[46px] items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-[14px] leading-snug data-[last]:col-span-2 max-[519px]:data-[last]:col-span-1 transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]/60",
                        on ? "border-[#3b82f6]/60 bg-[#3b82f6]/[0.12] text-foreground" : "border-white/[0.07] bg-white/[0.02] text-foreground/90 hover:border-white/15 hover:bg-white/[0.04]")}>
                      <span className={cn("grid h-5 w-5 shrink-0 place-items-center !rounded-[6px] border-2 transition", on ? "border-[#3b82f6] bg-[#3b82f6] text-white" : "border-white/25")}>{on && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}</span>
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <button disabled={!ready} onClick={() => { onOpenChange(false); if (who === "business") go("contact"); else navigate({ to: "/login" }); }}
            className={cn(gradBtn, "mt-6 h-12 w-full text-[16px] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none")}>
            {who === "business" ? TRIAL.demo : TRIAL.start}<ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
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
    <li className={cn(card, "p-2", glowHover)}>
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
          <li key={s.title} className={cn(card, "px-5 pb-5 pt-3.5", glowHover)}>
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
