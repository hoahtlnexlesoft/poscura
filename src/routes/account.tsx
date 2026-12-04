import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useGoBack } from "@/hooks/useGoBack";
import { useRef, useState } from "react";
import { User, Crown, Gift, Copy, Check, Plus, Trash2, Pencil, AlertTriangle, CreditCard, Ticket, ChevronRight, Facebook, Apple, Send, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { PlanPicker } from "@/components/PlanPicker";
import { PlanTab } from "@/components/PlanTab";
import { GoogleMark } from "@/components/GoogleMark";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { BackButton } from "@/components/BackButton";
import { useDesk } from "@/desktop/useDesk";
import { PageHead } from "@/desktop/ui";

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right">{value}</span>
    </div>
  );
}

const INITIAL_PERSONAL = {
  fullName: "Marc John",
  gender: "Male",
  age: "32 years",
  height: "175 cm",
  weight: "70 kg",
  occupation: "Software developer",
  yearsInRole: "3-5 years",
  weeklyHours: "40-50 hours",
  posturalStatus: "I feel my pain in neck, need to improve as soon as possible",
};

type ConnectionStatus = "connected" | "disconnected";
type Connection = { id: string; name: string; icon: React.ReactNode; status: ConnectionStatus };

function UnifiedAccountSection() {
  const [connections, setConnections] = useState<Connection[]>([
    { id: "facebook", name: "Facebook", icon: <span className="h-7 w-7 rounded-full bg-[#1877F2] text-white flex items-center justify-center"><Facebook className="h-4 w-4" /></span>, status: "connected" },
    { id: "google", name: "Google", icon: <span className="h-7 w-7 rounded-full bg-white flex items-center justify-center"><GoogleMark className="h-4 w-4" /></span>, status: "connected" },
    { id: "apple", name: "Apple ID", icon: <span className="h-7 w-7 rounded-full bg-black text-white flex items-center justify-center"><Apple className="h-4 w-4" /></span>, status: "disconnected" },
  ]);
  const [email, setEmail] = useState("marc.john@example.com");
  const [editOpen, setEditOpen] = useState(false);
  const [draftEmail, setDraftEmail] = useState(email);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  function toggle(id: string) {
    setConnections((cs) => cs.map((c) => (c.id === id ? { ...c, status: c.status === "connected" ? "disconnected" : "connected" } : c)));
  }

  return (
    <>
      <Section
        title="Account Information"
        action={
          <Button size="icon" variant="ghost" className="text-primary h-7 w-7 desk:h-9 desk:w-9 desk:rounded-full desk:border desk:border-white/10 desk:text-foreground/85 desk:hover:border-primary/40 desk:hover:bg-primary/10 desk:hover:text-primary" aria-label="Edit account information" onClick={() => { setDraftEmail(email); setEditOpen(true); }}>
            <Pencil className="h-4 w-4" />
          </Button>
        }
      >
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 desk:text-[11px] desk:tracking-[0.14em]">Sign-in</h3>
            <div className="divide-y divide-border">
              <InfoRow
                label="Sign up"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white"><GoogleMark className="h-3 w-3" /></span>
                    Google
                  </span>
                }
              />
              <InfoRow label="Email" value={email} />
            </div>
            <button
              type="button"
              onClick={() => { setCurrentPwd(""); setNewPwd(""); setConfirmPwd(""); setPwdOpen(true); }}
              className="mt-3 flex items-center gap-1 text-sm font-medium text-primary hover:underline desk:hover:no-underline desk:[&>svg]:transition-transform desk:hover:[&>svg]:translate-x-0.5"
            >
              Change password <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="border-t border-border pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 desk:text-[11px] desk:tracking-[0.14em]">Connected Accounts</h3>
            <ul className="space-y-3 desk:space-y-2">
              {connections.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 desk:rounded-2xl desk:bg-white/[0.02] desk:px-3 desk:py-2.5 desk:ring-1 desk:ring-inset desk:ring-white/[0.04]">
                  <div className="flex items-center gap-3">
                    {c.icon}
                    <span className="text-sm font-medium">{c.name}</span>
                  </div>
                  {c.status === "connected" ? (
                    <Button size="sm" variant="outline" className="border-primary text-primary hover:bg-primary/10 desk:h-9 desk:min-w-[112px] desk:rounded-full desk:border-white/10 desk:bg-transparent desk:text-foreground/75 desk:hover:border-destructive/40 desk:hover:bg-destructive/10 desk:hover:text-destructive" onClick={() => toggle(c.id)}>Disconnect</Button>
                  ) : (
                    <Button size="sm" className="desk:h-9 desk:min-w-[112px] desk:rounded-full desk:bg-primary/15 desk:text-primary desk:shadow-none desk:ring-1 desk:ring-inset desk:ring-primary/30 desk:hover:bg-primary/25" onClick={() => toggle(c.id)}>Connect</Button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Account Information</DialogTitle>
            <DialogDescription>Update your email address.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Email</label>
            <Input type="email" value={draftEmail} onChange={(e) => setDraftEmail(e.target.value)} className="mt-1" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => { setEmail(draftEmail); setEditOpen(false); }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={pwdOpen} onOpenChange={setPwdOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>Enter your current password and a new password.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground">Current Password</label>
              <Input type="password" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">New Password</label>
              <Input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Confirm New Password</label>
              <Input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} className="mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPwdOpen(false)}>Cancel</Button>
            <Button onClick={() => setPwdOpen(false)}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

type FamilyMember = { id: string; name: string; email: string; initials: string; status: "Activated" | "Pending"; color: string };
const INITIAL_FAMILY: FamilyMember[] = [
  { id: "f1", name: "Bruce Willis", email: "bruce.willis@example.com", initials: "BW", status: "Activated", color: "bg-blue-500" },
  { id: "f2", name: "Sarah M.", email: "sarah@gmail.com", initials: "SM", status: "Pending", color: "bg-emerald-500" },
];

function FamilyMembersSection() {
  const MAX = 4;
  const [members, setMembers] = useState<FamilyMember[]>(INITIAL_FAMILY);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function send() {
    const trimmed = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) { setError("Please enter a valid email."); return; }
    if (members.some((m) => m.email.toLowerCase() === trimmed.toLowerCase())) { setError("This email is already invited."); return; }
    if (members.length >= MAX) { setError(`You can invite up to ${MAX} members.`); return; }
    const name = trimmed.split("@")[0];
    const initials = name.slice(0, 2).toUpperCase();
    const palette = ["bg-blue-500", "bg-emerald-500", "bg-orange-500", "bg-purple-500", "bg-pink-500"];
    setMembers((m) => [...m, { id: `f${Date.now()}`, name, email: trimmed, initials, status: "Pending", color: palette[m.length % palette.length] }]);
    setEmail(""); setError(""); setOpen(false);
  }

  return (
    <section className="glass-card p-4 desk:rounded-[24px] desk:p-6">
      <div className="flex items-start justify-between gap-3 mb-3 desk:mb-4">
        <div>
          <h2 className="text-sm font-semibold desk:text-[15px]">Family Members</h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">{members.length}/{MAX} members</p>
        </div>
        <Button size="icon" variant="outline" className="rounded-full h-8 w-8 desk:h-9 desk:w-9 desk:border-white/10 desk:bg-transparent desk:hover:border-primary/40 desk:hover:bg-primary/10 desk:hover:text-primary" onClick={() => { setError(""); setEmail(""); setOpen(true); }} disabled={members.length >= MAX} aria-label="Add family member">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {members.length === 0 ? (
        <p className="text-xs text-muted-foreground">No family members yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {members.map((m) => (
            <li key={m.id} className="py-2.5 flex items-center gap-3">
              <div className={cn("h-9 w-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0", m.color)}>{m.initials}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold truncate">{m.name}</span>
                  <Badge variant="secondary" className={cn("text-[9px] px-1.5 py-0", m.status === "Activated" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 desk:bg-emerald-400/12 desk:text-emerald-300 desk:ring-1 desk:ring-inset desk:ring-emerald-400/25" : "bg-amber-100 text-amber-700 hover:bg-amber-100 desk:bg-amber-400/12 desk:text-amber-300 desk:ring-1 desk:ring-inset desk:ring-amber-400/25")}>{m.status}</Badge>
                </div>
                <div className="text-[10px] text-muted-foreground truncate">{m.email}</div>
              </div>
              <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive h-8 w-8 desk:text-muted-foreground desk:hover:bg-destructive/10" onClick={() => setMembers((x) => x.filter((y) => y.id !== m.id))} aria-label={`Remove ${m.name}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Family Member</DialogTitle>
            <DialogDescription>Enter the email address of the family member you'd like to invite. They'll receive an invitation to join your plan.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</label>
            <Input type="email" placeholder="name@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") send(); }} autoFocus />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={send} disabled={!email.trim()}><Send className="h-4 w-4" /> Send Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export const Route = createFileRoute("/account")({
  component: AccountPage,
  validateSearch: z.object({ tab: z.enum(["info", "plan", "invite"]).optional(), plan: z.enum(["free", "individual", "business"]).optional(), addons: z.enum(["none"]).optional(), buy: z.enum(["addon"]).optional() }),
});

function AccountPage() {
  const router = useRouter();
  const goBack = useGoBack("/");
  const { tab, plan, addons, buy } = Route.useSearch();
  const desk = useDesk();
  return (
    <div className="-mx-4 -mt-4 desk:mx-auto desk:mt-0 desk:max-w-[1120px]">
      {desk && <PageHead title="My Account" back={goBack} />}
      <header className="desk:hidden h-14 sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border flex items-center px-4 gap-2">
        <BackButton onClick={goBack} />
        <h1 className="text-base font-semibold">My Account</h1>
      </header>
      <div className="p-4 space-y-4 desk:p-0">
        <Tabs key={tab ?? "info"} defaultValue={tab === "plan" ? "subscription" : tab ?? "info"}>
          <div className="-mx-4 border-b border-border px-2 desk:mx-0 desk:border-0 desk:px-0">
            <TabsList className="h-auto w-full justify-center gap-1 rounded-none bg-transparent p-0 desk:w-auto desk:justify-start desk:gap-1 desk:rounded-full desk:bg-white/[0.03] desk:p-1 desk:ring-1 desk:ring-inset desk:ring-white/[0.06]">
              {[
                { v: "info", l: "Information" },
                { v: "subscription", l: "Plan" },
                { v: "invite", l: "Invite & Rewards" },
              ].map((t) => (
                <TabsTrigger
                  key={t.v}
                  value={t.v}
                  className="relative flex-1 max-w-[180px] rounded-none bg-transparent px-2 pb-3 pt-2 text-[15px] font-medium text-muted-foreground shadow-none transition-colors hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] after:rounded-full after:bg-primary after:opacity-0 after:transition-opacity data-[state=active]:after:opacity-100 desk:h-9 desk:max-w-none desk:flex-none desk:rounded-full desk:px-5 desk:py-0 desk:text-[13.5px] desk:after:hidden desk:data-[state=active]:bg-white/[0.08] desk:data-[state=active]:text-foreground desk:data-[state=active]:shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_6px_16px_-8px_rgba(0,0,0,0.6)]"
                >
                  {t.l}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent data-screen="Information tab" value="info" className={desk ? "mt-6" : "flex flex-col gap-4 mt-4 fold:block fold:columns-2 fold:gap-4 land:gap-6 fold:[&>*>*]:break-inside-avoid fold:[&>*>*]:mb-4 hinge-split land:items-start land:gap-y-4"}>{desk ? <DeskAccountInfo /> : <AccountInfo />}</TabsContent>
          <TabsContent data-screen="Plan tab" value="subscription" className="mt-4 space-y-4 fold:space-y-0 desk:mt-6"><PlanTab plan={plan ?? "free"} noAddons={addons === "none"} buyAddon={buy === "addon"} /></TabsContent>
          <TabsContent data-screen="Invite & Rewards tab" value="invite" className="space-y-4 mt-4 desk:mt-6 fold:space-y-0 fold:columns-2 fold:gap-4 land:gap-6 fold:[&>*]:break-inside-avoid fold:[&>*]:mb-4 hinge-split land:items-start land:gap-y-4"><InviteTab /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function Section({ title, action, children, id, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={cn("glass-card p-4 desk:rounded-[24px] desk:p-6", className)}>
      <div className="flex items-center justify-between mb-3 desk:mb-4">
        <h2 className="text-sm font-semibold desk:text-[15px]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function AvatarSection() {
  const [avatar, setAvatar] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => setAvatar(r.result as string); r.readAsDataURL(f);
  };
  return (
    <section className="glass-card p-4 flex flex-col items-center">
      <div className="relative">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 border-2 border-border flex items-center justify-center overflow-hidden">
          {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <User className="h-10 w-10 text-muted-foreground" />}
        </div>
        <button onClick={() => inputRef.current?.click()} className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
      </div>
      <div className="mt-2 font-semibold text-sm">Marc John</div>
    </section>
  );
}

function AccountInfo() {
  const [personal, setPersonal] = useState(INITIAL_PERSONAL);
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState(personal);

  return (
    <>
      {/* open foldables: two independent stacks either side of the hinge, so a short card never leaves a hole under it.
          Elsewhere the wrappers dissolve (display: contents) and `order` keeps the phone sequence. */}
      <div className="contents land:block">
      <div className="order-1"><AvatarSection /></div>
      <Section
        className="order-3"
        title="Personal Information"
        action={
          <Button size="icon" variant="ghost" className="text-primary h-7 w-7" aria-label="Edit personal information" onClick={() => { setDraft(personal); setEditOpen(true); }}>
            <Pencil className="h-4 w-4" />
          </Button>
        }
      >
        <div className="space-y-1 text-sm">
          <InfoRow label="Full Name" value={personal.fullName} />
          <InfoRow label="Gender" value={personal.gender} />
          <InfoRow label="Age" value={personal.age} />
          <InfoRow label="Height" value={personal.height} />
          <InfoRow label="Weight" value={personal.weight} />
          <InfoRow label="Occupation" value={personal.occupation} />
          <InfoRow label="Years In Role" value={personal.yearsInRole} />
          <InfoRow label="Weekly Hours" value={personal.weeklyHours} />
        </div>
        <div className="mt-4 pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground">Current Postural Status</div>
          <p className="mt-1 text-sm font-semibold">{personal.posturalStatus}</p>
        </div>
      </Section>
      </div>

      <div className="contents land:block">
      <div className="order-2"><UnifiedAccountSection /></div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 gap-3">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base sm:text-lg">Edit Personal Information</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Update your details and save changes.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {([
              ["fullName", "Full Name", true], ["gender", "Gender", false], ["age", "Age", false],
              ["height", "Height", false], ["weight", "Weight", false], ["occupation", "Occupation", true],
              ["yearsInRole", "Years In Role", false], ["weeklyHours", "Weekly Hours", false],
            ] as const).map(([key, label, full]) => (
              <div key={key} className={full ? "col-span-2" : ""}>
                <label className="text-[11px] sm:text-xs text-muted-foreground">{label}</label>
                <Input
                  value={draft[key]}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                  className="mt-1 h-9 text-sm"
                />
              </div>
            ))}
            <div className="col-span-2">
              <label className="text-[11px] sm:text-xs text-muted-foreground">Current Postural Status</label>
              <Input
                value={draft.posturalStatus}
                onChange={(e) => setDraft({ ...draft, posturalStatus: e.target.value })}
                className="mt-1 h-9 text-sm"
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-2 sm:gap-2">
            <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button size="sm" className="flex-1 sm:flex-none" onClick={() => { setPersonal(draft); setEditOpen(false); }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <div className="order-4"><FamilyMembersSection /></div>

      <section className="order-5 rounded-xl border-2 border-destructive/30 bg-destructive/5 p-4">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <h2 className="text-sm font-semibold text-destructive">Danger Zone</h2>
        </div>
        <p className="text-[11px] text-muted-foreground mb-3">Irreversible actions. Please be certain before proceeding.</p>
        <div className="flex flex-col gap-2 p-3 rounded-lg border border-destructive/30 bg-card">
          <div>
            <div className="text-sm font-semibold">Delete Account</div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Permanently remove your account and all associated data. This cannot be undone.</p>
          </div>
          <Button variant="destructive" size="sm" className="w-full"><Trash2 className="h-3.5 w-3.5" /> Delete Account</Button>
        </div>
      </section>
      </div>
    </>
  );
}

type Voucher = { code: string; status: "Redeemed" | "Available"; note: string };
const INITIAL_VOUCHERS: Voucher[] = [
  { code: "WELCOME10", status: "Redeemed", note: "Redeemed Apr 12" },
  { code: "SPRING2026", status: "Redeemed", note: "Redeemed Mar 03" },
  { code: "POSCURA-FREE5", status: "Available", note: "5 free monitoring hours" },
  { code: "FRIEND-2026", status: "Available", note: "1 month Premium trial" },
];

type AddOn = { id: string; hours: number; price: number; badge?: string };
const ADDONS: AddOn[] = [
  { id: "a5", hours: 5, price: 50000, badge: "Most popular" },
  { id: "a50", hours: 50, price: 250000, badge: "Save 30%" },
  { id: "a100", hours: 100, price: 320000, badge: "Save 40%" },
];

type SubHistoryItem = { plan: string; note: string; price: string; date: string };
const SUB_HISTORY: SubHistoryItem[] = [
  { plan: "Family", note: "Upgraded from Individual", price: "$29", date: "2 July, 2025" },
  { plan: "Individual", note: "Renew", price: "$29", date: "2 July, 2025" },
  { plan: "Individual", note: "Started", price: "$29", date: "2 July, 2025" },
  { plan: "Individual", note: "Started", price: "$19", date: "2 Jan, 2025" },
  { plan: "Freemium", note: "Signed up", price: "$0", date: "1 Jan, 2025" },
];

function SubscriptionTab() {
  const [browseOpen, setBrowseOpen] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [purchased, setPurchased] = useState<{ id: string; hours: number; price: number; date: string }[]>([
    { id: "p1", hours: 5, price: 50000, date: "Mar 14" },
  ]);
  const [vouchers, setVouchers] = useState<Voucher[]>(INITIAL_VOUCHERS);

  function addPurchase(addon: { hours: number; price: number }) {
    setPurchased((p) => [...p, { id: `p${Date.now()}`, hours: addon.hours, price: addon.price, date: "Today" }]);
    setBrowseOpen(false);
  }

  function redeemVoucher(code: string) {
    setVouchers((vs) => {
      const exists = vs.find((v) => v.code.toLowerCase() === code.toLowerCase());
      if (exists) {
        return vs.map((v) => v.code === exists.code ? { ...v, status: "Redeemed", note: "Redeemed Today" } : v);
      }
      return [...vs, { code, status: "Redeemed", note: "Redeemed Today" }];
    });
    setRedeemOpen(false);
  }

  return (
    <>
      <Section title="Current Plan" className="fold:col-start-1 fold:row-start-1">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-base font-bold">Freemium</div>
            <div className="text-xs text-muted-foreground">Free forever — limited features</div>
          </div>
          <Button size="sm" asChild><Link to="/checkout">Upgrade</Link></Button>
        </div>
      </Section>

      <Section title="Usage This Month" className="fold:col-start-2 fold:row-start-1">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <Stat label="Monitoring Hours" value="0.1/5.0" />
          <Stat label="Workout Sessions" value="2/15" />
          <Stat label="Posture Monitor" value="1" />
        </div>
      </Section>

      <SubscriptionHistorySection className="fold:col-start-1 fold:row-start-3" />

      <div className="space-y-4 fold:col-start-2 fold:row-start-3">

      <Section
        title="Add-ons"
        action={
          <Button variant="outline" size="sm" onClick={() => setBrowseOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Browse
          </Button>
        }
      >
        {purchased.length > 0 ? (
          <ul className="divide-y divide-border text-sm">
            {purchased.map((p) => (
              <li key={p.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{p.hours} Monitoring Hours</div>
                  <div className="text-[10px] text-muted-foreground">Purchased {p.date}</div>
                </div>
                <span className="text-xs font-medium">{p.price.toLocaleString()} VND</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">No add-ons purchased yet.</p>
        )}
      </Section>

      <Section title="Voucher History">
        <ul className="text-xs divide-y divide-border">
          {vouchers.map((v) => (
            <li key={v.code} className="py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono truncate">{v.code}</span>
                <Badge variant={v.status === "Redeemed" ? "secondary" : "default"} className="text-[9px]">{v.status}</Badge>
              </div>
              <span className="text-muted-foreground text-[10px] shrink-0">{v.note}</span>
            </li>
          ))}
        </ul>
      </Section>

      </div>

      <section id="upgrade-your-plan" className="glass-card p-4 fold:col-span-2 fold:row-start-2 fold:p-5">
        <h2 className="mb-4 text-sm font-semibold">Upgrade Your Plan</h2>
        <PlanPicker />
      </section>

      <BrowseAddOnsDialog open={browseOpen} onOpenChange={setBrowseOpen} onConfirm={addPurchase} />
      <RedeemVoucherDialog
        open={redeemOpen}
        onOpenChange={setRedeemOpen}
        vouchers={vouchers.filter((v) => v.status === "Available")}
        onRedeem={redeemVoucher}
      />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-2">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="text-sm font-bold mt-0.5">{value}</div>
    </div>
  );
}

function SubscriptionHistorySection({ className }: { className?: string }) {
  const [expanded, setExpanded] = useState(false);
  const items = expanded ? SUB_HISTORY : SUB_HISTORY.slice(0, 3);
  return (
    <Section title="Subscription History" className={className}>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-center justify-between rounded-lg border border-dashed border-border p-2.5">
            <div>
              <div className="text-sm font-semibold">{it.plan}</div>
              <div className="text-[10px] text-muted-foreground">{it.note}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold">{it.price}</div>
              <div className="text-[10px] text-secondary">{it.date}</div>
            </div>
          </li>
        ))}
      </ul>
      {SUB_HISTORY.length > 3 && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 w-full text-xs text-primary hover:underline flex items-center justify-center gap-1"
        >
          {expanded ? "View Less" : "View More"}
          <ChevronRight className={`h-3.5 w-3.5 transition-transform ${expanded ? "-rotate-90" : "rotate-90"}`} />
        </button>
      )}
    </Section>
  );
}

function BrowseAddOnsDialog({
  open, onOpenChange, onConfirm,
}: { open: boolean; onOpenChange: (v: boolean) => void; onConfirm: (addon: { hours: number; price: number }) => void }) {
  const [selected, setSelected] = useState<string>(ADDONS[0].id);
  const chosen = ADDONS.find((a) => a.id === selected) ?? ADDONS[0];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Browse Add-ons</DialogTitle>
          <DialogDescription>Choose a monitoring hours package.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {ADDONS.map((a) => {
            const active = a.id === selected;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelected(a.id)}
                className={cn(
                  "w-full text-left rounded-xl border p-3 transition flex items-center justify-between gap-3",
                  active ? "border-primary/60 bg-primary/5 ring-1 ring-primary/40" : "border-border"
                )}
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold">{a.hours} hours</span>
                    {a.badge && <Badge variant="secondary" className="text-[9px]">{a.badge}</Badge>}
                  </div>
                  <div className="mt-0.5 text-base font-bold">{a.price.toLocaleString()} VND</div>
                </div>
                <span className={cn("h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0",
                  active ? "border-primary bg-primary" : "border-muted-foreground/40")}>
                  {active && <Check className="h-3 w-3 text-primary-foreground" />}
                </span>
              </button>
            );
          })}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => onConfirm({ hours: chosen.hours, price: chosen.price })}>Purchase</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RedeemVoucherDialog({
  open, onOpenChange, vouchers, onRedeem,
}: { open: boolean; onOpenChange: (v: boolean) => void; vouchers: Voucher[]; onRedeem: (code: string) => void }) {
  const [manual, setManual] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Redeem Voucher</DialogTitle>
          <DialogDescription>Pick an available voucher or enter a code.</DialogDescription>
        </DialogHeader>
        {vouchers.length > 0 && (
          <div className="space-y-2">
            <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Available</div>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {vouchers.map((v) => (
                <li key={v.code} className="p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-medium truncate">{v.code}</div>
                    <div className="text-[10px] text-muted-foreground">{v.note}</div>
                  </div>
                  <Button size="sm" onClick={() => onRedeem(v.code)}>Redeem</Button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="space-y-2">
          <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Or enter a code</div>
          <div className="flex gap-2">
            <Input placeholder="Voucher code" value={manual} onChange={(e) => setManual(e.target.value)} />
            <Button disabled={!manual.trim()} onClick={() => { onRedeem(manual.trim().toUpperCase()); setManual(""); }}>
              Redeem
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InviteTab() {
  const code = "POSCURA-SAM-9F2K";
  const [copied, setCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  function copy() { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }
  return (
    <>
      <Section title="Your Referral Code">
        <button onClick={copy} className="w-full flex items-center justify-between rounded-lg border border-dashed border-primary/40 bg-primary/5 p-3 transition hover:bg-primary/10">
          <span className="font-mono font-bold text-sm">{code}</span>
          {copied ? <Check className="h-4 w-4 text-secondary" /> : <Copy className="h-4 w-4 text-primary" />}
        </button>
        <div className="mt-3 rounded-lg border border-border bg-card/50 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Gift className="h-3.5 w-3.5 text-primary" />
            Share Poscura &amp; Earn Rewards
          </div>
          <div className="text-[11px] text-muted-foreground leading-relaxed">
            When a new user successfully signs up: <span className="font-semibold text-foreground">You receive: 300 mins</span> | <span className="font-semibold text-foreground">Your friend receives: 300 mins</span>
          </div>
          <div className="text-[11px] text-muted-foreground leading-relaxed">
            When 5 invited friends upgrade → 🎁 <span className="text-foreground">You receive a 10% off Voucher</span>
          </div>
        </div>
      </Section>
      <Section title="Invited Friends" action={<Button size="sm" variant="outline" onClick={() => setInviteOpen(true)}>Invite</Button>}>
        <ul className="space-y-2 text-xs">
          <li className="rounded-lg border border-border p-2.5 flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] text-muted-foreground">07/02/2025 10:24</div>
              <div className="font-semibold mt-0.5">Sandra Miller</div>
              <div className="text-muted-foreground">sandra@gmail.com</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px]">Sign up</div>
              <div className="text-secondary font-semibold mt-0.5">You earn +300 mins</div>
            </div>
          </li>
          <li className="rounded-lg border border-border p-2.5 flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] text-muted-foreground">06/28/2025 18:02</div>
              <div className="font-semibold mt-0.5">Minh Nguyen</div>
              <div className="text-muted-foreground">minh@gmail.com</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px]">Upgrade Paid Plan</div>
            </div>
          </li>
          <li className="rounded-lg border border-border p-2.5 flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] text-muted-foreground">06/15/2025 09:11</div>
              <div className="font-semibold mt-0.5">Sandra Miller</div>
              <div className="text-muted-foreground">sandra@gmail.com</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px]">Sign up</div>
              <div className="text-secondary font-semibold mt-0.5">You earn +300 mins</div>
            </div>
          </li>
        </ul>
      </Section>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Invite friend</DialogTitle></DialogHeader>
          <Input placeholder="email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={() => { setInviteOpen(false); setEmail(""); }}>Send</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ───────── Desktop "Information" tab: profile strip, then details | sign-in & family, danger zone last ───────── */
function DeskAccountInfo() {
  const [personal, setPersonal] = useState(INITIAL_PERSONAL);
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState(personal);
  const [avatar, setAvatar] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => setAvatar(r.result as string); r.readAsDataURL(f);
  };
  const fields: [string, string][] = [
    ["Full Name", personal.fullName], ["Gender", personal.gender], ["Age", personal.age], ["Height", personal.height],
    ["Weight", personal.weight], ["Occupation", personal.occupation], ["Years In Role", personal.yearsInRole], ["Weekly Hours", personal.weeklyHours],
  ];
  const edit = (
    <button type="button" aria-label="Edit personal information" onClick={() => { setDraft(personal); setEditOpen(true); }}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 px-3.5 text-[13px] font-semibold text-foreground/85 transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
      <Pencil className="h-3.5 w-3.5" />Edit
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      {/* profile strip */}
      <section data-anim-card className="relative overflow-hidden rounded-[24px] border border-white/[0.06] bg-[#0d1320]/80 p-6">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-10 -bottom-28 h-56 w-56 rounded-full bg-secondary/10 blur-3xl" />
        <div className="relative flex items-center gap-5">
          <div className="relative shrink-0">
            <div className="rounded-full bg-gradient-to-br from-primary to-secondary p-[2px] shadow-[0_10px_30px_-12px_var(--color-primary)]">
              <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-[#0d1320]">
                {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <User className="h-9 w-9 text-muted-foreground" />}
              </div>
            </div>
            <button type="button" aria-label="Change photo" onClick={() => inputRef.current?.click()}
              className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-[#0d1320] transition hover:brightness-110">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
          </div>
          <div className="min-w-0">
            <div className="text-[22px] font-semibold leading-tight tracking-tight">{personal.fullName}</div>
            <div className="mt-1 text-[13.5px] text-muted-foreground">{personal.occupation}</div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start gap-5 max-[1023px]:grid-cols-1">
        {/* personal details as a tidy grid of fields */}
        <section data-anim-card className="rounded-[24px] border border-white/[0.06] bg-[#0d1320]/80 p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-tight">Personal Information</h2>
            {edit}
          </div>
          <dl className="grid grid-cols-2 gap-2.5">
            {fields.map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white/[0.025] px-4 py-3 ring-1 ring-inset ring-white/[0.04]">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{k}</dt>
                <dd className="mt-1 truncate text-[14.5px] font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-2.5 rounded-2xl bg-primary/[0.06] px-4 py-3.5 ring-1 ring-inset ring-primary/15">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary/90">Current Postural Status</div>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-foreground/90">{personal.posturalStatus}</p>
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <UnifiedAccountSection />
          <FamilyMembersSection />
        </div>
      </div>

      {/* danger zone: one quiet row */}
      <section data-anim-card className="flex items-center justify-between gap-6 rounded-[24px] border border-destructive/20 bg-destructive/[0.04] px-6 py-5">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/12 text-destructive ring-1 ring-inset ring-destructive/25"><AlertTriangle className="h-[18px] w-[18px]" /></span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold">Delete Account</h2>
              <span className="rounded-full bg-destructive/12 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-destructive">Danger Zone</span>
            </div>
            <p className="mt-1 text-[13px] text-muted-foreground">Permanently remove your account and all associated data. This cannot be undone.</p>
            <p className="mt-0.5 text-[12px] text-muted-foreground/70">Irreversible actions. Please be certain before proceeding.</p>
          </div>
        </div>
        <button type="button" className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-destructive/40 px-5 text-[13.5px] font-semibold text-destructive transition hover:bg-destructive hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/60">
          <Trash2 className="h-4 w-4" />Delete Account
        </button>
      </section>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto gap-3">
          <DialogHeader className="space-y-1">
            <DialogTitle>Edit Personal Information</DialogTitle>
            <DialogDescription>Update your details and save changes.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            {([
              ["fullName", "Full Name", true], ["gender", "Gender", false], ["age", "Age", false],
              ["height", "Height", false], ["weight", "Weight", false], ["occupation", "Occupation", true],
              ["yearsInRole", "Years In Role", false], ["weeklyHours", "Weekly Hours", false],
            ] as const).map(([key, label, full]) => (
              <div key={key} className={full ? "col-span-2" : ""}>
                <label className="text-xs text-muted-foreground">{label}</label>
                <Input value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} className="mt-1 h-10 text-sm" />
              </div>
            ))}
            <div className="col-span-2">
              <label className="text-xs text-muted-foreground">Current Postural Status</label>
              <Input value={draft.posturalStatus} onChange={(e) => setDraft({ ...draft, posturalStatus: e.target.value })} className="mt-1 h-10 text-sm" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => { setPersonal(draft); setEditOpen(false); }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
