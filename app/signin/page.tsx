"use client";

import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, AtSign, Eye, EyeOff, Info, Loader2, ShieldCheck } from "lucide-react";
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { friendlyError, getMyUsername } from "../_lib/account";
import { auth, isConfigured } from "../_lib/firebase";

const BRAND = "PayName";
const IMAGE = "https://images.unsplash.com/photo-1639322537231-2f206e06af84?auto=format&fit=crop&w=1200&q=75";

const field = "glass flex items-center gap-2 rounded-2xl px-4 py-3.5 focus-within:border-mint";
const input = "w-full min-w-0 bg-transparent text-white outline-none placeholder:text-emerald-50/40";
const button =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold px-7 py-3.5 font-semibold text-ink shadow-lg shadow-primary/30 disabled:opacity-40";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());

  // Signed in people go straight to their dashboard, or back to finish choosing a name.
  async function route() {
    const username = await getMyUsername();
    router.push(username ? "/dashboard" : "/signup");
  }

  useEffect(() => {
    if (!isConfigured) return;
    const stop = onAuthStateChanged(auth(), (user) => {
      stop();
      if (user) route().catch(() => { /* stay on this page */ });
    });
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setNotice("");
    if (!emailOk) return setError("Enter a valid email address.");
    if (!password) return setError("Enter your password.");
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth(), email.trim(), password);
      await route();
    } catch (err) {
      setError(friendlyError(err));
      setLoading(false);
    }
  }

  async function forgot() {
    if (!emailOk) return setError("Enter your email first, then choose forgot password.");
    setError("");
    try {
      await sendPasswordResetEmail(auth(), email.trim());
    } catch (err) {
      // Do not reveal whether an account exists. Only real problems are shown.
      const code = (err as { code?: string }).code;
      if (code !== "auth/user-not-found" && code !== "auth/invalid-email") return setError(friendlyError(err));
    }
    setNotice("If an account exists for that email, we sent a reset link.");
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
        <div className="grid-bg absolute inset-0" />
        <div className="aurora -left-32 top-10 h-96 w-96 bg-primary" />
        <div className="aurora -right-20 bottom-0 h-80 w-80 bg-gold" style={{ animationDelay: "-7s" }} />

        <aside className="relative hidden overflow-hidden lg:block">
          <motion.img src={IMAGE} alt="" animate={{ scale: [1.1, 1.22, 1.1], y: [0, -20, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute inset-0 h-full w-full object-cover grayscale" />
          <div className="absolute inset-0 bg-primary opacity-70 mix-blend-color" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
          <motion.div animate={{ y: [0, -18, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="glass absolute inset-x-12 bottom-16 rounded-3xl bg-ink/60 p-8">
            <p className="font-display text-3xl font-bold text-white">Remember who you are paying, <span className="text-gradient">not their wallet address.</span></p>
            <p className="mt-4 flex items-center gap-2 text-sm text-gold"><ShieldCheck size={18} /> We never ask for your seed phrase or private key.</p>
          </motion.div>
        </aside>

        <section className="relative flex flex-col px-5 py-8">
          <Link href="/" className="inline-flex items-center gap-2 self-start text-sm text-emerald-50/70 hover:text-mint">
            <ArrowLeft size={16} /> Back to home
          </Link>

          <div className="m-auto w-full max-w-md py-10">
            <p className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-mint to-primary text-ink"><AtSign size={20} /></span>
              {BRAND}
            </p>

            {!isConfigured && (
              <p className="glass mt-6 flex gap-3 rounded-2xl p-4 text-sm text-gold">
                <Info size={18} className="shrink-0" /> Firebase is not set up yet. Add your keys to <code className="font-mono">.env.local</code> (see SETUP.md), then restart the dev server.
              </p>
            )}

            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="glow-border mt-8 rounded-3xl">
              <form onSubmit={submit} noValidate className="rounded-[22.5px] bg-ink p-6 sm:p-8">
                <h1 className="font-display text-3xl font-bold text-white">Welcome <span className="text-gradient">back</span></h1>
                <p className="mt-2 text-emerald-50/70">Sign in to see your identity and payments.</p>

                <div className="mt-6 space-y-3">
                  <label className={field}>
                    <input className={input} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="Email address" aria-label="Email address" autoComplete="email" />
                  </label>
                  <label className={field}>
                    <input className={input} type={show ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} placeholder="Password" aria-label="Password" autoComplete="current-password" />
                    <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="text-emerald-50/60">
                      {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </label>
                </div>

                <button type="button" onClick={forgot} className="mt-3 text-sm text-mint hover:text-gold">Forgot password?</button>
                <p role="alert" className="mt-3 min-h-5 text-sm text-gold">{error || notice}</p>

                <button disabled={loading} className={`${button} mt-2`}>
                  {loading ? <><Loader2 size={18} className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight size={18} /></>}
                </button>
                <p className="mt-5 text-center text-sm text-emerald-50/70">
                  New here? <Link href="/signup" className="font-semibold text-mint hover:text-gold">Claim your name</Link>
                </p>
              </form>
            </motion.div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}