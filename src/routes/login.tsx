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
    <div className="relative min-h-[calc(100dvh-2rem)]">
      {/* ambient light */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="lg-breathe absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full bg-primary/20 blur-[110px]" />
        <div className="lg-breathe absolute -bottom-48 -right-32 h-[460px] w-[460px] rounded-full bg-secondary/[0.14] blur-[120px]" style={{ animationDelay: "-3s" }} />
        <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      </div>

      <div className="relative mx-auto grid min-h-[calc(100dvh-2rem)] w-full max-w-[420px] content-center gap-7 py-4 hinge-split land:max-w-none land:items-center land:py-2 desk:max-w-[1080px] desk:px-4">
        {/* brand */}
        <div className="ps-rise flex flex-col items-center text-center">
          <div className="relative flex h-[132px] w-[132px] items-center justify-center land:h-[260px] land:w-[260px]">
            <div aria-hidden className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/25 to-secondary/10 blur-2xl" />
            <svg aria-hidden viewBox="0 0 200 200" className="lg-orbit absolute inset-0 h-full w-full">
              <circle cx="100" cy="100" r="96" fill="none" stroke="rgb(255 255 255 / 0.08)" strokeDasharray="2 6" />
              <circle cx="100" cy="4" r="3" className="fill-primary" />
            </svg>
            <svg aria-hidden viewBox="0 0 200 200" className="lg-orbit-rev absolute inset-[14%] h-[72%] w-[72%]">
              <circle cx="100" cy="100" r="97" fill="none" stroke="rgb(255 255 255 / 0.10)" />
              <circle cx="197" cy="100" r="3.5" className="fill-secondary" />
            </svg>
            <img src={logo} alt="Poscura" className="relative h-[72px] w-[72px] drop-shadow-[0_10px_30px_rgba(31,139,255,0.45)] land:h-[132px] land:w-[132px]" />
          </div>
          <h1 className="mt-4 text-[24px] font-bold tracking-tight land:mt-6 land:text-[32px]">{signin ? "Welcome To Poscura" : "Create account"}</h1>
          <p className="mt-1.5 text-[13.5px] text-muted-foreground land:text-[15px]">{signin ? "Continue your posture journey" : "Start your posture journey"}</p>
        </div>

        {/* form */}
        <div className="ps-rise w-full land:mx-auto land:max-w-[420px]" style={{ animationDelay: "120ms" }}>
          <div className="relative rounded-[28px] border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-6">
            <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

            <div className="grid grid-cols-3 gap-2">
              <SocialButton label="Google" onClick={() => handleSocial("google")}><GoogleMark /></SocialButton>
              <SocialButton label="Facebook" onClick={() => handleSocial("facebook")}><FacebookMark /></SocialButton>
              <SocialButton label="Apple" onClick={() => handleSocial("apple")}><AppleMark /></SocialButton>
            </div>

            <div className="my-5 flex items-center gap-3 text-[11.5px] text-muted-foreground">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
              <span>or email</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="grid gap-3" noValidate>
              <Field icon={Mail}>
                <input type="email" placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </Field>
              <Field icon={Lock}>
                <input type={showPwd ? "text" : "password"} placeholder="Password" autoComplete={signin ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
                <button type="button" onClick={() => setShowPwd((s) => !s)} aria-label="Toggle"
                  className="-mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>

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
                  <Field icon={Lock}>
                    <input type={showPwd ? "text" : "password"} placeholder="Confirm password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
                  </Field>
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
                className="group mt-1 flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-secondary text-[15px] font-semibold text-white shadow-[0_14px_30px_-14px] shadow-primary transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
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

const inputCls = "h-full min-w-0 flex-1 bg-transparent text-[14.5px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none";

function Field({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
  return (
    <div className="group flex h-12 items-center gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.03] px-3.5 transition hover:border-white/[0.16] focus-within:border-primary/60 focus-within:bg-primary/[0.04] focus-within:ring-4 focus-within:ring-primary/15">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary" />
      {children}
    </div>
  );
}

function SocialButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/[0.09] bg-white/[0.03] text-[12.5px] font-medium text-foreground/90 transition hover:-translate-y-px hover:border-white/20 hover:bg-white/[0.06] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center" aria-hidden>{children}</span>{label}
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
