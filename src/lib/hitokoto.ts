/** 一言（移植自静态版 hitokoto.js）：多源串行 + 超时 + 结构归一化 */

import { APP_CONFIG } from "@/config";

export type HitokotoItem = { text: string; source: string; author: string; type: string };

const TYPE_MAP: Record<string, string> = {
  a: "动画", b: "漫画", c: "游戏", d: "文学", e: "原创",
  f: "来自网络", g: "其他", h: "影视", i: "诗词", j: "网易云",
  k: "哲学", l: "抖机灵",
};

const SOURCES =
  APP_CONFIG.HITOKOTO_SOURCES.length > 0
    ? APP_CONFIG.HITOKOTO_SOURCES
    : ["https://v1.hitokoto.cn/?c=d&c=k&c=i&encode=json"];

const TIMEOUT = 6000;

async function req(url: string): Promise<unknown> {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = setTimeout(() => ctrl?.abort(), TIMEOUT);
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: ctrl?.signal,
    });
    if (!res.ok) throw new Error(`http ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

/** 归一化：兼容官方 / apizero / 今日诗词 等返回结构 */
export function normalize(raw: unknown): HitokotoItem | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    return raw.trim() ? { text: raw.trim(), source: "", author: "", type: "d" } : null;
  }
  if (typeof raw !== "object") return null;

  const r = raw as Record<string, unknown>;
  if (typeof r.hitokoto === "string" && r.hitokoto.trim()) {
    return {
      text: r.hitokoto.trim(),
      source: str(r.from),
      author: str(r.from_who),
      type: str(r.type) || "d",
    };
  }

  const data = r.data as Record<string, unknown> | undefined;
  if (data && typeof data === "object") {
    if (typeof data.content === "string" && data.content.trim()) {
      return {
        text: data.content.trim(),
        source: str(data.title),
        author: str(data.author),
        type: str(data.type) || "d",
      };
    }
    const origin = data.origin as Record<string, unknown> | undefined;
    if (origin && typeof origin === "object") {
      const text = Array.isArray(data.content)
        ? (data.content as unknown[]).join("")
        : str(data.content);
      if (text) {
        const dynasty = str(origin.dynasty) ? `${str(origin.dynasty)}·` : "";
        return {
          text,
          source: str(origin.title),
          author: str(origin.author) ? dynasty + str(origin.author) : "",
          type: "i",
        };
      }
    }
  }

  // apizero 另一种结构：{ code, msg, data: string }
  if (typeof data === "string" && data.trim()) {
    return { text: data.trim(), source: "", author: "", type: "d" };
  }

  return null;
}

let lastCall = 0;
const GAP = 1200;

export function typeLabel(t: string): string {
  return TYPE_MAP[t] || "句子";
}

export async function fetchHitokoto(): Promise<HitokotoItem | null> {
  const wait = Math.max(0, GAP - (Date.now() - lastCall));
  lastCall = Date.now() + wait;
  if (wait) await new Promise((r) => setTimeout(r, wait));

  for (const url of SOURCES) {
    try {
      const item = normalize(await req(url));
      if (item && item.text) return item;
    } catch {
      // 换下一个源
    }
  }
  return null;
}
