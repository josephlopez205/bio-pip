import type { WebR } from "webr";
import { create } from "zustand";
import { evaluate } from "./evaluate";
import type { RRequest, RResult } from "./types";

/** R has this long to answer before we assume it's stuck in a loop. */
const PATIENCE_MS = 10_000;
/** Waking R means downloading it, so after this the page offers another way. */
const WAKE_MS = 120_000;
const CONSENT = "pip-bio-garden:r-ok";

type Status = "asleep" | "waking" | "awake" | "failed";

/** Whether real R is running on this page yet. */
export const useRStatus = create<{ status: Status }>(() => ({ status: "asleep" }));
const setStatus = (status: Status) => useRStatus.setState({ status });

let waking: Promise<WebR> | null = null;
let queue: Promise<unknown> = Promise.resolve();

/** The student agreed to the download on an earlier visit, so don't ask again. */
export function mayWakeR(): boolean {
  try {
    return localStorage.getItem(CONSENT) === "yes";
  } catch {
    return false;
  }
}

function within<T>(ms: number, work: Promise<T>, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const tooLate = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([work, tooLate]).finally(() => clearTimeout(timer));
}

/** Download and start R. Safe to call again: there's only ever one. */
export function wakeR(): Promise<WebR> {
  if (waking) return waking;
  setStatus("waking");
  try {
    localStorage.setItem(CONSENT, "yes");
  } catch {
    // Private windows may refuse. It only means asking again next time.
  }
  let webR: WebR | undefined;
  const start = async () => {
    // Loaded only here, so lessons without R never download it.
    const { WebR, ChannelType } = await import("webr");
    // This channel needs no special server headers. Its cost: a stuck R can't be interrupted, only restarted.
    webR = new WebR({ interactive: false, channelType: ChannelType.PostMessage });
    await webR.init();
    return webR;
  };
  waking = within(WAKE_MS, start(), "R took too long to load.").then(
    (r) => {
      setStatus("awake");
      return r;
    },
    (e) => {
      webR?.close();
      waking = null;
      setStatus("failed");
      throw e;
    }
  );
  return waking;
}

/** R didn't answer in time and had to be restarted. */
export class RStuck extends Error {}

/** Run some code. Lines wait their turn, because R does one thing at a time. */
export function runR(request: RRequest): Promise<RResult> {
  const job = queue.then(async () => {
    const webR = await wakeR();
    try {
      return await within(PATIENCE_MS, evaluate(webR, request), "stuck");
    } catch (e) {
      if (!(e instanceof Error && e.message === "stuck")) throw e;
      webR.close();
      waking = null;
      void wakeR().catch(() => {});
      throw new RStuck();
    }
  });
  queue = job.catch(() => {});
  return job;
}
