"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDownLeft, AtSign, BadgeCheck, Bell, Check, Clock, Copy, Download, Info, LayoutDashboard, Link2, LogOut, Receipt, Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { QRCodeSVG } from "qrcode.react";
import ReceivePanel from "../_components/ReceivePanel";
import { useAccount } from "../_lib/useAccount";
import { auth } from "../_lib/firebase";
import { ReactNode, Suspense, useEffect, useState } from "react";

const BRAND = "PayName";
const IMAGE = "https://images.unsplash.com/photo-1639815188508-13f7370f664a?auto=format&fit=crop&w=1400&q=75";

// Sample data only. Replace with Firestore and on-chain data later.
const WALLETS = [
  { network: "TON", token: "USDT on TON", wallet: "Tonkeeper", address: "UQ…sample…7f3a", color: "from-teal-300 to-emerald-600" },
  { network: "BNB Chain", token: "Binance-Peg USDT", wallet: "MetaMask", address: "0x…sample…9c21", color: "from-amber-300 to-orange-500" },
];

const PAYMENTS = [
  { id: 1, from: "Sample sender A", network: "TON", amount: 120, status: "Confirmed", date: "8 Dec" },
  { id: 2, from: "Sample sender B", network: "BNB Chain", amount: 45.5, status: "Pending", date: "8 Dec" },
  { id: 3, from: "Sample sender C", network: "TON", amount: 300, status: "Confirmed", date: "6 Dec" },
  { id: 4, from: "Sample sender D", network: "BNB Chain", amount: 18, status: "Confirmed", date: "3 Dec" },
];

const FILTERS = ["All", "TON", "BNB Chain"];

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "wallets", label: "Wallets", icon: Wallet },
  { id: "share", label: "Share", icon: Link2 },
  { id: "receive", label: "Receive", icon: Download },
  { id: "payments", label: "Payments", icon: Receipt },
];

const money = (n: number) => `${n.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDT`;

function Card({ children, className = "", delay = 0, id }: { children: ReactNode; className?: string; delay?: number; id?: string }) {
  return (
    <motion.div id={id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay, duration: 0.5 }} whileHover={{ y: -6 }} className={`glass scroll-mt-6 rounded-3xl p-6 ${className}`}>
      {children}
    </motion.div>
  );
}

