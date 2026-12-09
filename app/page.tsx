"use client";

import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight, AtSign, BadgeCheck, BellRing, Check, ChevronDown, Code2, Crown, Eye, Globe, KeyRound,
  Link2, Lock, Menu, QrCode, Search, Send, ShieldCheck, Sparkles, Store, UserRound, Wallet, X, Zap,
} from "lucide-react";
import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";

/* ---------- Edit your brand and content here ---------- */

const BRAND = "PayName";

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const IMAGES = {
  hero: "1639322537228-f710d846310a",
  problem: "1639322537231-2f206e06af84",
  how: "1666816943035-15c29931e975",
  features: "1644143153639-3d796505f750",
  networks: "1664526937033-fe2c11f1be25",
  security: "1643000296927-f4f1c8722b7d",
  business: "1642413598020-7cbd6c54b4b9",
  vision: "1639815188508-13f7370f664a",
  faq: "1643000867361-cd545336249b",
  cta: "1676911809759-77bb68b691c9",
};

const NAV = [
  ["How it works", "how"],
  ["Features", "features"],
  ["Networks", "networks"],
  ["Security", "security"],
  ["FAQ", "faq"],
] as const;

const PROBLEMS = [
  { title: "Long, confusing addresses", text: "Every blockchain has its own format. One wrong character can mean lost money." },
  { title: "Too many networks", text: "The same coin can live on several chains. Senders have to guess which one you use." },
  { title: "Risky copy and paste", text: "People often share the wrong address, and crypto transfers usually cannot be reversed." },
];

const STEPS = [
  { icon: AtSign, title: "Claim your username", text: "Pick one name, such as abdulmalik. It is yours across every supported asset." },
  { icon: Wallet, title: "Connect and verify", text: "Link the wallets you already use and sign a message to prove you own them." },
  { icon: Send, title: "Share your identity", text: "Give people USDT-abdulmalik, a payment link or a QR code." },
  { icon: Search, title: "Sender checks and chooses", text: "They find you, confirm it is you, and pick a network you support." },
  { icon: Zap, title: "Pay and track", text: "They approve in their own wallet. You get notified once the chain confirms it." },
];

const FEATURES = [
  { icon: AtSign, title: "Universal username", text: "One name for all your supported assets." },
  { icon: Wallet, title: "Multiple wallets", text: "Connect wallets from different networks." },
  { icon: BadgeCheck, title: "Wallet verification", text: "Only wallets you prove you own are listed." },
  { icon: Link2, title: "Payment links", text: "A shareable page where anyone can pay you." },
  { icon: QrCode, title: "QR codes", text: "Scan to find the right recipient quickly." },
  { icon: Eye, title: "Transaction tracking", text: "Follow each payment until it is confirmed." },
  { icon: BellRing, title: "Notifications", text: "Know when money is on its way to you." },
  { icon: UserRound, title: "Public profile", text: "Show which assets and networks you accept." },
];

const SECURITY = [
  { icon: Wallet, text: "Your funds stay in your own wallet." },
  { icon: KeyRound, text: "We never ask for your seed phrase or private key." },
  { icon: BadgeCheck, text: "Wallet ownership must be verified." },
  { icon: Eye, text: "Senders confirm the recipient before paying." },
  { icon: ShieldCheck, text: "Networks and token contracts are checked." },
  { icon: Check, text: "A payment is successful only after on-chain verification." },
  { icon: Lock, text: "Changing a wallet needs extra security checks." },
];

const BUSINESS = [
  { icon: Code2, title: "Payment APIs", text: "Resolve usernames and create payment requests from your own product." },
  { icon: Store, title: "Merchant integrations", text: "Let customers pay your shop by name instead of a pasted address." },
  { icon: Crown, title: "Premium identities", text: "Premium usernames and business accounts for brands that want more." },
];

