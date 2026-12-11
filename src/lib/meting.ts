/**
 * Meting API 适配层（移植自静态版 api.js）
 * 超时 + 多源回退 + 失败不静默。
 */

import { APP_CONFIG } from "@/config";

export type MetingSong = {
  id: string;
  name: string;
  artist: string;
  cover: string;
  url: string;
};

const BASES = Array.from(
  new Set(
    [APP_CONFIG.API_BASE, ...APP_CONFIG.API_SOURCES, "https://meting.spr-aachen.com/api"]
      .filter(Boolean)
      .map((b) => b.replace(/\/+$/, "")),
  ),
);

const TIMEOUT = APP_CONFIG.API_TIMEOUT;

function buildUrl(base: string, server: string, type: string, id: string) {
  const sep = base.includes("?") ? "&" : "?";
  return (
    base +
    sep +
    `server=${encodeURIComponent(server)}&type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`
  );
}

async function fetchJSON(url: string, ms = TIMEOUT): Promise<unknown> {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = setTimeout(() => ctrl?.abort(), ms);
  try {
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function request(server: string, type: string, id: string): Promise<unknown> {
  const errors: string[] = [];
  for (const base of BASES) {
    try {
      return await fetchJSON(buildUrl(base, server, type, id));
    } catch (e) {
      errors.push(`${base.replace(/^https?:\/\//, "")}：${(e as Error).message || "失败"}`);
    }
  }
  const err = new Error(errors[0] ?? "接口不可用");
  (err as Error & { network?: boolean }).network = true;
  throw err;
}

function parseList(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  const d = data as Record<string, unknown> | null;
  if (d && Array.isArray(d.songs)) return d.songs as unknown[];
  const result = d?.result as Record<string, unknown> | undefined;
  if (result && Array.isArray(result.songs)) return result.songs as unknown[];
  if (d && typeof d === "object") return [d];
  return [];
}

export function pickSong(item: unknown): MetingSong | null {
  if (!item || typeof item !== "object") return null;
  const o = item as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    id: String(o.id ?? o.songid ?? ""),
    name: str(o.name) || str(o.title) || str(o.songname),
    artist: str(o.artist) || str(o.author) || str(o.singer),
    cover: str(o.pic) || str(o.cover) || str(o.picture),
    url: str(o.url) || str(o.src),
  };
}

export async function search(keyword: string): Promise<MetingSong[]> {
  if (!keyword) return [];
  const data = await request("netease", "search", keyword);
  return parseList(data)
    .map(pickSong)
    .filter((s): s is MetingSong => !!s && !!s.name);
}

export async function songUrl(id: string): Promise<string> {
  try {
    const data = (await request("netease", "url", id)) as
      | Array<{ url?: string }>
      | { url?: string }
      | null;
    if (Array.isArray(data)) return data[0]?.url ?? "";
    return data?.url ?? "";
  } catch {
    return "";
  }
}

export const MetingAPI = { search, songUrl, bases: BASES, timeout: TIMEOUT };
