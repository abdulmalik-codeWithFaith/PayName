"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Copy, TriangleAlert } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";

// Sample data. These are deliberately NOT valid addresses so no wallet can send to them.
// Replace with the user's verified addresses from the backend.
const NETWORKS = [
  {
    id: "ton",
    name: "TON",
    token: "USDT on TON",
    address: "UQ_SAMPLE_DO_NOT_SEND_FUNDS_TON_0000000000000",
    steps: ["Choose USDT.", "Choose the network named TON (The Open Network).", "Paste the address and send a small test amount first."],
    warnings: ["Send only USDT on TON to this address.", "No memo or tag is needed for a personal wallet."],
  },
  {
    id: "bnb",
    name: "BNB Chain",
    token: "Binance-Peg USDT",
    address: "0xSAMPLE_DO_NOT_SEND_FUNDS_BNB_CHAIN_000",
    steps: ["Choose USDT.", "Choose the network named BNB Smart Chain (BEP20).", "Paste the address and send a small test amount first."],
    warnings: ["Send only USDT on BNB Chain to this address.", "This is Binance-Peg USDT, not USDT issued directly by Tether."],
  },
] as const;

export default function ReceivePanel({ title = "Receive from any wallet or exchange" }: { title?: string }) {
  const [id, setId] = useState<(typeof NETWORKS)[number]["id"]>("ton");
  const [copied, setCopied] = useState(false);
  const [help, setHelp] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const n = NETWORKS.find((x) => x.id === id)!;

  async function copy() {
    try {
      await navigator.clipboard.writeText(n.address);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <h2 className="font-display text-xl font-bold text-white">{title}</h2>
      <p className="mt-1 text-sm text-emerald-50/70">
        Exchanges such as Bybit and most wallets cannot use usernames. Send to this address instead.
      </p>

      <div role="tablist" aria-label="Network" className="mt-4 grid grid-cols-2 gap-2">
        {NETWORKS.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={id === x.id}
            onClick={() => { setId(x.id); setCopied(false); }}
            className={`rounded-full px-4 py-2.5 text-sm font-semibold ${id === x.id ? "bg-mint text-ink" : "bg-white/5 text-emerald-50/80"}`}
          >
            {x.name}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={id} role="tabpanel" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.3 }} className="mt-5">
          <p className="rounded-xl bg-gold/10 px-4 py-2 text-xs text-gold">Sample address for the demo. Do not send real funds.</p>

          <div className="mt-4 grid items-center gap-5 sm:grid-cols-[auto_1fr]">
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="mx-auto w-fit rounded-2xl bg-white p-3">
              <QRCodeSVG value={n.address} size={132} title={`${n.name} address QR code`} />
            </motion.div>
            <div className="min-w-0">
              <p className="text-xs text-emerald-50/60">{n.token}</p>
              <p className="mt-1 break-all rounded-xl bg-white/5 p-3 font-mono text-sm text-white">{n.address}</p>
              <button onClick={copy} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold py-3 text-sm font-semibold text-ink">
                {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Address copied" : "Copy full address"}
              </button>
            </div>
          </div>

          <ul className="mt-5 space-y-2">
            {n.warnings.map((w) => (
              <li key={w} className="flex gap-2 text-sm text-gold"><TriangleAlert size={16} className="mt-0.5 shrink-0" /> {w}</li>
            ))}
            <li className="flex gap-2 text-sm text-gold"><TriangleAlert size={16} className="mt-0.5 shrink-0" /> The wrong network can mean lost funds that cannot be recovered.</li>
          </ul>

          <button onClick={() => setHelp(!help)} aria-expanded={help} className="mt-5 flex w-full items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-left text-sm font-semibold text-white">
            How to send from Bybit or Trust Wallet
            <motion.span animate={{ rotate: help ? 180 : 0 }}><ChevronDown size={18} className="text-mint" /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {help && (
              <motion.ol initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="list-inside list-decimal space-y-2 overflow-hidden px-2 pt-3 text-sm text-emerald-50/75">
                <li>Open Withdraw (Bybit) or Send (Trust Wallet).</li>
                {n.steps.map((s) => <li key={s}>{s}</li>)}
              </motion.ol>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}