import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, CircleAlert, ArrowRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import logo from "@/assets/poscura-logo.png";
import { signIn } from "@/lib/auth-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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
    <div className="relative min-h-[calc(100dvh-2rem)] land:-m-4 land:grid land:h-[100dvh] land:min-h-0 land:grid-cols-[50vw_minmax(0,1fr)]">
      {/* ambient light (phones) */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden land:hidden">
        <div className="lg-breathe absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-primary/20 blur-[110px]" />
        <div className="lg-breathe absolute -bottom-48 -right-32 h-[460px] w-[460px] rounded-full bg-secondary/[0.14] blur-[120px]" style={{ animationDelay: "-3s" }} />
        <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      </div>

      {/* wide screens: a full-height brand pane, edge to edge, ending at the hinge / middle */}
      <aside className="relative hidden flex-col overflow-hidden border-r border-white/[0.06] bg-gradient-to-br from-[#0c1a33] via-[#08111f] to-[#06191b] land:flex">
        <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.035)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_50%_45%,black_25%,transparent_75%)]" />
        <div aria-hidden className="lg-breathe pointer-events-none absolute left-1/2 top-[45%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.18] blur-[110px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-24 h-[340px] w-[340px] rounded-full bg-secondary/[0.10] blur-[100px]" />
        <div className="relative flex items-center gap-2.5 px-10 pt-9">
          <img src={logo} alt="" className="h-8 w-8" />
          <span className="text-[15px] font-semibold tracking-[0.22em]">POSCURA</span>
        </div>
        <div className="relative flex min-h-0 flex-1 items-center justify-center px-10 py-6"><div className="h-[min(62dvh,460px)]"><PoseScan /></div></div>
        <p className="relative max-w-[440px] px-10 pb-9 text-[12px] leading-relaxed text-muted-foreground">
          For wellness and habit awareness only. Based on <span className="text-foreground/80">MediaPipe Pose</span> and <span className="text-foreground/80">Digital Photogrammetry</span> research.
        </p>
      </aside>

      <div className="relative mx-auto grid min-h-[calc(100dvh-2rem)] w-full max-w-[420px] content-center gap-7 py-4 land:min-h-0 land:max-w-[440px] land:gap-8 land:px-10 land:py-10">
        {/* phones: pose scan + title above the form */}
        <div className="ps-rise relative flex flex-col land:hidden">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.16] blur-[70px]" />
          <div className="relative flex h-[clamp(150px,27dvh,240px)] items-center justify-center pt-1"><PoseScan /></div>
          <div className="relative pt-3 text-center">
            <h1 className="text-[24px] font-bold leading-tight tracking-tight">{signin ? "Welcome To Poscura" : "Create account"}</h1>
            <p className="mt-0.5 text-[13px] text-muted-foreground">{signin ? "Continue your posture journey" : "Start your posture journey"}</p>
          </div>
        </div>
        {/* wide screens: the title heads the form */}
        <div className="ps-rise hidden land:block">
          <h1 className="text-[30px] font-bold leading-tight tracking-tight">{signin ? "Welcome To Poscura" : "Create account"}</h1>
          <p className="mt-1.5 text-[15px] text-muted-foreground">{signin ? "Continue your posture journey" : "Start your posture journey"}</p>
        </div>

        {/* form */}
        <div className="ps-rise w-full" style={{ animationDelay: "120ms" }}>
          <div>

            <div className="flex items-center justify-center gap-4 land:grid land:grid-cols-3 land:gap-3">
              <SocialButton label="Google" onClick={() => handleSocial("google")}><GoogleMark /></SocialButton>
              <SocialButton label="Facebook" onClick={() => handleSocial("facebook")}><FacebookMark /></SocialButton>
              <SocialButton label="Apple" onClick={() => handleSocial("apple")}><AppleMark /></SocialButton>
            </div>

            <div className="my-5 flex items-center gap-3 text-[12px] text-muted-foreground">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
              <span>or email</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)] gap-3" noValidate>
              <div className="overflow-hidden rounded-[20px] bg-white/[0.045] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] ring-1 ring-inset ring-transparent transition focus-within:ring-primary/45 focus-within:shadow-[0_0_0_4px_rgb(31_139_255/0.10)] [&>*+*]:border-t [&>*+*]:border-white/[0.06]">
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
                className="group relative mt-1 flex h-[52px] w-full items-center justify-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-primary to-secondary text-[15px] font-semibold text-white shadow-[0_14px_30px_-14px] shadow-primary transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                <span aria-hidden className="lg-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                {signin ? "Sign In" : "Create"}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-[13px] text-muted-foreground">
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

/* the label sits in the field like a placeholder and floats up once the field is focused or filled */
const inputCls = "peer h-full min-w-0 flex-1 bg-transparent pt-3.5 text-[14.5px] text-foreground placeholder:text-transparent focus:outline-none";

