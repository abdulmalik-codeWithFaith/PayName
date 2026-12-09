"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, AtSign, BadgeCheck, Check, Info, Loader2, ShieldCheck, TriangleAlert, Wallet } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

const BRAND = "PayName";
const IMAGE = "https://images.unsplash.com/photo-1664526937033-fe2c11f1be25?auto=format&fit=crop&w=1400&q=75";

// Sample data. Replace with the identity resolver and real token contracts later.
const NETWORKS = [
  { id: "ton", name: "TON", token: "USDT on TON", fee: "about 0.05 USDT (sample)", address: "UQ…sample…7f3a", color: "from-teal-300 to-emerald-600", note: "" },
  { id: "bnb", name: "BNB Chain", token: "Binance-Peg USDT", fee: "about 0.10 USDT (sample)", address: "0x…sample…9c21", color: "from-amber-300 to-orange-500", note: "This is Binance-Peg USDT, not USDT issued directly by Tether." },
] as const;

const STAGES = ["Sent from your wallet", "Waiting for confirmations", "Confirmed"];
const primaryBtn =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold px-7 py-3.5 font-semibold text-ink shadow-lg shadow-primary/30 disabled:cursor-not-allowed disabled:opacity-40";

function Pay() {
  const raw = String(useParams<{ username: string }>().username ?? "");
  const valid = /^[a-z0-9_]{3,20}$/.test(raw);
  const name = valid ? raw : "";

  const [network, setNetwork] = useState<(typeof NETWORKS)[number]["id"]>("ton");
  const [amount, setAmount] = useState("");
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");
  const [stage, setStage] = useState(-1); // -1 = form, 0 = connecting, 1..3 = tracking

  const net = NETWORKS.find((n) => n.id === network)!;

  // Simulated payment progress. Real status comes from on-chain tracking.
  useEffect(() => {
    if (stage < 0 || stage >= 3) return;
    const t = setTimeout(() => setStage((s) => s + 1), 1800);
    return () => clearTimeout(t);
  }, [stage]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return setError("Enter an amount greater than 0.");
    if (value > 100000) return setError("Enter a smaller amount.");
    if (!sure) return setError("Please confirm the recipient and network.");
    setError("");
    setStage(0);
  }

  const shell = (children: React.ReactNode) => (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen overflow-hidden px-5 py-8">
        <div className="grid-bg absolute inset-0" />
        <div className="aurora -left-32 top-24 h-96 w-96 bg-primary" />
        <div className="aurora -right-24 bottom-10 h-80 w-80 bg-gold" style={{ animationDelay: "-7s" }} />
        <div className="relative mx-auto max-w-lg">
          <Link href="/" className="inline-flex items-center gap-2 font-display text-xl font-bold text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-mint to-primary text-ink"><AtSign size={20} /></span>
            {BRAND}
          </Link>
          {children}
        </div>
      </main>
    </MotionConfig>
  );

  if (!valid) {
    return shell(
      <div className="glass mt-10 rounded-3xl p-8 text-center">
        <TriangleAlert className="mx-auto text-gold" size={40} />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">We could not find that name</h1>
        <p className="mt-2 text-emerald-50/70">Check the spelling, or ask the recipient to send their link again.</p>
        <Link href="/" className={`${primaryBtn} mt-6`}>Back home</Link>
      </div>
    );
  }

  return shell(
    <>
      <p className="glass mt-6 flex gap-3 rounded-2xl p-4 text-sm text-gold">
        <Info size={18} className="shrink-0" /> Demo only. No wallet opens and no money moves.
      </p>

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="glow-border mt-6 rounded-3xl">
        <div className="relative overflow-hidden rounded-[22.5px] bg-ink p-6 sm:p-8">
          <motion.img src={IMAGE} alt="" animate={{ scale: [1.1, 1.22, 1.1], y: [0, -12, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute inset-0 h-full w-full object-cover opacity-25 grayscale" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/30 to-ink" />
          <div className="relative">
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity }} className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-mint to-primary text-ink">
              <AtSign size={30} />
            </motion.div>
            <p className="mt-5 text-sm text-emerald-50/70">You are paying</p>
            <h1 className="break-all font-display text-3xl font-bold text-white">@{name}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-mint"><BadgeCheck size={18} /> Verified wallets (sample)</p>

            <AnimatePresence mode="wait">
              {stage < 0 ? (
                <motion.form key="form" onSubmit={submit} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="mt-6" noValidate>
                  <fieldset>
                    <legend className="text-sm text-emerald-50/70">Choose a network</legend>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {NETWORKS.map((n) => (
                        <label key={n.id} className={`glass cursor-pointer rounded-2xl p-4 ${network === n.id ? "!border-mint" : ""}`}>
                          <input type="radio" name="network" value={n.id} checked={network === n.id} onChange={() => setNetwork(n.id)} className="sr-only" />
                          <span className={`grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br ${n.color} text-ink`}><Wallet size={16} /></span>
                          <span className="mt-3 block font-semibold text-white">{n.name}</span>
                          <span className="block text-xs text-emerald-50/60">{n.token}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {net.note && (
                    <p className="mt-3 flex gap-2 text-sm text-gold"><TriangleAlert size={16} className="mt-0.5 shrink-0" /> {net.note}</p>
                  )}

                  <label className="glass mt-5 flex items-center gap-3 rounded-2xl px-5 py-4 focus-within:border-mint">
                    <input value={amount} onChange={(e) => { setAmount(e.target.value); setError(""); }} inputMode="decimal" placeholder="0.00" aria-label="Amount in USDT" className="w-full min-w-0 bg-transparent font-mono text-2xl text-white outline-none placeholder:text-emerald-50/30" />
                    <span className="font-mono text-mint">USDT</span>
                  </label>

                  <dl className="mt-4 space-y-2 rounded-2xl bg-white/5 p-4 text-sm">
                    <div className="flex justify-between gap-3"><dt className="text-emerald-50/60">Recipient wallet</dt><dd className="font-mono text-white">{net.address}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-emerald-50/60">Network fee</dt><dd className="text-white">{net.fee}</dd></div>
                  </dl>

                  <label className="mt-4 flex gap-3 text-sm text-emerald-50/75">
                    <input type="checkbox" checked={sure} onChange={(e) => { setSure(e.target.checked); setError(""); }} className="mt-1 accent-emerald-500" />
                    I checked that I am paying @{name} on {net.name}. I know crypto payments usually cannot be reversed.
                  </label>
                  <p role="alert" className="mt-3 min-h-5 text-sm text-gold">{error}</p>
                  <button className={`${primaryBtn} mt-2`}>Connect wallet and pay <ArrowRight size={18} /></button>
                </motion.form>
              ) : (
                <motion.div key="track" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mt-6" role="status">
                  <p className="font-mono text-3xl text-white">{Number(amount).toLocaleString("en-US")} <span className="text-mint">USDT</span></p>
                  <p className="text-sm text-emerald-50/60">to @{name} on {net.name}</p>
                  <ol className="mt-6 space-y-4">
                    {STAGES.map((label, i) => {
                      const done = stage > i;
                      const active = stage === i;
                      return (
                        <li key={label} className="flex items-center gap-4">
                          <span className={`grid h-9 w-9 place-items-center rounded-full border ${done ? "border-primary bg-primary/20 text-mint" : "border-white/15 text-emerald-50/50"}`}>
                            {done ? <Check size={18} /> : stage === i ? <Loader2 size={18} className="animate-spin text-gold" /> : i + 1}
                          </span>
                          <span className={done ? "text-white" : active ? "text-gold" : "text-emerald-50/50"}>{label}</span>
                        </li>
                      );
                    })}
                  </ol>
                  {stage >= 3 ? (
                    <div className="mt-6">
                      <p className="flex items-center gap-2 text-mint"><ShieldCheck size={18} /> Payment confirmed (demo). @{name} is notified.</p>
                      <button onClick={() => { setStage(-1); setAmount(""); setSure(false); }} className={`${primaryBtn} mt-5`}>Make another payment</button>
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-emerald-50/60">Keep this page open while the payment confirms.</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-emerald-50/60">
        <ShieldCheck size={18} className="shrink-0 text-mint" /> We never ask for your seed phrase or private key.
      </p>
      <Link href="/dashboard" className="mt-4 flex items-center justify-center gap-2 text-sm text-emerald-50/60 hover:text-mint"><ArrowLeft size={16} /> Back to dashboard</Link>
    </>
  );
}

export default function PayPage() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <Pay />
    </Suspense>
  );
}