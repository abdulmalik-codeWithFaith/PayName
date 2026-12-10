"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, AtSign, BadgeCheck, Check, Eye, EyeOff, Info, Loader2, MailCheck, ShieldCheck } from "lucide-react";
import { createUserWithEmailAndPassword, onAuthStateChanged, sendEmailVerification, signOut } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { checkUsername, claimUsername, clearPending, friendlyError, getMyUsername, readPending, savePending, usernameProblem } from "../_lib/account";
import { auth, isConfigured } from "../_lib/firebase";

const BRAND = "PayName";
const IMAGE = "https://images.unsplash.com/photo-1666816943035-15c29931e975?auto=format&fit=crop&w=1200&q=75";
const STEPS = ["Username", "Account", "Verify"];
const COOLDOWN = 60;

const field = "glass flex items-center gap-2 rounded-2xl px-4 py-3.5 focus-within:border-mint";
const input = "w-full min-w-0 bg-transparent text-white outline-none placeholder:text-emerald-50/40";
const button =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold px-7 py-3.5 font-semibold text-ink shadow-lg shadow-primary/30 disabled:cursor-not-allowed disabled:opacity-40";

export default function SignUpPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState("");
  const [signedInAs, setSignedInAs] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const nameProblem = usernameProblem(username);

  // Work out where to start: new visitor, signed in without a name, or already finished.
  useEffect(() => {
    if (!isConfigured) { setReady(true); return; }
    const stop = onAuthStateChanged(auth(), async (user) => {
      stop(); // only the first result matters here
      if (!user) { setReady(true); return; }
      try {
        const existing = await getMyUsername();
        if (existing) { router.replace("/dashboard"); return; }
        setSignedInAs(user.email);
        const pending = readPending();
        if (pending) { setUsername(pending); setStep(2); }
      } catch {
        setError("We could not load your account. Refresh the page and try again.");
      }
      setReady(true);
    });
    return stop;
  }, [router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function submitName(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (nameProblem) return setError(nameProblem);
    setBusy(true);
    try {
      const result = await checkUsername(username);
      if (!result.available) return setError(result.message ?? "That name is not available.");
      savePending(username);
      setStep(signedInAs ? 2 : 1);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitAccount(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Your password needs at least 8 characters.");
    if (password !== confirm) return setError("The passwords do not match.");
    if (!agreed) return setError("Please confirm that you understand this before continuing.");

    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth(), email.trim(), password);
      setSignedInAs(cred.user.email);
      setPassword("");
      setConfirm("");
      setStep(2);
      try {
        await sendEmailVerification(cred.user);
        setCooldown(COOLDOWN);
        setNotice("We sent you a verification link.");
      } catch {
        setNotice("Your account was created, but we could not send the email. Use Resend below.");
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    const user = auth().currentUser;
    if (!user) return setError("Your session ended. Sign in again.");
    setError("");
    setNotice("");
    try {
      await sendEmailVerification(user);
      setCooldown(COOLDOWN);
      setNotice("Verification link sent again.");
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  async function verifyAndClaim() {
    const user = auth().currentUser;
    if (!user) return setError("Your session ended. Sign in again.");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await user.reload();
      if (!user.emailVerified) return setError("Your email is not verified yet. Open the link we sent, then try again.");
      await user.getIdToken(true); // pick up the verified flag before the server checks it
      await claimUsername(username);
      clearPending();
      setStep(3);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function startOver() {
    try { await signOut(auth()); } catch { /* ignore */ }
    clearPending();
    setSignedInAs(null);
    setUsername("");
    setError("");
    setNotice("");
    setStep(0);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
        <div className="grid-bg absolute inset-0" />
        <div className="aurora -left-32 top-10 h-96 w-96 bg-primary" />
        <div className="aurora -right-20 bottom-0 h-80 w-80 bg-gold" style={{ animationDelay: "-7s" }} />

        {/* Image side */}
        <aside className="relative hidden overflow-hidden lg:block">
          <motion.img src={IMAGE} alt="" animate={{ scale: [1.1, 1.22, 1.1], y: [0, -20, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute inset-0 h-full w-full object-cover grayscale" />
          <div className="absolute inset-0 bg-primary opacity-70 mix-blend-color" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
          <motion.div animate={{ y: [0, -18, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="glass absolute inset-x-12 bottom-16 rounded-3xl bg-ink/60 p-8">
            <p className="text-sm text-emerald-50/70">Your identity will look like this</p>
            <p className="mt-2 break-all font-mono text-3xl text-mint">USDT-{username || "yourname"}</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-gold"><ShieldCheck size={18} /> We never ask for your seed phrase or private key.</p>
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
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-mint to-primary text-ink"><AtSign size={20} /></span>
              {BRAND}
            </p>

            {!isConfigured && (
              <p className="glass mt-6 flex gap-3 rounded-2xl p-4 text-sm text-gold">
                <Info size={18} className="shrink-0" /> Firebase is not set up yet. Add your keys to <code className="font-mono">.env.local</code> (see SETUP.md), then restart the dev server.
              </p>
            )}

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
                {!ready ? (
                  <p className="flex items-center justify-center gap-2 py-16 text-emerald-50/60"><Loader2 className="animate-spin" size={18} /> Loading…</p>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div key={step} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.35 }}>
                      {step === 0 && (
                        <form onSubmit={submitName} noValidate>
                          <h1 className="font-display text-3xl font-bold text-white">Claim your <span className="text-gradient">name</span></h1>
                          <p className="mt-2 text-emerald-50/70">This is what people will use to pay you.</p>
                          <label className={`${field} mt-6 font-mono`}>
                            <span className="text-mint">@</span>
                            <input className={input} value={username} onChange={(e) => { setUsername(e.target.value.toLowerCase().trim()); setError(""); }} placeholder="yourname" aria-label="Username" autoComplete="username" maxLength={20} />
                            {username && !nameProblem && <Check size={18} className="text-mint" />}
                          </label>
                          <p className="mt-2 text-xs text-emerald-50/50">3 to 20 characters: a to z, 0 to 9 and single underscores</p>
                          <p role="alert" className="mt-2 min-h-5 text-sm text-gold">{error}</p>
                          <button disabled={busy} className={`${button} mt-3`}>
                            {busy ? <><Loader2 size={18} className="animate-spin" /> Checking…</> : <>Continue <ArrowRight size={18} /></>}
                          </button>
                          {signedInAs && (
                            <button type="button" onClick={startOver} className="mt-4 w-full text-sm text-emerald-50/60 hover:text-mint">Not {signedInAs}? Sign out</button>
                          )}
                        </form>
                      )}

                      {step === 1 && (
                        <form onSubmit={submitAccount} noValidate>
                          <h1 className="font-display text-3xl font-bold text-white">Create your <span className="text-gradient">account</span></h1>
                          <p className="mt-2 text-emerald-50/70">For <span className="font-mono text-mint">@{username}</span>. We will email you a link to verify it.</p>
                          <div className="mt-6 space-y-3">
                            <label className={field}>
                              <input className={input} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="Email address" aria-label="Email address" autoComplete="email" />
                            </label>
                            <label className={field}>
                              <input className={input} type={show ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} placeholder="Password (8+ characters)" aria-label="Password" autoComplete="new-password" />
                              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="text-emerald-50/60">
                                {show ? <EyeOff size={18} /> : <Eye size={18} />}
                              </button>
                            </label>
                            <label className={field}>
                              <input className={input} type={show ? "text" : "password"} value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(""); }} placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password" />
                            </label>
                          </div>
                          <label className="mt-4 flex gap-3 text-sm text-emerald-50/70">
                            <input type="checkbox" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setError(""); }} className="mt-1 accent-emerald-500" />
                            I understand that crypto payments usually cannot be reversed.
                          </label>
                          <p role="alert" className="mt-3 min-h-5 text-sm text-gold">{error}</p>
                          <button disabled={busy} className={`${button} mt-2`}>
                            {busy ? <><Loader2 size={18} className="animate-spin" /> Creating…</> : <>Create account <ArrowRight size={18} /></>}
                          </button>
                          <button type="button" onClick={() => { setStep(0); setError(""); }} className="mt-4 w-full text-sm text-emerald-50/60 hover:text-mint">Change username</button>
                        </form>
                      )}

                      {step === 2 && (
                        <div className="text-center">
                          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary/20 text-mint">
                            <MailCheck size={40} />
                          </motion.div>
                          <h1 className="mt-5 font-display text-3xl font-bold text-white">Verify your <span className="text-gradient">email</span></h1>
                          <p className="mt-3 text-emerald-50/70">Open the link we sent to <span className="[overflow-wrap:anywhere] font-semibold text-white">{signedInAs ?? "your email"}</span>, then come back and claim <span className="font-mono text-mint">@{username}</span>.</p>
                          <p role="alert" className="mt-4 min-h-5 text-sm text-gold">{error || notice}</p>
                          <button onClick={verifyAndClaim} disabled={busy} className={`${button} mt-2`}>
                            {busy ? <><Loader2 size={18} className="animate-spin" /> Checking…</> : <>I have verified, claim @{username}</>}
                          </button>
                          <button onClick={resend} disabled={cooldown > 0} className="mt-4 text-sm text-mint hover:text-gold disabled:text-emerald-50/40">
                            {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend email"}
                          </button>
                          <button onClick={startOver} className="mt-2 block w-full text-sm text-emerald-50/60 hover:text-mint">Use a different email</button>
                        </div>
                      )}

                      {step === 3 && (
                        <div className="text-center">
                          <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 3, repeat: Infinity }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary/20 text-mint">
                            <BadgeCheck size={44} />
                          </motion.div>
                          <h1 className="mt-5 font-display text-3xl font-bold text-white">It is <span className="text-gradient">yours</span></h1>
                          <p className="mt-4 break-all rounded-2xl bg-white/5 p-4 font-mono text-xl text-mint">USDT-{username}</p>
                          <p className="mt-4 text-sm text-emerald-50/70">Next, connect the wallets where you want to receive money.</p>
                          <Link href={`/connect?name=${username}`} className={`${button} mt-6`}>Connect wallets <ArrowRight size={18} /></Link>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}