const FAQS = [
  ["Do you hold my money?", "No. Payments go from the sender's wallet to your wallet. You keep control of your keys."],
  ["What works at launch?", "The first version focuses on receiving USDT on TON and BNB Chain. TRON, Ethereum, Bitcoin and Solana are planned for later."],
  ["Is it free?", "Creating your identity and receiving payments is planned to be free at the start. Blockchain network fees still apply, and some payment services may carry a fee."],
  ["Can I use my current wallet?", "Yes, as long as it supports TON Connect or an EVM wallet connection for BNB Chain."],
  ["Which USDT is used on BNB Chain?", "The widely used token there is Binance-Peg USDT. Always check the network and token shown before you pay."],
] as const;

/* ---------- Reusable animation pieces ---------- */

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Float({ children, delay = 0, distance = 12, className = "" }: { children: ReactNode; delay?: number; distance?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -distance, 0] }}
      transition={{ duration: 5, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

/** Image with scroll parallax, gentle floating and a rotating glow border. */
function Visual({ id, alt, className = "h-80 md:h-[26rem]" }: { id: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <Float distance={16}>
      <div ref={ref} className="glow-border rounded-3xl">
        <div className={`relative overflow-hidden rounded-[22px] bg-ink bg-gradient-to-br from-primary/40 to-ink ${className}`}>
          <motion.img
            src={img(id)}
            alt={alt}
            loading="lazy"
            style={{ y, scale: 1.2 }}
            className="absolute inset-0 h-full w-full object-cover grayscale"
          />
          <div className="absolute inset-0 bg-primary mix-blend-color opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-primary/20" />
        </div>
      </div>
    </Float>
  );
}

function Heading({ tag, title, accent, text, center = false }: { tag: string; title: string; accent: string; text: string; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <motion.span
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-mint"
      >
        <Sparkles size={13} /> {tag}
      </motion.span>
      <h2 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl">
        {title} <span className="text-gradient">{accent}</span>
      </h2>
      <p className="mt-4 text-lg leading-relaxed text-emerald-50/75">{text}</p>
    </Reveal>
  );
}

const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-mint via-primary to-gold px-7 py-3.5 font-semibold text-ink shadow-lg shadow-primary/40";

const section = "relative mx-auto max-w-6xl px-5 py-24 md:py-32";

/* ---------- Sections ---------- */

function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <motion.header initial={{ y: -90 }} animate={{ y: 0 }} transition={{ duration: 0.8 }} className="fixed inset-x-0 top-3 z-40 px-4">
      <nav className="glass mx-auto max-w-6xl rounded-2xl bg-ink/70 px-5 py-3">
        <div className="flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <motion.span
              animate={{ rotate: [0, 12, -12, 0], y: [0, -3, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-mint to-primary text-ink"
            >
              <AtSign size={20} />
            </motion.span>
            {BRAND}
          </a>
          <div className="hidden items-center gap-7 text-sm text-emerald-50/75 md:flex">
            {NAV.map(([label, id]) => (
              <a key={id} href={`#${id}`} className="transition hover:text-mint">{label}</a>
            ))}
          </div>
          <a href="/signin" className="hidden text-sm text-emerald-50/90 transition hover:text-mint md:block">Sign in</a>
          <a href="/signup" className="hidden rounded-full bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-gold md:block">
            Claim your name
          </a>
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden md:hidden">
              <div className="flex flex-col gap-4 pt-5 pb-2 text-emerald-50/90">
                {[...NAV, ["Sign in", "signin"] as const, ["Claim your name", "claim"] as const].map(([label, id]) => (
                  <a key={id} href={id === "claim" ? "/signup" : id === "signin" ? "/signin" : `#${id}`} onClick={() => setOpen(false)}>{label}</a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}

const DEMO = [
  { asset: "USDT", network: "TON", address: "UQ…sample…7f3a" },
  { asset: "USDT", network: "BNB Chain", address: "0x…sample…9c21" },
];

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % DEMO.length), 2800);
    return () => clearInterval(t);
  }, []);
  const demo = DEMO[i];

  return (
    <section id="top" className="relative overflow-hidden pt-36 pb-20 md:pt-44">
      <div className="grid-bg absolute inset-0" />
      <div className="aurora -left-32 top-20 h-96 w-96 bg-primary" />
      <div className="aurora -right-24 top-52 h-80 w-80 bg-mint" style={{ animationDelay: "-7s" }} />

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 lg:grid-cols-2">
        <div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm">
            <motion.span animate={{ scale: [1, 1.6, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="h-2 w-2 rounded-full bg-gold" />
            Coming first to TON and BNB Chain
          </motion.div>

          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl xl:text-7xl">
            {["Get paid", "with your"].map((line, n) => (
              <motion.span key={line} className="block" initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 * n, duration: 0.8 }}>
                {line}
              </motion.span>
            ))}
            <motion.span className="text-gradient block pb-2" initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
              name.
            </motion.span>
          </h1>

          <Reveal delay={0.35}>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-emerald-50/75">
              Share <b className="font-mono text-mint">USDT-abdulmalik</b> instead of a long wallet address.
              One identity, your own wallets, and a clearer way to send and receive crypto.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <motion.a href="/signup" whileHover={{ scale: 1.06, y: -4 }} whileTap={{ scale: 0.96 }} className={primaryBtn}>
                Claim your name <ArrowRight size={18} />
              </motion.a>
              <motion.a href="#how" whileHover={{ y: -4 }} className="glass inline-flex items-center justify-center rounded-full px-7 py-3.5 font-semibold">
                See how it works
              </motion.a>
            </div>
          </Reveal>
        </div>

        <div className="relative">
          <Visual id={IMAGES.hero} alt="Dark 3D cubes representing a blockchain network" className="h-[30rem]" />

          <Float delay={0.8} distance={18} className="absolute inset-x-4 bottom-6 sm:inset-x-10">
            <div className="glass rounded-2xl bg-ink/75 p-5">
              <p className="text-xs uppercase tracking-widest text-emerald-50/60">Example payment</p>
              <p className="mt-1 font-mono text-xl text-white">{demo.asset}-abdulmalik</p>
              <AnimatePresence mode="wait">
                <motion.div key={demo.network} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-3 flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm">
                  <span className="font-semibold text-mint">{demo.network}</span>
                  <span className="font-mono text-emerald-50/75">{demo.address}</span>
                </motion.div>
              </AnimatePresence>
              <p className="mt-3 flex items-center gap-2 text-sm text-gold"><BadgeCheck size={16} /> Verified wallet</p>
            </div>
          </Float>

          {[
            { label: "USDT", pos: "-left-2 top-8", color: "from-emerald-400 to-teal-600" },
            { label: "TON", pos: "-right-2 top-24", color: "from-teal-300 to-emerald-600" },
            { label: "BNB", pos: "left-6 top-40", color: "from-amber-300 to-orange-500" },
          ].map((c, n) => (
            <Float key={c.label} delay={n * 0.9} distance={28} className={`absolute ${c.pos}`}>
              <div className={`grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br ${c.color} font-display text-sm font-bold text-white shadow-2xl ring-4 ring-white/10`}>
                {c.label}
              </div>
            </Float>
          ))}
        </div>
      </div>
    </section>
  );
}

function Ticker() {
  const items = ["One identity", "Your wallets, your keys", "USDT on TON", "USDT on BNB Chain", "Payment links", "QR payments", "On-chain verification"];
  return (
    <div className="overflow-hidden border-y border-white/10 bg-white/[0.03] py-5" aria-hidden>
      <div className="marquee flex">
        {[...items, ...items, ...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-8 pr-8 font-display text-xl font-semibold whitespace-nowrap text-emerald-50/75">
            {t} <Sparkles size={18} className="text-primary" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Problem() {
  return (
    <section className={section}>
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Heading tag="The problem" title="Wallet addresses were not made for" accent="people." text="Receiving crypto should not feel like typing a password you can never get wrong." />
          <div className="mt-8 space-y-4">
            {PROBLEMS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.12}>
                <motion.div whileHover={{ x: 10 }} className="glass rounded-2xl p-5">
                  <h3 className="font-display text-lg font-semibold text-gold">{p.title}</h3>
                  <p className="mt-1 text-emerald-50/75">{p.text}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal><Visual id={IMAGES.problem} alt="Many connected cubes on a black background" className="h-[28rem]" /></Reveal>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how" className={section}>
      <div className="aurora -left-40 top-40 h-80 w-80 bg-mint" />
      <Heading center tag="How it works" title="From username to payment in" accent="five steps." text="Set it up once, then share a name people can remember." />
      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal><Visual id={IMAGES.how} alt="Blue cubes linked together" /></Reveal>
        </div>
        <ol className="space-y-5">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={0.05}>
                <Float delay={i * 0.4} distance={7}>
                  <div className="glass flex gap-5 rounded-2xl p-6">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-mint text-ink"><Icon size={22} /></div>
                    <div>
                      <p className="font-mono text-xs text-mint">STEP 0{i + 1}</p>
                      <h3 className="font-display text-xl font-semibold text-white">{title}</h3>
                      <p className="mt-1 text-emerald-50/75">{text}</p>
                    </div>
                  </div>
                </Float>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className={section}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Heading tag="Features" title="Everything you need to" accent="get paid." text="Simple tools around one identity, designed for both senders and receivers." />
        <Reveal><Visual id={IMAGES.features} alt="Phone showing a crypto market screen" className="h-72" /></Reveal>
      </div>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={(i % 4) * 0.1}>
            <Float delay={(i % 4) * 0.6} distance={10} className="h-full">
              <motion.div whileHover={{ scale: 1.05, rotate: -1 }} className="glass h-full rounded-2xl p-6 transition-colors hover:border-mint/60">
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2.5, delay: i * 0.2, repeat: Infinity }} className="grid h-12 w-12 place-items-center rounded-xl bg-primary/20 text-mint">
                  <Icon />
                </motion.div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{text}</p>
              </motion.div>
            </Float>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Networks() {
  return (
    <section id="networks" className={section}>
      <div className="aurora right-0 top-20 h-96 w-96 bg-primary" />
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <Reveal><Visual id={IMAGES.networks} alt="Network of cubes joined by thin lines" className="h-[28rem]" /></Reveal>
        <div>
          <Heading tag="Networks" title="Starting focused." accent="Growing wider." text="The first release is built around receiving USDT. More chains follow after that." />
          <div className="mt-8 grid grid-cols-2 gap-4">
            {["TON", "BNB Chain"].map((n, i) => (
              <Float key={n} delay={i}>
                <div className="glow-border rounded-2xl">
                  <div className="rounded-[15px] bg-ink p-5">
                    <p className="font-display text-xl font-bold text-white">{n}</p>
                    <p className="mt-1 text-sm text-gold">First release</p>
                  </div>
                </div>
              </Float>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {["TRON", "Ethereum", "Bitcoin", "Solana"].map((n, i) => (
              <Float key={n} delay={i * 0.5} distance={8}>
                <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"><Globe size={14} className="text-mint" /> {n} · planned</span>
              </Float>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Security() {
  return (
    <section id="security" className={section}>
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Heading tag="Security" title="Your keys stay" accent="yours." text="We help people find the right address. We do not take custody of your funds." />
          <ul className="mt-8 space-y-3">
            {SECURITY.map(({ icon: Icon, text }, i) => (
              <li key={text}>
                <Reveal delay={i * 0.05}>
                  <motion.div whileHover={{ x: 8 }} className="glass flex items-center gap-4 rounded-xl px-5 py-4">
                    <Icon size={20} className="shrink-0 text-gold" />
                    <span>{text}</span>
                  </motion.div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <Visual id={IMAGES.security} alt="Circuit board lit in blue" className="h-[32rem]" />
          <Float distance={24} className="absolute inset-0 m-auto h-28 w-28">
            <div className="glass grid h-28 w-28 place-items-center rounded-3xl text-mint shadow-2xl shadow-mint/40"><ShieldCheck size={56} /></div>
          </Float>
        </div>
      </div>
    </section>
  );
}

function Business() {
  return (
    <section className={section}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Heading tag="For business" title="Built to grow with" accent="merchants." text="These services are on our roadmap for teams that accept crypto." />
        <Reveal><Visual id={IMAGES.business} alt="Laptop with a magnifying glass resting on it" className="h-72" /></Reveal>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {BUSINESS.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.15}>
            <Float delay={i * 0.8} distance={14} className="h-full">
              <div className="glass h-full rounded-3xl p-8">
                <Icon size={34} className="text-gold" />
                <h3 className="mt-6 font-display text-2xl font-semibold text-white">{title}</h3>
                <p className="mt-3 text-emerald-50/75">{text}</p>
              </div>
            </Float>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Vision() {
  return (
    <section className={section}>
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <Reveal><Visual id={IMAGES.vision} alt="Blue numbered cubes" /></Reveal>
        <div>
          <Heading tag="Our vision" title="One name that works" accent="everywhere." text="We want wallets, exchanges and payment apps to be able to plug into one identity standard, so typing USDT-abdulmalik in a supported app finds the right address." />
          <Reveal delay={0.2}>
            <p className="mt-6 border-l-2 border-mint pl-5 font-display text-2xl text-white">
              Remember who you are paying, not their wallet address.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className={section}>
      <div className="grid gap-14 lg:grid-cols-2">
        <div>
          <Heading tag="FAQ" title="Questions," accent="answered." text="The basics, in plain language." />
          <Reveal className="mt-8"><Visual id={IMAGES.faq} alt="Colorful 3D blockchain shapes" className="h-72" /></Reveal>
        </div>
        <div className="space-y-4">
          {FAQS.map(([q, a], i) => (
            <Reveal key={q} delay={i * 0.08}>
              <div className="glass rounded-2xl">
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 p-6 text-left font-display text-lg font-semibold text-white">
                  {q}
                  <motion.span animate={{ rotate: open === i ? 180 : 0 }}><ChevronDown className="text-mint" /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <p className="px-6 pb-6 leading-relaxed text-emerald-50/75">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Claim() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  // This only checks the format. Connect it to Firebase to check availability and save.
  function submit(e: FormEvent) {
    e.preventDefault();
    setMessage(
      /^[a-z0-9_]{3,20}$/.test(name)
        ? `USDT-${name} is a valid format. Registration is not open yet, so nothing is reserved.`
        : "Use 3 to 20 characters: letters, numbers or underscores."
    );
  }

  return (
    <section id="claim" className={section}>
      <Reveal>
        <div className="glow-border rounded-[2rem]">
          <div className="relative overflow-hidden rounded-[calc(2rem-1.5px)] bg-ink px-6 py-20 text-center">
            <motion.img src={img(IMAGES.cta, 1600)} alt="" animate={{ scale: [1.05, 1.2, 1.05], y: [0, -20, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale" />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/40 to-ink" />
            <div className="relative mx-auto max-w-xl">
              <h2 className="font-display text-4xl font-bold text-white md:text-6xl">Pick your <span className="text-gradient">name.</span></h2>
              <p className="mt-4 text-lg text-emerald-50/75">See how your payment identity would look.</p>
              <form onSubmit={submit} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <label className="glass flex flex-1 items-center rounded-full px-5 py-3.5 font-mono focus-within:border-mint">
                  <span className="text-mint">USDT-</span>
                  <input value={name} onChange={(e) => { setName(e.target.value.toLowerCase().trim()); setMessage(""); }} placeholder="yourname" aria-label="Username" className="w-full min-w-0 bg-transparent text-white outline-none" />
                </label>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={primaryBtn}>Preview</motion.button>
              </form>
              <p role="status" className="mt-4 min-h-6 text-sm text-gold">{message}</p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <MotionConfig reducedMotion="user">
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-mint via-primary to-gold" />
      <Navbar />
      <main className="overflow-x-clip">
        <Hero />
        <Ticker />
        <Problem />
        <HowItWorks />
        <Features />
        <Networks />
        <Security />
        <Business />
        <Vision />
        <Faq />
        <Claim />
      </main>
      <Reveal>
        <footer className="border-t border-white/10 px-5 py-10 text-center text-sm text-emerald-50/60">
          <p className="font-display text-lg font-bold text-white">{BRAND}</p>
          <p className="mt-2">One identity for your crypto payments. Always check the recipient and network before sending.</p>
          <p className="mt-2">© 2026 {BRAND}</p>
        </footer>
      </Reveal>
    </MotionConfig>
  );
}