function DashboardView({ name }: { name: string }) {
  // Signing out changes the auth state, and the guard in Dashboard() then sends the person to /signin.
  async function leave() {
    try { await signOut(auth()); } catch { /* ignore */ }
  }

  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState("");
  const [filter, setFilter] = useState("All");
  const [showAlerts, setShowAlerts] = useState(false);

  useEffect(() => setOrigin(window.location.origin), []);

  const identity = `USDT-${name}`;
  const payLink = `${origin}/pay/${name}`;
  const confirmed = PAYMENTS.filter((p) => p.status === "Confirmed");
  const rows = PAYMENTS.filter((p) => filter === "All" || p.network === filter);

  const stats = [
    { label: "Received (confirmed)", value: money(confirmed.reduce((sum, p) => sum + p.amount, 0)), icon: ArrowDownLeft },
    { label: "Pending payments", value: String(PAYMENTS.length - confirmed.length), icon: Clock },
    { label: "Connected wallets", value: String(WALLETS.length), icon: Wallet },
  ];

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-clip pb-24 lg:pb-0 lg:pl-64">
      <div className="grid-bg absolute inset-0" />
      <div className="aurora -right-20 top-10 h-96 w-96 bg-primary" />

      {/* Sidebar on desktop, bottom bar on mobile */}
      <nav aria-label="Dashboard" className="glass fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-2xl !bg-ink/90 p-2 lg:inset-y-4 lg:left-4 lg:right-auto lg:w-56 lg:flex-col lg:justify-start lg:gap-2 lg:p-4">
        <Link href="/" className="mb-6 hidden items-center gap-2 font-display text-xl font-bold text-white lg:flex">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-mint to-primary text-ink"><AtSign size={20} /></span>
          {BRAND}
        </Link>
        {NAV.map(({ id, label, icon: Icon }) => (
          <motion.a key={id} href={`#${id}`} whileHover={{ x: 4 }} className="flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs text-emerald-50/70 hover:bg-white/5 hover:text-mint lg:flex-row lg:gap-3 lg:text-sm">
            <Icon size={18} /> {label}
          </motion.a>
        ))}
        <button onClick={leave} className="mt-auto hidden items-center gap-3 px-3 py-2 text-sm text-emerald-50/60 hover:text-gold lg:flex">
          <LogOut size={18} /> Sign out
        </button>
      </nav>

      <main id="overview" className="relative mx-auto max-w-5xl space-y-6 px-5 py-6">
        <header className="relative z-30 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-emerald-50/60">Welcome back</p>
            <h1 className="truncate font-display text-2xl font-bold text-white sm:text-3xl">@{name}</h1>
            <button onClick={leave} className="mt-1 text-xs text-emerald-50/60 hover:text-gold lg:hidden">Sign out</button>
          </div>
          <div className="relative">
            <motion.button onClick={() => setShowAlerts(!showAlerts)} aria-label="Notifications" aria-expanded={showAlerts} animate={{ rotate: [0, 14, -14, 8, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 3 }} className="glass grid h-11 w-11 place-items-center rounded-full">
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-gold" />
            </motion.button>
            <AnimatePresence>
              {showAlerts && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass absolute right-0 top-14 w-72 rounded-2xl !bg-ink p-4 text-sm">
                  <p className="font-semibold text-white">Notifications (sample)</p>
                  <p className="mt-3 text-emerald-50/70">45.50 USDT on BNB Chain is waiting for confirmation.</p>
                  <p className="mt-3 text-emerald-50/70">120.00 USDT on TON was confirmed.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <p className="glass flex gap-3 rounded-2xl p-4 text-sm text-gold">
          <Info size={18} className="shrink-0" /> Demo dashboard. All wallets, payments and amounts are sample data.
        </p>

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="glow-border rounded-3xl">
          <div className="relative overflow-hidden rounded-[22.5px] bg-ink p-6 sm:p-10">
            <motion.img src={IMAGE} alt="" animate={{ scale: [1.1, 1.22, 1.1], y: [0, -14, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-primary/20" />
            <div className="relative">
              <p className="text-sm text-emerald-50/70">Your payment identity</p>
              <p className="text-gradient mt-2 break-all font-mono text-3xl font-bold sm:text-5xl">{identity}</p>
              <button onClick={() => copy(identity, "id")} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gold">
                {copied === "id" ? <Check size={16} /> : <Copy size={16} />} {copied === "id" ? "Copied" : "Copy identity"}
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }, i) => (
            <Card key={label} delay={i * 0.1}>
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3, delay: i * 0.5, repeat: Infinity }} className="grid h-10 w-10 place-items-center rounded-xl bg-primary/20 text-mint">
                <Icon size={20} />
              </motion.div>
              <p className="mt-4 text-sm text-emerald-50/60">{label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-white">{value}</p>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <Card id="wallets" className="lg:col-span-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">Wallets</h2>
              <Link href={`/connect?name=${name}`} className="text-sm text-mint hover:text-gold">Manage</Link>
            </div>
            <ul className="mt-4 space-y-3">
              {WALLETS.map((w, i) => (
                <motion.li key={w.network} animate={{ y: [0, -4, 0] }} transition={{ duration: 4, delay: i, repeat: Infinity }} className="flex items-center gap-4 rounded-2xl bg-white/5 p-4">
                  <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br ${w.color} text-ink`}><Wallet size={18} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white">{w.network}</p>
                    <p className="truncate text-xs text-emerald-50/60">{w.token} · {w.wallet}</p>
                    <p className="truncate font-mono text-xs text-emerald-50/50">{w.address}</p>
                  </div>
                  <BadgeCheck size={20} className="shrink-0 text-mint" aria-label="Verified (sample)" />
                </motion.li>
              ))}
            </ul>
          </Card>

          <Card id="share" delay={0.1} className="text-center lg:col-span-2">
            <h2 className="font-display text-xl font-bold text-white">Share to get paid</h2>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="mx-auto mt-4 w-fit rounded-2xl bg-white p-4">
              {origin ? <QRCodeSVG value={payLink} size={150} title="Payment link QR code" /> : <div className="h-[150px] w-[150px]" />}
            </motion.div>
            <p className="mt-4 break-all font-mono text-xs text-emerald-50/60">{payLink}</p>
            <button onClick={() => copy(payLink, "link")} disabled={!origin} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold py-3 font-semibold text-ink">
              {copied === "link" ? <Check size={18} /> : <Link2 size={18} />} {copied === "link" ? "Copied" : "Copy payment link"}
            </button>
          </Card>
        </div>

        <Card id="receive">
          <ReceivePanel />
        </Card>

        <Card id="payments">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-white">Recent payments</h2>
            <div className="flex gap-2">
              {FILTERS.map((f) => (
                <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === f ? "bg-mint text-ink" : "bg-white/5 text-emerald-50/70"}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-4 divide-y divide-white/10">
            <AnimatePresence mode="popLayout">
              {rows.map((p) => (
                <motion.li layout key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex items-center gap-3 py-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/20 text-mint"><ArrowDownLeft size={18} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-white">{p.from}</p>
                    <p className="text-xs text-emerald-50/50">{p.network} · {p.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm text-white">+{money(p.amount)}</p>
                    <p className={`text-xs ${p.status === "Confirmed" ? "text-mint" : "text-gold"}`}>{p.status}</p>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Card>
      </main>
    </div>
  );
}

function Dashboard() {
  const router = useRouter();
  const account = useAccount();

  useEffect(() => {
    if (account.status === "out") router.replace("/signin");
    if (account.status === "ready" && !account.username) router.replace("/signup");
  }, [account, router]);

  if (account.status === "error") {
    return <main className="grid min-h-screen place-items-center px-5 text-center text-gold">We could not load your account. Refresh the page and try again.</main>;
  }
  if (account.status !== "ready" || !account.username) {
    return <main className="grid min-h-screen place-items-center text-emerald-50/60">Loading…</main>;
  }
  return <DashboardView name={account.username} />;
}

export default function DashboardPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<main className="min-h-screen" />}>
        <Dashboard />
      </Suspense>
    </MotionConfig>
  );
}