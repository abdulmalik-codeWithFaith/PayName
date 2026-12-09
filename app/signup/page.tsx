"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, AtSign, BadgeCheck, Check, Eye, EyeOff, Info, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";

const BRAND = "PayName";
const IMAGE = "https://images.unsplash.com/photo-1666816943035-15c29931e975?auto=format&fit=crop&w=1200&q=75";
const RESERVED = ["admin", "support", "official", "payname", "binance", "tether", "help"];
const STEPS = ["Username", "Account", "Preview"];

function usernameError(name: string) {
  if (!/^[a-z0-9_]{3,20}$/.test(name)) return "Use 3 to 20 letters, numbers or underscores.";
  if (RESERVED.includes(name)) return "That name is reserved. Try another one.";
  return "";
}

const field =
  "glass flex items-center gap-2 rounded-2xl px-4 py-3.5 focus-within:border-mint";
const input = "w-full min-w-0 bg-transparent text-white outline-none placeholder:text-emerald-50/40";
const button =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold px-7 py-3.5 font-semibold text-ink shadow-lg shadow-primary/30 disabled:opacity-40";

export default function SignUpPage() {
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const nameProblem = usernameError(username);

  function next(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (step === 0) {
      // TODO: check availability in Firestore before continuing.
      if (nameProblem) return setError(nameProblem);
      return setStep(1);
    }

    if (password.length < 8) return setError("Your password needs at least 8 characters.");
    if (password !== confirm) return setError("The passwords do not match.");
    if (!agreed) return setError("Please confirm that you understand this before continuing.");

    // TODO: create the user with Firebase Auth, then reserve the username
    // inside a Firestore transaction so two people cannot claim it.
    setPassword("");
    setConfirm("");
    setStep(2);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
        <div className="grid-bg absolute inset-0" />
        <div className="aurora -left-32 top-10 h-96 w-96 bg-primary" />
        <div className="aurora -right-20 bottom-0 h-80 w-80 bg-gold" style={{ animationDelay: "-7s" }} />

        {/* Image side */}
        <aside className="relative hidden overflow-hidden lg:block">
          <motion.img
            src={IMAGE}
            alt=""
            animate={{ scale: [1.1, 1.22, 1.1], y: [0, -20, 0] }}
            transition={{ duration: 14, repeat: Infinity }}
            className="absolute inset-0 h-full w-full object-cover grayscale"
          />
          <div className="absolute inset-0 bg-primary opacity-70 mix-blend-color" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
          <motion.div
            animate={{ y: [0, -18, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="glass absolute inset-x-12 bottom-16 rounded-3xl bg-ink/60 p-8"
          >
            <p className="text-sm text-emerald-50/70">Your identity will look like this</p>
            <p className="mt-2 break-all font-mono text-3xl text-mint">USDT-{username || "yourname"}</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-gold">
              <ShieldCheck size={18} /> We never ask for your seed phrase or private key.
            </p>
          </motion.div>
        </aside>

        {/* Form side */}
        <section className="relative flex flex-col px-5 py-8">
          <Link href="/" className="inline-flex items-center gap-2 self-start text-sm text-emerald-50/70 hover:text-mint">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <p className="mt-3 text-sm text-emerald-50/60">Already have an account? <Link href="/signin" className="font-semibold text-mint hover:text-gold">Sign in</Link></p>

          <div className="m-auto w-full max-w-md py-10">
            <p className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-mint to-primary text-ink">
                <AtSign size={20} />
              </span>
              {BRAND}
            </p>

            <ol className="mt-8 flex gap-3">
              {STEPS.map((label, i) => (
                <li key={label} className="flex-1" aria-current={i === step ? "step" : undefined}>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div animate={{ width: i <= step ? "100%" : "0%" }} className="h-full bg-gradient-to-r from-mint to-gold" />
                  </div>
                  <p className={`mt-2 text-xs ${i <= step ? "text-mint" : "text-emerald-50/50"}`}>{label}</p>
                </li>
              ))}
            </ol>

            <div className="glow-border mt-8 rounded-3xl">
              <div className="rounded-[22.5px] bg-ink p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.35 }}
                  >
                    {step === 0 && (
                      <form onSubmit={next} noValidate>
                        <h1 className="font-display text-3xl font-bold text-white">Claim your <span className="text-gradient">name</span></h1>
                        <p className="mt-2 text-emerald-50/70">This is what people will use to pay you.</p>
                        <label className={`${field} mt-6 font-mono`}>
                          <span className="text-mint">@</span>
                          <input
                            className={input}
                            value={username}
                            onChange={(e) => { setUsername(e.target.value.toLowerCase().trim()); setError(""); }}
                            placeholder="yourname"
                            aria-label="Username"
                            autoComplete="username"
                            maxLength={20}
                          />
                          {username && !nameProblem && <Check size={18} className="text-mint" />}
                        </label>
                        <p className="mt-2 text-xs text-emerald-50/50">3 to 20 characters: a to z, 0 to 9 and _</p>
                        <p role="alert" className="mt-2 min-h-5 text-sm text-gold">{error}</p>
                        <button className={`${button} mt-3`}>Continue <ArrowRight size={18} /></button>
                      </form>
                    )}

                    {step === 1 && (
                      <form onSubmit={next}>
                        <h1 className="font-display text-3xl font-bold text-white">Create your <span className="text-gradient">account</span></h1>
                        <p className="mt-2 text-emerald-50/70">For <span className="font-mono text-mint">@{username}</span></p>
                        <p className="mt-3 text-sm text-gold">Demo only: nothing is saved or sent. Do not use a real password.</p>
                        <div className="mt-6 space-y-3">
                          <label className={field}>
                            <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" autoComplete="email" />
                          </label>
                          <label className={field}>
                            <input className={input} type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (8+ characters)" aria-label="Password" autoComplete="new-password" />
                            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="text-emerald-50/60">
                              {show ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </label>
                          <label className={field}>
                            <input className={input} type={show ? "text" : "password"} required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password" />
                          </label>
                        </div>
                        <label className="mt-4 flex gap-3 text-sm text-emerald-50/70">
                          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 accent-emerald-500" />
                          I understand that crypto payments usually cannot be reversed.
                        </label>
                        <p role="alert" className="mt-3 min-h-5 text-sm text-gold">{error}</p>
                        <button className={`${button} mt-2`}>Continue <ArrowRight size={18} /></button>
                        <button type="button" onClick={() => { setStep(0); setError(""); }} className="mt-4 w-full text-sm text-emerald-50/60 hover:text-mint">
                          Change username
                        </button>
                      </form>
                    )}

                    {step === 2 && (
                      <div className="text-center">
                        <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 3, repeat: Infinity }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary/20 text-mint">
                          <BadgeCheck size={44} />
                        </motion.div>
                        <h1 className="mt-5 font-display text-3xl font-bold text-white">Looking <span className="text-gradient">good</span></h1>
                        <p className="mt-4 break-all rounded-2xl bg-white/5 p-4 font-mono text-xl text-mint">USDT-{username}</p>
                        <p className="mt-4 flex gap-2 text-left text-sm text-gold">
                          <Info size={18} className="shrink-0" />
                          This is a preview. No account was created and the name is not reserved yet.
                        </p>
                        <Link href={`/connect?name=${username}`} className={`${button} mt-6`}>Connect wallets <ArrowRight size={18} /></Link>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}