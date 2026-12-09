"use client";

import { MotionConfig, motion } from "framer-motion";
import { ArrowRight, AtSign, BadgeCheck, Check, Copy, Info, Link2, ShieldCheck, TriangleAlert, Wallet } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Suspense, useEffect, useState } from "react";
import ReceivePanel from "../../_components/ReceivePanel";

const BRAND = "PayName";
const IMAGE = "https://images.unsplash.com/photo-1666816943035-15c29931e975?auto=format&fit=crop&w=1400&q=75";

// Sample data. Replace with the identity resolver later.
const ACCEPTS = [
  { network: "TON", token: "USDT on TON", color: "from-teal-300 to-emerald-600", note: "" },
  { network: "BNB Chain", token: "Binance-Peg USDT", color: "from-amber-300 to-orange-500", note: "Binance-Peg USDT, not issued directly by Tether." },
];

const primaryBtn =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold px-7 py-3.5 font-semibold text-ink shadow-lg shadow-primary/30";

function Profile() {
  const raw = String(useParams<{ username: string }>().username ?? "");
  const valid = /^[a-z0-9_]{3,20}$/.test(raw);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => setOrigin(window.location.origin), []);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }

  const payLink = `${origin}/pay/${raw}`;

  return (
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

          {!valid ? (
            <div className="glass mt-10 rounded-3xl p-8 text-center">
              <TriangleAlert className="mx-auto text-gold" size={40} />
              <h1 className="mt-4 font-display text-2xl font-bold text-white">We could not find that profile</h1>
              <p className="mt-2 text-emerald-50/70">Check the spelling, or ask for the link again.</p>
              <Link href="/" className={`${primaryBtn} mt-6`}>Back home</Link>
            </div>
          ) : (
            <>
              <p className="glass mt-6 flex gap-3 rounded-2xl p-4 text-sm text-gold">
                <Info size={18} className="shrink-0" /> Demo profile. The wallets shown are samples.
              </p>

              <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="glow-border mt-6 rounded-3xl">
                <div className="relative overflow-hidden rounded-[22.5px] bg-ink p-6 text-center sm:p-8">
                  <motion.img src={IMAGE} alt="" animate={{ scale: [1.1, 1.22, 1.1], y: [0, -12, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute inset-0 h-full w-full object-cover opacity-25 grayscale" />
                  <div className="absolute inset-0 bg-gradient-to-b from-ink/30 to-ink" />
                  <div className="relative">
                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3.5, repeat: Infinity }} className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-mint to-primary text-4xl font-bold text-ink shadow-xl shadow-primary/40" aria-hidden>
                      {raw[0]?.toUpperCase()}
                    </motion.div>
                    <h1 className="mt-5 break-all font-display text-3xl font-bold text-white">@{raw}</h1>
                    <p className="mt-2 flex items-center justify-center gap-2 text-sm text-mint"><BadgeCheck size={18} /> Verified wallets (sample)</p>
                    <p className="text-gradient mt-4 break-all font-mono text-xl">USDT-{raw}</p>

                    <Link href={`/pay/${raw}`} className={`${primaryBtn} mt-6`}>Pay @{raw} <ArrowRight size={18} /></Link>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <button onClick={() => copy(`USDT-${raw}`, "id")} className="glass inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold">
                        {copied === "id" ? <Check size={16} /> : <Copy size={16} />} {copied === "id" ? "Copied" : "Copy name"}
                      </button>
                      <button onClick={() => copy(payLink, "link")} disabled={!origin} className="glass inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold">
                        {copied === "link" ? <Check size={16} /> : <Link2 size={16} />} {copied === "link" ? "Copied" : "Copy link"}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>

              <h2 className="mt-8 font-display text-xl font-bold text-white">Accepts</h2>
              <ul className="mt-4 space-y-3">
                {ACCEPTS.map((a, i) => (
                  <motion.li key={a.network} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 4, delay: i, repeat: Infinity }} className="glass flex items-center gap-4 rounded-2xl p-4">
                      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br ${a.color} text-ink`}><Wallet size={20} /></div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white">{a.network}</p>
                        <p className="text-sm text-emerald-50/60">{a.token}</p>
                        {a.note && <p className="mt-1 text-xs text-gold">{a.note}</p>}
                      </div>
                      <BadgeCheck size={20} className="shrink-0 text-mint" aria-label="Verified (sample)" />
                    </motion.div>
                  </motion.li>
                ))}
              </ul>

              <div className="glass mt-8 rounded-3xl p-6">
                <ReceivePanel title="Send from an exchange or wallet" />
              </div>

              <div className="glass mt-8 rounded-3xl p-6 text-center">
                <p className="text-sm text-emerald-50/70">Scan to pay</p>
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="mx-auto mt-4 w-fit rounded-2xl bg-white p-4">
                  {origin ? <QRCodeSVG value={payLink} size={150} title="Payment link QR code" /> : <div className="h-[150px] w-[150px]" />}
                </motion.div>
              </div>

              <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-emerald-50/60">
                <ShieldCheck size={18} className="shrink-0 text-mint" /> Check the name and network before you send. Crypto payments usually cannot be reversed.
              </p>
            </>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <Profile />
    </Suspense>
  );
}