import type { BlockState, GateAnswerKind, JobState } from "@loop-desk/shared";

export const blockStateLabel: Record<BlockState, string> = {
  pending: "Wartend",
  in_progress: "Aktiv",
  review: "Review",
  done: "Fertig",
  blocked: "Blockiert",
};

export const jobStateLabel: Record<JobState, string> = {
  idle: "Leerlauf",
  running: "Läuft",
  ready: "Bereit",
  error: "Fehler",
  offline: "Offline",
};

export const gateKindLabel: Record<GateAnswerKind, string> = {
  ok: "ok",
  ok_but: "ok, aber",
  no: "nein",
};