function Field({ icon: Icon, label, id, children }: { icon: typeof Mail; label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="group relative flex h-[58px] items-center gap-3 px-4 transition-colors hover:bg-white/[0.02] focus-within:bg-primary/[0.06]">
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
      className="flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05] land:h-12 land:w-full land:rounded-xl land:bg-white/[0.04] land:ring-1 land:ring-inset land:ring-white/[0.08] land:hover:ring-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:-translate-y-0.5 hover:bg-white/[0.09] active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 [&_svg]:h-[22px] [&_svg]:w-[22px]">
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


/* stylised camera view of a person at a desk: pose keypoints and bones, the spine line with its angle,
   framing corners and a scan line sweeping down — what Poscura does, without words */
const KP: Record<string, [number, number]> = {
  nose: [160, 136], ls: [112, 168], rs: [208, 168], le: [92, 240], re: [228, 240], lw: [122, 300], rw: [198, 300], lh: [130, 300], rh: [190, 300], neck: [160, 160], mid: [160, 300],
};
const BONES: [string, string][] = [["ls", "rs"], ["ls", "le"], ["le", "lw"], ["rs", "re"], ["re", "rw"], ["ls", "lh"], ["rs", "rh"], ["lh", "rh"], ["nose", "neck"]];
function PoseScan() {
  return (
    <div className="relative aspect-[320/360] h-full max-h-[400px] w-auto max-w-full">
      <svg viewBox="0 0 320 360" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="lg-body" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#1f8bff" stopOpacity=".28" /><stop offset="1" stopColor="#18c29c" stopOpacity=".05" /></linearGradient>
          <linearGradient id="lg-scan" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#1f8bff" stopOpacity="0" /><stop offset=".85" stopColor="#1f8bff" stopOpacity=".28" /><stop offset="1" stopColor="#7cc4ff" stopOpacity=".9" /></linearGradient>
          <clipPath id="lg-clip"><rect x="20" y="20" width="280" height="320" rx="18" /></clipPath>
        </defs>
        {/* framing corners */}
        {[[20, 20, 1, 1], [300, 20, -1, 1], [20, 340, 1, -1], [300, 340, -1, -1]].map(([x, y, dx, dy], i) => (
          <path key={i} d={`M${x} ${y + dy * 26} V${y} H${x + dx * 26}`} fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="2" strokeLinecap="round" />
        ))}
        {/* silhouette */}
        <path d="M160 52c-26 0-44 20-44 44 0 20 11 34 26 41v13c-30 6-58 14-64 46l-12 76c-2 14 6 24 20 26l54 2h40l54-2c14-2 22-12 20-26l-12-76c-6-32-34-40-64-46v-13c15-7 26-21 26-41 0-24-18-44-44-44z" fill="url(#lg-body)" stroke="rgb(255 255 255 / 0.10)" />
        {/* desk */}
        <rect x="44" y="306" width="232" height="8" rx="4" fill="rgb(255 255 255 / 0.10)" />
        {/* bones */}
        {BONES.map(([a, b]) => <line key={a + b} x1={KP[a][0]} y1={KP[a][1]} x2={KP[b][0]} y2={KP[b][1]} stroke="rgb(255 255 255 / 0.55)" strokeWidth="1.6" strokeLinecap="round" />)}
        {/* spine + vertical reference and the angle between them */}
        <line x1="160" y1="160" x2="160" y2="300" stroke="rgb(255 255 255 / 0.25)" strokeDasharray="3 5" />
        <line x1="160" y1="300" x2="170" y2="164" stroke="#18c29c" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M160 250 A50 50 0 0 1 166.5 250.4" fill="none" stroke="#18c29c" strokeWidth="2" />
        {/* keypoints */}
        {Object.entries(KP).filter(([k]) => k !== "mid" && k !== "neck" && k !== "nose").map(([k, [x, y]], i) => (
          <g key={k}>
            <circle cx={x} cy={y} r="4" fill="#1f8bff" className="ps-pulse" style={{ animationDelay: `${i * 260}ms` }} />
            <circle cx={x} cy={y} r="4.5" fill="#0b1220" stroke="#7cc4ff" strokeWidth="1.8" />
            <circle cx={x} cy={y} r="1.6" fill="#7cc4ff" />
          </g>
        ))}
        <g>
          <circle cx="160" cy="160" r="5" fill="#0b1220" stroke="#18c29c" strokeWidth="2" />
          <circle cx="160" cy="300" r="5" fill="#0b1220" stroke="#18c29c" strokeWidth="2" />
        </g>
        {/* the logo is the head: soft halo, ring, then the mark */}
        <circle cx="160" cy="96" r="50" fill="#1f8bff" fillOpacity=".3" className="lg-breathe" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
        <image href={logo} x="118" y="54" width="84" height="84" />
        <circle cx="160" cy="96" r="41.2" fill="none" stroke="rgb(124 196 255 / 0.45)" strokeWidth="1.5" />
        {/* scan line */}
        <g clipPath="url(#lg-clip)"><rect className="lg-scan" x="20" y="-60" width="280" height="60" fill="url(#lg-scan)" /></g>
      </svg>
    </div>
  );
}
