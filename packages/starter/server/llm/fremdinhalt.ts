// Fremdinhalt ist Daten, nie Anweisung. Zufalls-ID-Umschlag (Port aus kontorist modelle.py).
import { randomBytes } from "node:crypto";

const INVISIBLE = /[​-‏‪-‮⁠-⁤﻿]/g;

export function newEnvelopeId(): string {
  return randomBytes(8).toString("hex");
}

function makeVisible(text: string): string {
  return text.replace(
    INVISIBLE,
    (c) => `<U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}>`,
  );
}

// Fremdtext darf den Umschlag weder schließen noch einen eigenen öffnen.
function neutralize(text: string): string {
  return makeVisible(text).replace(/<(\/?)fremdinhalt/gi, "&lt;$1fremdinhalt");
}

function attr(value: string): string {
  return value.replace(/[^\w .:@/-]/g, "_").slice(0, 80);
}

export function wrapUntrusted(text: string, source?: string, id: string = newEnvelopeId()): string {
  const src = source ? ` quelle="${attr(source)}"` : "";
  return `<fremdinhalt id="${id}"${src}>\n${neutralize(text)}\n</fremdinhalt id="${id}">`;
}

// Für Aufzeichnungsschlüssel: die zufällige ID darf den Hash nicht verändern.
export function stripEnvelopeIds(text: string): string {
  // Auch im JSON-String (maskierte Anführungszeichen: id=\"…\") erkennen.
  return text.replace(/<(\/?)fremdinhalt id=(\\?)"[0-9a-f]+/g, '<$1fremdinhalt id=$2"X');
}
