import { Effect } from "effect";
import {
  TRUTH_COUNTER_SEND_MS,
  TRUTH_COUNTER_SINK_NAME,
  type TruthCounterBindings,
  truthCounterDay,
  truthCounterSink,
} from "./truth-counters";

const OBJECT_CALL_LIMIT = "5 seconds";

const pending: { readonly counts: Map<string, number>; since: number | null } = {
  counts: new Map(),
  since: null,
};

export function countObjectCall(
  bindings: TruthCounterBindings,
  object: "AccountLive" | "HostState",
  method: string,
  now: number,
): Promise<void> | null {
  if (!truthCounterSink(bindings)) return null;
  const kind = `object.${object}.${method}`;
  pending.counts.set(kind, (pending.counts.get(kind) ?? 0) + 1);
  if (pending.since === null) pending.since = now;
  if (now - pending.since < TRUTH_COUNTER_SEND_MS) return null;
  return Effect.runPromise(sendObjectCalls(bindings, now));
}

function sendObjectCalls(bindings: TruthCounterBindings, now: number): Effect.Effect<void> {
  const sink = truthCounterSink(bindings);
  if (!sink || pending.counts.size === 0) return Effect.void;
  const counts = Object.fromEntries(pending.counts);
  pending.counts.clear();
  pending.since = now;
  return Effect.tryPromise(() =>
    sink.get(sink.idFromName(TRUTH_COUNTER_SINK_NAME)).add("host", truthCounterDay(now), counts),
  ).pipe(Effect.timeout(OBJECT_CALL_LIMIT), Effect.ignore);
}
