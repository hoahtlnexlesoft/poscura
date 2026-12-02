import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Check, ChevronRight, Info, Ticket, TicketX } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useGoBack } from "@/hooks/useGoBack";
import { Actions, Header, primaryBtn, outlineBtn } from "@/components/CheckoutBits";
import { getPlan, priceFor, type BillingCycle } from "@/lib/plans";
import { VOUCHERS, MORE_VOUCHERS, voucherFits, voucherRate, voucherUntil, type Voucher } from "@/lib/vouchers";

/**
 * Same flow as the live app, as pages:
 *   Subscribe to <plan>  →  Select voucher  →  Vouchers page (pick one or enter a code)  →  OK  →  back to Subscribe with it applied.
 * One route, `step=vouchers` for the second page, so the back button / swipe works like any page.
 */
export const Route = createFileRoute("/subscribe")({
  validateSearch: z.object({
    plan: z.enum(["individual", "family"]).catch("individual"),
    cycle: z.enum(["monthly", "annual"]).catch("monthly"),
    step: z.enum(["vouchers"]).optional(),
    /** code of the voucher applied to the order */
    voucher: z.string().optional(),
    /** preview only */
    novouchers: z.coerce.string().optional(),
    manyvouchers: z.coerce.string().optional(),
  }),
  component: SubscribeRoute,
});

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}đ`;
const ALL = [...VOUCHERS, ...MORE_VOUCHERS];
const byCode = (c?: string) => (c ? ALL.find((v) => v.code.toLowerCase() === c.toLowerCase()) ?? null : null);

function SubscribeRoute() {
  const s = Route.useSearch();
  return s.step === "vouchers" ? <VouchersPage /> : <SubscribePage />;
}

/* ---------------- page 1: Subscribe ---------------- */
function SubscribePage() {
  const s = Route.useSearch();
  const navigate = useNavigate();
  const goBack = useGoBack("/checkout");
  const plan = getPlan(s.plan)!;
  const price = priceFor(plan, s.cycle as BillingCycle);
  const voucher = byCode(s.voucher);
  const discount = voucher ? Math.round(price * voucherRate(voucher)) : 0;
  const charged = price - discount;
  const confirm = () => {
    toast.success(`Subscribed to ${plan.name}`, { description: "Redirecting to secure payment…" });
    navigate({ to: "/account", search: { tab: "plan" } });
  };

  return (
    <div className="flex min-h-[calc(100dvh-40px)] flex-col desk:min-h-[calc(100dvh-80px)]">
      <Header title="Subscribe" onBack={goBack} />
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col pt-2">
        <section className="rounded-[22px] border border-white/[0.07] bg-card p-5">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/12 text-primary ring-1 ring-inset ring-primary/30"><Info className="h-7 w-7" /></span>
            <h2 className="mt-3 text-[17px] font-semibold tracking-tight">Subscribe to {plan.name}</h2>
          </div>

          {/* voucher row → opens the Vouchers page */}
          <button onClick={() => navigate({ to: "/subscribe", search: { ...s, step: "vouchers" } })}
            className="group mt-5 flex w-full items-center gap-3 rounded-[14px] bg-white/[0.035] px-3.5 py-3 text-left ring-1 ring-inset ring-white/[0.08] transition hover:bg-white/[0.05] hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
            <Ticket className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
            <span className="text-[14px] font-medium">Select voucher</span>
            {voucher && <span className="ml-auto min-w-0 truncate font-mono text-[12.5px] font-semibold tracking-wide text-foreground/85">{voucher.code}</span>}
            <ChevronRight className={cn("h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground", !voucher && "ml-auto")} />
          </button>

          <h3 className="mt-5 text-[13px] font-semibold">Payment Details</h3>
          <div className="mt-2 overflow-hidden rounded-[14px] ring-1 ring-inset ring-white/[0.08]">
            <div className="flex items-center justify-between px-3.5 py-2.5 text-[13.5px]">
              <span className="text-muted-foreground">Subscription</span>
              <span className="font-medium tabular-nums">{vnd(price)}</span>
            </div>
            {voucher && (
              <div className="flex items-center justify-between border-t border-white/[0.06] px-3.5 py-2.5 text-[13.5px] animate-in fade-in duration-300">
                <span className="text-muted-foreground">Voucher discount</span>
                <span className="font-medium tabular-nums text-success">−{vnd(discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-white/[0.06] bg-white/[0.035] px-3.5 py-3">
              <span className="text-[14px] font-semibold">Charged amount</span>
              <span key={charged} className="text-[17px] font-bold tabular-nums animate-in fade-in slide-in-from-bottom-1 duration-300">{vnd(charged)}</span>
            </div>
          </div>
        </section>

        <div className="mt-auto pt-4 land:mt-4">
          <Actions>
            <button onClick={goBack} className={outlineBtn}>Cancel</button>
            <button className={primaryBtn} onClick={confirm}>Confirm</button>
          </Actions>
        </div>
      </div>
    </div>
  );
}

/* ---------------- page 2: Vouchers ---------------- */
function VouchersPage() {
  const s = Route.useSearch();
  const navigate = useNavigate();
  const goBack = useGoBack("/checkout");
  const plan = getPlan(s.plan)!;
  const price = priceFor(plan, s.cycle as BillingCycle);
  const list = s.novouchers ? [] : (s.manyvouchers ? ALL : VOUCHERS).filter((v) => v.status === "Active" && voucherFits(v, plan.id));
  const [pick, setPick] = useState<Voucher | null>(byCode(s.voucher));
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const off = (v: Voucher) => Math.round(price * voucherRate(v));

  const apply = () => {
    const v = byCode(code.trim());
    if (!v || v.status !== "Active" || !voucherFits(v, plan.id)) return setMsg({ ok: false, text: "Sorry, the code you've entered is fully redeemed or invalid" });
    setPick(v);
    setMsg({ ok: true, text: `${v.off.replace(/\s*OFF/i, "")} Off | Expires on ${voucherUntil(v)}` });
  };
  // OK: back to Subscribe with the choice (replace, so Back from Subscribe doesn't reopen the list)
  const done = () => navigate({ to: "/subscribe", search: { ...s, step: undefined, voucher: pick?.code }, replace: true });

  return (
    <div className="flex min-h-[calc(100dvh-40px)] flex-col desk:min-h-[calc(100dvh-80px)]">
      <Header title="Vouchers" onBack={goBack} />
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col pt-2">
        <section className="rounded-[22px] border border-white/[0.07] bg-card p-4">
          <h3 className="text-[14px] font-semibold">Available Vouchers</h3>
          {list.length ? (
            <ul role="radiogroup" aria-label="Available vouchers" className="mt-3 space-y-2.5">
              {list.map((v) => {
                const on = pick?.code === v.code;
                return (
                  <li key={v.code}>
                    <button role="radio" aria-checked={on} onClick={() => { setPick(on ? null : v); setMsg(null); }}
                      className={cn("relative w-full rounded-[14px] px-3.5 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                        on ? "bg-primary/[0.08] ring-[1.5px] ring-inset ring-primary" : "bg-white/[0.025] ring-1 ring-inset ring-white/[0.08] hover:ring-white/20")}>
                      <span className="flex items-start gap-2">
                        <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{v.name}</span>
                        {on && <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary animate-in zoom-in-50 duration-200"><Check className="h-3 w-3 text-white" strokeWidth={3.5} /></span>}
                      </span>
                      <span className="mt-1.5 flex items-center gap-2">
                        <span className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11.5px] font-semibold tracking-wide text-foreground/80">{v.code}</span>
                        <span className="ml-auto text-[14px] font-semibold tabular-nums text-success">−{vnd(off(v))}</span>
                      </span>
                      <span className="mt-1 block text-[12px] text-muted-foreground">{v.off.replace(/\s*OFF/i, "")} off · until {voucherUntil(v)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-3 flex flex-col items-center rounded-[14px] border border-dashed border-white/[0.1] py-6 text-center">
              <TicketX className="h-6 w-6 text-muted-foreground/70" />
              <p className="mt-2 text-[13px] text-muted-foreground">No vouchers available</p>
            </div>
          )}

          <div className="my-5 flex items-center gap-3 text-[12px] font-semibold text-muted-foreground">
            <span className="h-px flex-1 bg-white/[0.08]" />Or Enter Manually<span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <label htmlFor="vcode" className="text-[13px] font-semibold">Voucher code</label>
          <div className="mt-2 flex gap-2">
            <input id="vcode" value={code} onChange={(e) => { setCode(e.target.value); setMsg(null); }}
              onKeyDown={(e) => e.key === "Enter" && code.trim() && apply()} placeholder="EG: WELCOME50" autoCapitalize="characters" enterKeyHint="done"
              className={cn("h-11 min-w-0 flex-1 rounded-xl border bg-white/[0.03] px-3.5 font-mono text-[14px] uppercase tracking-wide placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2",
                msg && !msg.ok ? "border-destructive/60 focus:ring-destructive/25" : "border-white/10 focus:border-primary/60 focus:ring-primary/25")} />
            <button onClick={apply} disabled={!code.trim()}
              className="h-11 shrink-0 rounded-xl border border-primary/60 px-5 text-[14px] font-semibold text-primary transition enabled:hover:bg-primary/10 disabled:border-white/[0.08] disabled:text-muted-foreground">Apply</button>
          </div>
          <p className={cn("mt-2 text-[12px]", msg ? (msg.ok ? "text-success" : "text-destructive") : "text-muted-foreground")}>
            {msg ? msg.text : "Voucher codes are case-insensitive. Contact support if your code isn't working"}
          </p>
        </section>

        <div className="mt-auto pt-4 land:mt-4">
          <Actions>
            <button className={primaryBtn} onClick={done}>OK</button>
          </Actions>
        </div>
      </div>
    </div>
  );
}
