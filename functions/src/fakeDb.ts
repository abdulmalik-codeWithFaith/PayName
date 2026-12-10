// Minimal in-memory stand-in for Firestore, used only by tests. It copies the behaviour the
// logic depends on: reads inside a transaction are checked at commit time, the transaction
// retries if another writer got there first, and create() fails if the document exists.
import type { Firestore } from "firebase-admin/firestore";

type Doc = { v: number; d: Record<string, unknown> };

export class FakeDb {
  docs = new Map<string, Doc>();
  commits = 0;

  private snap(path: string) {
    const doc = this.docs.get(path);
    return { exists: !!doc, get: (f: string) => doc?.d[f] };
  }

  doc(path: string) {
    return { path, get: async () => this.snap(path) };
  }

  async runTransaction<T>(fn: (tx: unknown) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const reads = new Map<string, number>();
      const writes: { op: "create" | "set"; path: string; data: Record<string, unknown>; merge?: boolean }[] = [];
      const tx = {
        get: async (ref: { path: string }) => {
          reads.set(ref.path, this.docs.get(ref.path)?.v ?? 0);
          await new Promise((r) => setTimeout(r, 1)); // lets concurrent transactions interleave
          return this.snap(ref.path);
        },
        create: (ref: { path: string }, data: Record<string, unknown>) => writes.push({ op: "create", path: ref.path, data }),
        set: (ref: { path: string }, data: Record<string, unknown>, opts?: { merge?: boolean }) =>
          writes.push({ op: "set", path: ref.path, data, merge: opts?.merge }),
      };
      const result = await fn(tx);

      const stale = [...reads].some(([path, v]) => (this.docs.get(path)?.v ?? 0) !== v);
      if (stale) continue;
      if (writes.some((w) => w.op === "create" && this.docs.has(w.path))) throw new Error("ALREADY_EXISTS");
      for (const w of writes) {
        const old = this.docs.get(w.path);
        this.docs.set(w.path, { v: (old?.v ?? 0) + 1, d: w.merge ? { ...old?.d, ...w.data } : { ...w.data } });
      }
      if (writes.length) this.commits++;
      return result;
    }
    throw new Error("too much contention");
  }

  asFirestore() {
    return this as unknown as Firestore;
  }
}