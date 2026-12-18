/**
 * Vite connect middleware: POST /api/mazed/brief
 * Runs in Node so MAZED_API_KEY stays out of the browser bundle.
 */

import type { IncomingMessage, ServerResponse } from "node:http";
import { intakeBriefFromMazed } from "../../../integrations/mazed/index.ts";


function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

export async function handleMazedBriefApi(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  try {
    const raw = await readBody(req);
    let text = "";
    let transcript = "";
    if (raw.trim()) {
      const parsed = JSON.parse(raw) as {
        text?: unknown;
        transcript?: unknown;
      };
      text = typeof parsed.text === "string" ? parsed.text : "";
      transcript =
        typeof parsed.transcript === "string" ? parsed.transcript : "";
    }

    const result = await intakeBriefFromMazed({ text, transcript });
    sendJson(res, 200, result);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    sendJson(res, 502, {
      error: "Mazed intake failed",
      detail: message,
    });
  }
}
