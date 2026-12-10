"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { getMyUsername } from "./account";
import { auth, isConfigured } from "./firebase";

export type AccountState =
  | { status: "loading" }
  | { status: "out" }
  | { status: "error" }
  | { status: "ready"; email: string | null; username: string | null };

/** Who is signed in, and which username they own. Used to protect pages. */
export function useAccount(): AccountState {
  const [state, setState] = useState<AccountState>({ status: "loading" });

  useEffect(() => {
    if (!isConfigured) { setState({ status: "out" }); return; }
    let live = true;
    const stop = onAuthStateChanged(auth(), async (user) => {
      if (!user) return live && setState({ status: "out" });
      try {
        const username = await getMyUsername();
        if (live) setState({ status: "ready", email: user.email, username });
      } catch {
        if (live) setState({ status: "error" });
      }
    });
    return () => { live = false; stop(); };
  }, []);

  return state;
}