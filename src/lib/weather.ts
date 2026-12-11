/**
 * 天气（移植自静态版 weather.js）：Open-Meteo，免 Key。
 * 定位优先，失败回退配置城市；带 localStorage 缓存。
 */

import { APP_CONFIG, type WeatherConfig } from "@/config";

export type Spot = { lat: number; lon: number; label: string };

export type WeatherData = {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
};

const C: WeatherConfig = APP_CONFIG.WEATHER;

type IconName = "sun" | "partly" | "cloud" | "fog" | "drizzle" | "rain" | "snow" | "storm";

export const ICON_PATHS: Record<IconName, string> = {
  sun:
    '<circle cx="12" cy="12" r="4.2"/>' +
    '<path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1' +
    'M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5"/>',
  partly:
    '<circle cx="8.6" cy="8.2" r="3"/>' +
    '<path d="M8.6 2.9v1.6M2.9 8.2h1.6M4.7 4.3l1.1 1.1M12.5 4.3l-1.1 1.1"/>' +
    '<path d="M10 20h8.3a2.9 2.9 0 0 0 .3-5.8 4.2 4.2 0 0 0-8-1.1A3.35 3.35 0 0 0 10 20Z"/>',
  cloud: '<path d="M7 18.5h9.2a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-9-1.2A3.7 3.7 0 0 0 7 18.5Z"/>',
  fog: '<path d="M4.5 8.5h15M3.5 12h17M5.5 15.5h13M7 19h10"/>',
  drizzle:
    '<path d="M7 16.2h9.2a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-9-1.2A3.7 3.7 0 0 0 7 16.2Z"/>' +
    '<path d="M9 19v1.6M13 19v1.6M17 19v1.6"/>',
  rain:
    '<path d="M7 16.2h9.2a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-9-1.2A3.7 3.7 0 0 0 7 16.2Z"/>' +
    '<path d="M8.6 18.8l-.8 2M12.6 18.8l-.8 2M16.6 18.8l-.8 2"/>',
  snow:
    '<path d="M7 15.6h9.2a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-9-1.2A3.7 3.7 0 0 0 7 15.6Z"/>' +
    '<path d="M9 18.4v2M8 19.4h2M15 18.4v2M14 19.4h2"/>',
  storm:
    '<path d="M7 15.4h9.2a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-9-1.2A3.7 3.7 0 0 0 7 15.4Z"/>' +
    '<path d="M13 18l-2.2 3.4h2.6L12 24"/>',
};

export function describe(code: number | undefined): { label: string; icon: IconName } {
  if (code === 0) return { label: "晴", icon: "sun" };
  if (code === 1) return { label: "晴间多云", icon: "partly" };
  if (code === 2) return { label: "多云", icon: "partly" };
  if (code === 3) return { label: "阴", icon: "cloud" };
  if (code === 45 || code === 48) return { label: "雾", icon: "fog" };
  if (code !== undefined && code >= 51 && code <= 57) return { label: "毛毛雨", icon: "drizzle" };
  if (code !== undefined && code >= 61 && code <= 67) return { label: "雨", icon: "rain" };
  if (code !== undefined && code >= 71 && code <= 77) return { label: "雪", icon: "snow" };
  if (code !== undefined && code >= 80 && code <= 82) return { label: "阵雨", icon: "rain" };
  if (code !== undefined && code >= 85 && code <= 86) return { label: "阵雪", icon: "snow" };
  if (code !== undefined && code >= 95) return { label: "雷阵雨", icon: "storm" };
  return { label: "未知", icon: "cloud" };
}

export function weatherIcon(name: IconName, size = 24): string {
  return (
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" ` +
    `stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name]}</svg>`
  );
}

async function fetchJSON(url: string, ms = 10000): Promise<unknown> {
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

async function geocode(city: string): Promise<Spot> {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(city) +
    "&count=1&language=zh&format=json";
  const data = (await fetchJSON(url, 9000)) as {
    results?: Array<{ latitude: number; longitude: number; name?: string }>;
  };
  const r = data.results?.[0];
  if (!r) throw new Error(`找不到城市「${city}」`);
  return { lat: r.latitude, lon: r.longitude, label: r.name || city };
}

export function locate(): Promise<Spot> {
  if (C.latitude != null && C.longitude != null) {
    return Promise.resolve({ lat: C.latitude, lon: C.longitude, label: C.city || "当前位置" });
  }
  if (!C.useGeolocation || !navigator.geolocation) {
    return C.city ? geocode(C.city) : Promise.reject(new Error("没有配置城市"));
  }
  return new Promise<Spot>((resolve, reject) => {
    let settled = false;
    const fallback = () => {
      if (!C.city) {
        reject(new Error("定位失败，且没有配置城市"));
        return;
      }
      geocode(C.city).then(resolve, reject);
    };
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      fallback();
    }, C.geolocationTimeout);
    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, label: "当前位置" });
        },
        () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          fallback();
        },
        { timeout: C.geolocationTimeout, maximumAge: 10 * 60 * 1000, enableHighAccuracy: false },
      );
    } catch {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        fallback();
      }
    }
  });
}

export function forecast(lat: number, lon: number): Promise<WeatherData> {
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    lat.toFixed(3) +
    "&longitude=" +
    lon.toFixed(3) +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
    "&timezone=auto&forecast_days=3&wind_speed_unit=kmh&temperature_unit=celsius";
  return fetchJSON(url, 10000) as Promise<WeatherData>;
}

export function readCache(key: string): WeatherData | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const obj = JSON.parse(raw) as { t?: number; data?: WeatherData };
    if (!obj?.t) return null;
    if (Date.now() - obj.t > C.refreshMinutes * 60 * 1000) return null;
    return obj.data ?? null;
  } catch {
    return null;
  }
}

export function writeCache(key: string, data: WeatherData) {
  try {
    localStorage.setItem(key, JSON.stringify({ t: Date.now(), data }));
  } catch {
    /* 隐私模式下忽略 */
  }
}

export function weekday(iso: string, i: number): string {
  if (i === 0) return "今天";
  if (i === 1) return "明天";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return "";
  return "周" + "日一二三四五六".charAt(d.getDay());
}

export function clock(d = new Date()): string {
  const p = (n: number) => (n < 10 ? "0" + n : "" + n);
  return p(d.getHours()) + ":" + p(d.getMinutes());
}

export const WEATHER_CONFIG = C;
