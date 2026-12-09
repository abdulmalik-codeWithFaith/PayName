"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, AtSign, BadgeCheck, Check, Info, Loader2, PenLine, ShieldCheck, Trash2, Wallet, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const BRAND = "PayName";
const IMAGE = "https://images.unsplash.com/photo-1643000867361-cd545336249b?auto=format&fit=crop&w=1400&q=75";

// Mock data. Replace with TON Connect (TON) and Wagmi + Viem (BNB Chain) later.
const NETWORKS = [
  { id: "ton", name: "TON", token: "USDT on TON", wallets: ["Tonkeeper", "MyTonWallet"], address: "UQ…sample…7f3a", color: "from-teal-300 to-emerald-600" },
  { id: "bnb", name: "BNB Chain", token: "Binance-Peg USDT", wallets: ["MetaMask", "Trust Wallet"], address: "0x…sample…9c21", color: "from-amber-300 to-orange-500" },
] as const;

type Network = (typeof NETWORKS)[number];
type State = { wallet: string; verified: boolean };

const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold px-7 py-3.5 font-semibold text-ink shadow-lg shadow-primary/30 disabled:cursor-not-allowed disabled:opacity-40";

function ConnectWallets() {
  const param = useSearchParams().get("name") ?? "";
  const name = /^[a-z0-9_]{3,20}$/.test(param) ? param : "yourname";

  const [wallets, setWallets] = useState<Partial<Record<Network["id"], State>>>({});
  const [picking, setPicking] = useState<Network | null>(null);
  const [signing, setSigning] = useState<Network["id"] | null>(null);
  const [done, setDone] = useState(false);

  const verified = NETWORKS.filter((n) => wallets[n.id]?.verified);
  const pending = NETWORKS.some((n) => wallets[n.id] && !wallets[n.id]?.verified);

  // Simulated signature. A real one is checked on the server.
  useEffect(() => {
    if (!signing) return;
    const timer = setTimeout(() => {
      setWallets((all) => {
        const current = all[signing];
        return current ? { ...all, [signing]: { ...current, verified: true } } : all;
      });
      setSigning(null);
    }, 1500);
    return () => clearTimeout(timer);
  }, [signing]);

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setPicking(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  function remove(id: Network["id"]) {
    setWallets((all) => ({ ...all, [id]: undefined }));
    setDone(false);
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-5 py-8">
      <div className="grid-bg absolute inset-0" />
      <div className="aurora -left-32 top-24 h-96 w-96 bg-primary" />
      <div className="aurora -right-24 bottom-10 h-80 w-80 bg-gold" style={{ animationDelay: "-7s" }} />

      <div className="relative mx-auto max-w-4xl">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-mint to-primary text-ink"><AtSign size={20} /></span>
            {BRAND}
          </Link>
          <Link href="/signup" className="flex items-center gap-2 text-sm text-emerald-50/70 hover:text-mint"><ArrowLeft size={16} /> Back</Link>
        </header>

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="glow-border mt-8 rounded-3xl">
          <div className="relative overflow-hidden rounded-[22.5px] bg-ink px-6 py-10 sm:px-10">
            <motion.img src={IMAGE} alt="" animate={{ scale: [1.1, 1.22, 1.1], y: [0, -14, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-primary/20" />
            <div className="relative">
              <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">Connect your <span className="text-gradient">wallets</span></h1>
              <p className="mt-3 max-w-lg text-emerald-50/75">
                Choose where <span className="break-all font-mono text-mint">USDT-{name}</span> should receive money. One wallet is enough to start.
              </p>
            </div>
          </div>
        </motion.div>

        <p className="glass mt-5 flex gap-3 rounded-2xl p-4 text-sm text-gold">
          <Info size={18} className="shrink-0" />
          Demo only. No real wallet is opened, the addresses are samples and nothing is saved.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {NETWORKS.map((n, i) => {
            const w = wallets[n.id];
            return (
              <motion.div key={n.id} animate={{ y: [0, -8, 0] }} transition={{ duration: 5, delay: i, repeat: Infinity, ease: "easeInOut" }} className={`glass flex flex-col rounded-3xl p-6 ${w?.verified ? "!border-primary" : ""}`}>
                <div className="flex items-center gap-4">
                  <div className={`grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br ${n.color} text-ink`}><Wallet /></div>
                  <div className="flex-1">
                    <h2 className="font-display text-xl font-bold text-white">{n.name}</h2>
                    <p className="text-sm text-emerald-50/60">{n.token}</p>
                  </div>
                  {w && (
                    <button onClick={() => remove(n.id)} disabled={signing === n.id} aria-label={`Remove ${n.name} wallet`} className="text-emerald-50/50 hover:text-gold disabled:opacity-30">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                <div className="mt-5 rounded-2xl bg-white/5 p-4">
                  <p className="text-xs text-emerald-50/50">{w ? w.wallet : "No wallet connected"}</p>
                  <p className="mt-1 font-mono text-sm text-white">{w ? n.address : "—"}</p>
                </div>

                <div className="mt-5">
                  {!w && <button onClick={() => setPicking(n)} className={`${primaryBtn} w-full`}>Connect wallet</button>}
                  {w && !w.verified && (
                    <>
                      <p className="mb-3 text-sm text-emerald-50/60">Sign a message to prove this wallet is yours. It moves no funds.</p>
                      <button onClick={() => setSigning(n.id)} disabled={signing !== null} className={`${primaryBtn} w-full`}>
                        {signing === n.id ? <><Loader2 size={18} className="animate-spin" /> Signing…</> : <><PenLine size={18} /> Sign to verify</>}
                      </button>
                    </>
                  )}
                  {w?.verified && (
                    <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center justify-center gap-2 rounded-full border border-primary py-3.5 font-semibold text-mint">
                      <BadgeCheck size={20} /> Verified (demo)
                    </motion.p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-emerald-50/60">
          <ShieldCheck size={18} className="shrink-0 text-mint" /> We never ask for your seed phrase or private key.
        </p>

        <div className="mt-6 text-center">
          {done ? (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} role="status" className="glass rounded-3xl p-6">
              <Check className="mx-auto text-mint" size={36} />
              <p className="mt-2 break-all font-mono text-xl text-white">USDT-{name}</p>
              <p className="mt-2 text-emerald-50/70">Ready to receive on {verified.map((n) => n.name).join(" and ")} (preview only).</p>
              <Link href={`/dashboard?name=${name}`} className={`${primaryBtn} mt-5`}>Open dashboard <ArrowRight size={18} /></Link>
            </motion.div>
          ) : (
            <>
              <button onClick={() => setDone(true)} disabled={verified.length === 0 || pending} className={`${primaryBtn} w-full sm:w-auto`}>
                Finish setup <ArrowRight size={18} />
              </button>
              {pending && <p className="mt-3 text-sm text-gold">Verify or remove each connected wallet to finish.</p>}
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {picking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPicking(null)} className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-5 backdrop-blur-sm">
            <motion.div role="dialog" aria-modal="true" aria-label={`Choose a ${picking.name} wallet`} initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} onClick={(e) => e.stopPropagation()} className="glass w-full max-w-sm rounded-3xl !bg-ink p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">{picking.name} wallets</h2>
                <button onClick={() => setPicking(null)} aria-label="Close"><X size={20} /></button>
              </div>
              <div className="mt-5 space-y-3">
                {picking.wallets.map((wallet, i) => (
                  <motion.button
                    key={wallet}
                    autoFocus={i === 0}
                    whileHover={{ x: 6 }}
                    onClick={() => {
                      setWallets((all) => ({ ...all, [picking.id]: { wallet, verified: false } }));
                      setDone(false);
                      setPicking(null);
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white hover:border-mint"
                  >
                    {wallet} <ArrowRight size={18} className="text-mint" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function ConnectPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<main className="min-h-screen" />}>
        <ConnectWallets />
      </Suspense>
    </MotionConfig>
  );
}