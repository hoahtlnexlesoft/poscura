import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useId, useState } from "react";
import { Mail, Lock, Eye, EyeOff, CircleAlert, ArrowRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import logo from "@/assets/poscura-logo.png";
import { signIn } from "@/lib/auth-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SiteHero } from "@/components/SiteHero";

export const Route = createFileRoute("/login")({ component: LoginPage });

/* Sign in / sign up.
 * Phones: brand on top, form card below. Open foldables & desktop: brand fills the left pane
 * (ends at the hinge), the form sits in the right pane. Copy is unchanged from the approved screen. */
function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const signin = mode === "signin";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) return setError("Enter email and password.");
    if (mode === "signup") {
      if (password !== confirm) return setError("Passwords do not match.");
      if (!agree) return setError("Please agree to Terms & Privacy.");
    }
    signIn(email);
    navigate({ to: "/onboarding" });
  }

  function handleSocial(p: string) { signIn(`user@${p}.com`); navigate({ to: "/onboarding" }); }
  const switchMode = () => { setError(""); setMode(signin ? "signup" : "signin"); };

  return (
    <div className="relative min-h-[calc(100dvh-2rem)] short:min-h-[calc(100dvh-3rem)] land:-m-4 land:grid land:h-[100dvh] land:min-h-0 land:grid-cols-[50vw_minmax(0,1fr)]">
      {/* ambient light (every device; on wide screens it shows behind the form pane): deep navy with two sweeping light arcs, top right and bottom */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden land:hidden">
        <div className="lg-breathe absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-primary/[0.09] blur-[110px]" />
        <div className="lg-breathe absolute -bottom-40 -left-24 h-[380px] w-[380px] rounded-full bg-primary/[0.06] blur-[120px]" style={{ animationDelay: "-3s" }} />
        <LightArcs />
      </div>

      {/* wide screens: the same light and curves, framed to the form pane */}
      <div aria-hidden className="pointer-events-none fixed inset-y-0 left-[50vw] right-0 hidden overflow-hidden land:block">
        <div className="lg-breathe absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-primary/[0.09] blur-[110px]" />
        <div className="lg-breathe absolute -bottom-40 -left-24 h-[380px] w-[380px] rounded-full bg-primary/[0.06] blur-[120px]" style={{ animationDelay: "-3s" }} />
        <WideArcs />
      </div>

      {/* wide screens: a full-height brand pane, edge to edge, ending at the hinge / middle */}
      <aside className="relative hidden flex-col overflow-hidden border-r border-white/[0.06] bg-gradient-to-br from-[#0b1426] via-[#080e1b] to-[#060912] land:flex">
        <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.035)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_50%_45%,black_25%,transparent_75%)]" />
        <div aria-hidden className="lg-breathe pointer-events-none absolute left-1/2 top-[45%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.08] blur-[110px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-24 h-[340px] w-[340px] rounded-full bg-secondary/[0.05] blur-[100px]" />
        <div className="relative flex min-h-0 flex-1 items-center pb-2 pt-6"><SiteHero className="w-full self-stretch" /></div>
        <p className="relative mx-auto max-w-[440px] px-10 pb-7 text-center text-[12px] leading-relaxed text-muted-foreground">
          For wellness and habit awareness only. Based on <span className="text-foreground/80">MediaPipe Pose</span> and <span className="text-foreground/80">Digital Photogrammetry</span> research.
        </p>
      </aside>

      <div className="relative mx-auto grid min-h-[calc(100dvh-2rem)] short:min-h-[calc(100dvh-3rem)] w-full max-w-[420px] content-center gap-7 py-4 short:gap-4 short:py-2 land:min-h-0 land:max-w-[440px] land:gap-5 land:px-10 land:py-6">
        {/* logo + title above the form (same on every device) */}
        <div className="ps-rise relative flex flex-col">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.16] blur-[70px]" />
          {/* brand mark: the logo leads the screen, soft glow behind it */}
          <div className="relative flex flex-col items-center pt-[clamp(8px,4dvh,40px)] short:pt-1 land:pt-0">
            {/* app-icon tile: a glowing blue rim that flares out around it */}
            <span className="relative rounded-[30px] short:rounded-[22px] land:rounded-[24px] bg-gradient-to-b from-[#9ad4ff] via-[#2f7dff] to-[#1a4fd6] p-[1.5px] shadow-[0_0_0_1px_rgb(90_160_255/0.25),0_0_22px_2px_rgb(56_140_255/0.55),0_0_60px_6px_rgb(31_110_255/0.35),0_24px_50px_-16px_rgb(0_0_0/0.8)]">
              <span className="relative grid h-[92px] w-[92px] place-items-center overflow-hidden rounded-[28.5px] short:h-[66px] short:w-[66px] short:rounded-[20.5px] land:h-[72px] land:w-[72px] land:rounded-[22.5px] bg-gradient-to-b from-[#16408a] via-[#0e2a63] to-[#0a1636]">
                {/* glossy top light and a soft streak that sweeps across */}
                <span aria-hidden className="pointer-events-none absolute inset-0">
                  <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.20] to-transparent" />
                  <span className="absolute inset-x-3 bottom-0 h-1/3 rounded-full bg-primary/30 blur-xl" />
                  <span className="lg-sheen absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                </span>
                <img src={logo} alt="" className="relative h-[60px] w-[60px] short:h-[42px] short:w-[42px] land:h-[46px] land:w-[46px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]" />
              </span>
            </span>
            <span className="mt-4 pl-[0.4em] text-[13px] short:mt-2.5 short:text-[11.5px] land:mt-3 land:text-[12px] font-semibold tracking-[0.4em] text-foreground/85">POSCURA</span>
          </div>
          <div className="relative pt-6 text-center short:pt-3 land:pt-4">
            <h1 className="text-[28px] font-bold leading-tight tracking-tight short:text-[24px] land:text-[26px]">{signin ? <>Welcome To <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, var(--primary), var(--secondary))" }}>Poscura</span></> : "Create account"}</h1>
            <p className="mt-1 text-[14px] text-muted-foreground">{signin ? "Continue your posture journey" : "Start your posture journey"}</p>
          </div>
        </div>
        {/* form */}
        <div className="ps-rise w-full" style={{ animationDelay: "120ms" }}>
          <div>

            <div className="flex items-center justify-center gap-4">
              <SocialButton label="Google" onClick={() => handleSocial("google")}><GoogleMark /></SocialButton>
              <SocialButton label="Facebook" onClick={() => handleSocial("facebook")}><FacebookMark /></SocialButton>
              <SocialButton label="Apple" onClick={() => handleSocial("apple")}><AppleMark /></SocialButton>
            </div>

            <div className="my-5 flex items-center gap-3 text-[12px] text-muted-foreground short:my-3 land:my-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
              <span>or email</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)] gap-3" noValidate>
              <div className="overflow-hidden rounded-[22px] bg-gradient-to-b from-white/[0.06] to-white/[0.025] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_-24px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/[0.09] backdrop-blur-md transition focus-within:ring-primary/45 focus-within:shadow-[0_0_0_4px_rgb(31_139_255/0.10)] [&>*+*]:border-t [&>*+*]:border-white/[0.06]">
              <Field icon={Mail} label="Email" id="lg-email">
                <input id="lg-email" type="email" placeholder=" " autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </Field>
              <Field icon={Lock} label="Password" id="lg-pwd">
                <input id="lg-pwd" type={showPwd ? "text" : "password"} placeholder=" " autoComplete={signin ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
                <button type="button" onClick={() => setShowPwd((s) => !s)} aria-label="Toggle"
                  className="-mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>
              {!signin && (
                <Field icon={Lock} label="Confirm password" id="lg-pwd2">
                  <input id="lg-pwd2" type={showPwd ? "text" : "password"} placeholder=" " autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
                </Field>
              )}
              </div>

              {signin && (
                <div className="-mt-0.5 flex justify-end">
                  <button type="button"
                    onClick={() => (email ? toast.success(`Reset link sent to ${email}`) : toast("Enter your email above, then tap Forgot password"))}
                    className="rounded-md px-1 text-[12.5px] font-medium text-primary transition hover:text-primary/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                    Forgot password?
                  </button>
                </div>
              )}

              {!signin && (
                <>
                  <label className="flex cursor-pointer items-start gap-2.5 px-0.5 text-[12px] text-muted-foreground">
                    <Checkbox checked={agree} onCheckedChange={(v) => setAgree(!!v)} className="mt-0.5" />
                    <span>I agree to the Terms &amp; Privacy.</span>
                  </label>
                </>
              )}

              {error && (
                <p role="alert" className="flex items-center gap-1.5 rounded-xl bg-destructive/10 px-3 py-2 text-[12.5px] text-destructive">
                  <CircleAlert className="h-3.5 w-3.5 shrink-0" />{error}
                </p>
              )}

              <button type="submit"
                className="group relative mt-2 flex h-[54px] w-full short:mt-1 short:h-12 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#4fb8ff] via-primary to-[#1a5cff] text-[16px] font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_16px_36px_-12px_rgb(31_139_255/0.85)] transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                <span aria-hidden className="lg-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                {signin ? "Sign In" : "Create"}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-[13px] text-muted-foreground short:mt-3">
            {signin ? "Don't have an account? " : "Have an account? "}
            <button onClick={switchMode} className="rounded-md font-semibold text-primary transition hover:text-primary/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
              {signin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

/* big glowing curves: a sphere edge sweeping in from the top right behind the logo, and a wave rising across the bottom (decorative) */
function LightArcs() {
  // ids are per instance: the phone copy is display:none on wide screens, and a gradient defined there would not paint
  const k = useId().replace(/:/g, "");
  return (
    <>
    <svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`lg-fill-top-${k}`} x1="1" y1="0" x2="0.2" y2="0.6"><stop offset="0" stopColor="#2b6fe8" stopOpacity="0.22" /><stop offset="0.55" stopColor="#163f9c" stopOpacity="0.1" /><stop offset="1" stopColor="#0b1d4d" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-fill-mid-${k}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e56c8" stopOpacity="0.12" /><stop offset="1" stopColor="#0b1d4d" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-fill-bot-${k}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2563eb" stopOpacity="0.18" /><stop offset="1" stopColor="#0a1a44" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-rim-top-${k}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3ff" /><stop offset="0.45" stopColor="#5aa8ff" /><stop offset="1" stopColor="#3d8bff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-rim-bot-${k}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3d8bff" stopOpacity="0" /><stop offset="0.55" stopColor="#5aa8ff" stopOpacity="0.8" /><stop offset="1" stopColor="#cfeaff" /></linearGradient>
        <filter id={`lg-glow-${k}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {/* top: outer sphere edge */}
      <path d="M 400 50 C 330 120, 230 175, 120 205 C 70 218, 30 232, 0 250 L 0 0 L 400 0 Z" fill={`url(#lg-fill-top-${k})`} />
      <path d="M 400 50 C 330 120, 230 175, 120 205 C 70 218, 30 232, 0 250" fill="none" stroke={`url(#lg-rim-top-${k})`} strokeWidth="7" filter={`url(#lg-glow-${k})`} opacity="0.9" />
      <path d="M 400 50 C 330 120, 230 175, 120 205 C 70 218, 30 232, 0 250" fill="none" stroke={`url(#lg-rim-top-${k})`} strokeWidth="1.6" />
      {/* top: inner band */}
      <path d="M 400 150 C 320 175, 250 230, 190 300 C 140 360, 70 400, 0 420 L 0 250 C 30 232, 70 218, 120 205 C 230 175, 330 120, 400 50 Z" fill={`url(#lg-fill-mid-${k})`} />
      <path d="M 400 150 C 320 175, 250 230, 190 300 C 140 360, 70 400, 0 420" fill="none" stroke={`url(#lg-rim-top-${k})`} strokeWidth="1" opacity="0.25" />
    </svg>
    {/* the bottom wave has its own layer pinned to the bottom edge, so wide or short screens never crop it away */}
    <svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      {/* bottom wave (lower on the short form pane of wide screens) */}
      <g>
      <path d="M 0 850 C 110 862, 220 812, 300 782 C 340 767, 375 760, 400 757 L 400 920 L 0 920 Z" fill={`url(#lg-fill-bot-${k})`} />
      <path d="M 0 850 C 110 862, 220 812, 300 782 C 340 767, 375 760, 400 757" fill="none" stroke={`url(#lg-rim-bot-${k})`} strokeWidth="7" filter={`url(#lg-glow-${k})`} opacity="0.85" />
      <path d="M 0 850 C 110 862, 220 812, 300 782 C 340 767, 375 760, 400 757" fill="none" stroke={`url(#lg-rim-bot-${k})`} strokeWidth="1.6" />
      <path d="M 90 900 C 180 872, 280 838, 400 815" fill="none" stroke={`url(#lg-rim-bot-${k})`} strokeWidth="1" opacity="0.4" />
      </g>
    </svg>
    </>
  );
}

/* wide screens: the same curves, kept to the corners of the form pane so they never cross the form */
function WideArcs() {
  const k = useId().replace(/:/g, "");
  const top = "M 600 250 C 540 170, 450 80, 330 0", inner = "M 600 360 C 520 260, 450 130, 400 0", bot = "M 220 800 C 350 785, 480 762, 600 735";
  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`wa-fill-${k}`} x1="1" y1="0" x2="0.3" y2="0.5"><stop offset="0" stopColor="#2b6fe8" stopOpacity="0.22" /><stop offset="1" stopColor="#0b1d4d" stopOpacity="0" /></linearGradient>
        <linearGradient id={`wa-rim-${k}`} x1="1" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#bfe3ff" /><stop offset="0.5" stopColor="#5aa8ff" /><stop offset="1" stopColor="#3d8bff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`wa-rimb-${k}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3d8bff" stopOpacity="0" /><stop offset="0.6" stopColor="#5aa8ff" stopOpacity="0.8" /><stop offset="1" stopColor="#cfeaff" /></linearGradient>
        <linearGradient id={`wa-fillb-${k}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2563eb" stopOpacity="0.18" /><stop offset="1" stopColor="#0a1a44" stopOpacity="0" /></linearGradient>
        <filter id={`wa-glow-${k}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <path d={`${top} L 600 0 Z`} fill={`url(#wa-fill-${k})`} />
      <path d={top} fill="none" stroke={`url(#wa-rim-${k})`} strokeWidth="7" filter={`url(#wa-glow-${k})`} opacity="0.85" />
      <path d={top} fill="none" stroke={`url(#wa-rim-${k})`} strokeWidth="1.6" />
      <path d={inner} fill="none" stroke={`url(#wa-rim-${k})`} strokeWidth="1" opacity="0.35" />
      <path d={`${bot} L 600 800 Z`} fill={`url(#wa-fillb-${k})`} />
      <path d={bot} fill="none" stroke={`url(#wa-rimb-${k})`} strokeWidth="7" filter={`url(#wa-glow-${k})`} opacity="0.8" />
      <path d={bot} fill="none" stroke={`url(#wa-rimb-${k})`} strokeWidth="1.6" />
    </svg>
  );
}

/* the label sits in the field like a placeholder and floats up once the field is focused or filled */
const inputCls = "peer h-full min-w-0 flex-1 bg-transparent pt-3.5 text-[14.5px] text-foreground placeholder:text-transparent focus:outline-none";

function Field({ icon: Icon, label, id, children }: { icon: typeof Mail; label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="group relative flex h-[58px] items-center gap-3 px-4 short:h-[50px] transition-colors hover:bg-white/[0.02] focus-within:bg-primary/[0.06]">
      {/* accent bar on the row being edited */}
      <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] scale-y-0 rounded-r-full bg-primary transition-transform duration-200 group-focus-within:scale-y-100" />
      <Icon className="h-[18px] w-[18px] shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary" />
      <div className="relative flex h-full min-w-0 flex-1 items-center">
        {children}
        <label htmlFor={id} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[14.5px] text-muted-foreground/80 transition-all duration-200 peer-focus:top-[15px] peer-focus:text-[11px] peer-focus:font-medium peer-focus:text-primary peer-[:not(:placeholder-shown)]:top-[15px] peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-medium">{label}</label>
      </div>
    </div>
  );
}

function SocialButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label}
      className="flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.04] short:h-12 short:w-12 land:h-12 land:w-12 ring-1 ring-inset ring-white/[0.09] hover:ring-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:-translate-y-0.5 hover:bg-white/[0.09] active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 [&_svg]:h-[22px] [&_svg]:w-[22px]">
      <span className="flex items-center justify-center" aria-hidden>{children}</span>
    </button>
  );
}

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
  </svg>
);
const FacebookMark = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]">
    <circle cx="12" cy="12" r="12" fill="#1877F2" />
    <path fill="#fff" d="M16.7 15.5l.5-3.5h-3.3V9.8c0-1 .5-1.9 2-1.9h1.5v-3s-1.4-.2-2.7-.2c-2.8 0-4.5 1.7-4.5 4.7V12H7.1v3.5h3.1V24h3.8v-8.5h2.7z" />
  </svg>
);
const AppleMark = () => (
  <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-white">
    <path d="M16.4 12.7c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9a5 5 0 0 0-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.4-.8 1.5 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5a11 11 0 0 0 1.4-2.9c0-.1-2.7-1.1-2.7-4.1zM13.9 5.1c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z" />
  </svg>
);


