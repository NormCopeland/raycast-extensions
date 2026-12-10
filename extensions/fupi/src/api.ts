import { environment, getPreferenceValues } from "@raycast/api";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export const APP_URL = "https://app.fupi.to";
const API_URL = `${APP_URL}/v1`;

export type LinkStatus = "active" | "disabled" | "blocked";

export interface Link {
  id: string;
  short_url: string;
  domain: string;
  key: string;
  url: string;
  note: string | null;
  status: LinkStatus;
  clicks: number;
  created_at: string;
  last_clicked_at: string | null;
}

export interface Domain {
  id: string;
  hostname: string;
  kind: "system" | "custom";
  status: string;
}

export interface Count {
  value: string | null;
  count: number;
}

export interface Stats {
  days: number;
  daily: { day: string; clicks: number; scans: number }[];
  countries: Count[];
  devices: Count[];
  referrers: Count[];
  total: number;
  bots: number;
}

/** An error from the Fupi API, with its stable code (see /v1/openapi.json). */
export class FupiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "FupiError";
  }
}

async function request(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const { apiKey } = getPreferenceValues<Preferences>();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  if (res.ok) return res;

  let code = "server_error";
  let message = `Fupi answered ${res.status}.`;
  try {
    const body = (await res.json()) as {
      error?: { code?: string; message?: string };
    };
    code = body.error?.code ?? code;
    message = body.error?.message ?? message;
  } catch {
    // Not JSON; keep the generic message.
  }
  if (code === "unauthorized")
    message =
      "The API key is missing, wrong or revoked. Check it in the extension preferences.";
  throw new FupiError(code, message, res.status);
}

async function json<T>(path: string, init: RequestInit = {}): Promise<T> {
  return (await (await request(path, init)).json()) as T;
}

export interface CreateLinkInput {
  url: string;
  key?: string;
  domain?: string;
  note?: string;
}

export function createLink(input: CreateLinkInput): Promise<Link> {
  const body = Object.fromEntries(
    Object.entries(input).filter(([, v]) => v !== undefined && v !== ""),
  );
  // A fresh Idempotency-Key per attempt makes a retried request safe on the server.
  return json<Link>("/links", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Idempotency-Key": randomUUID() },
  });
}

export function listLinks(
  q: string,
  cursor?: string,
  limit = 50,
): Promise<{ data: Link[]; next_cursor: string | null }> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (q) params.set("q", q);
  if (cursor) params.set("cursor", cursor);
  return json(`/links?${params}`);
}

export type LinkUpdate = Partial<Pick<Link, "url" | "key" | "note">> & {
  status?: "active" | "disabled";
};

export function updateLink(id: string, changes: LinkUpdate): Promise<Link> {
  return json<Link>(`/links/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export async function deleteLink(id: string): Promise<void> {
  await request(`/links/${id}`, { method: "DELETE" });
}

export function getStats(id: string, days = 30): Promise<Stats> {
  return json<Stats>(`/links/${id}/stats?days=${days}`);
}

export function findLink(key: string, domain?: string): Promise<Link> {
  const params = new URLSearchParams({ key });
  if (domain) params.set("domain", domain);
  return json<Link>(`/links/lookup?${params}`);
}

/** The link's page in the Fupi web app. */
export const linkPage = (link: Pick<Link, "id">) =>
  `${APP_URL}/links/${link.id}`;

export async function listDomains(): Promise<Domain[]> {
  return (await json<{ data: Domain[] }>("/domains")).data;
}

export interface DnsRecord {
  type: "CNAME" | "TXT";
  name: string;
  value: string;
  purpose: "route" | "ownership";
}

export interface CustomDomain {
  id: string;
  hostname: string;
  kind: "custom";
  status: "pending" | "active" | "blocked";
  stage: "dns" | "certificate" | "active" | "blocked";
  dns_records: DnsRecord[];
  root_url: string | null;
  check_error: string | null;
  checked_at: string | null;
  verified_at: string | null;
  created_at: string;
  active_links: number;
}

export function getDomain(id: string): Promise<CustomDomain> {
  return json<CustomDomain>(`/domains/${id}`);
}

export function addDomain(hostname: string): Promise<CustomDomain> {
  return json<CustomDomain>("/domains", {
    method: "POST",
    body: JSON.stringify({ hostname }),
  });
}

export function checkDomain(id: string): Promise<CustomDomain> {
  return json<CustomDomain>(`/domains/${id}/check`, { method: "POST" });
}

export function setDomainRoot(
  id: string,
  rootUrl: string | null,
): Promise<CustomDomain> {
  return json<CustomDomain>(`/domains/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ root_url: rootUrl }),
  });
}

export function removeDomain(
  id: string,
): Promise<{ removed: boolean; links_disabled: number }> {
  return json(`/domains/${id}`, { method: "DELETE" });
}

/** Saves the link's QR code as a PNG in the extension's support folder and returns the file path. */
export async function downloadQr(link: Link, size = 512): Promise<string> {
  const res = await request(`/links/${link.id}/qr?format=png&size=${size}`);
  const file = join(
    environment.supportPath,
    `qr-${link.domain}-${link.key}.png`,
  );
  await mkdir(environment.supportPath, { recursive: true });
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

/** The first http or https address in the text, if any. */
export function findUrl(text: string | undefined): string | undefined {
  const m = text?.trim().match(/https?:\/\/[^\s<>"']+/i);
  return m?.[0];
}
