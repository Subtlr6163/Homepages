import { useCallback, useEffect, useRef, useState } from "react";

import { WEATHER_CONFIG, forecast, locate, readCache, writeCache, type Spot, type WeatherData } from "@/lib/weather";

/** 天气：定位 → 缓存或请求；失败保留卡片并允许重试 */
export function useWeather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [failed, setFailed] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const running = useRef(false);

  const load = useCallback(async (force = false) => {
    if (running.current) return;
    running.current = true;
    try {
      const s = await locate();
      setSpot(s);
      const key = `lg:weather:${s.lat.toFixed(2)},${s.lon.toFixed(2)}`;
      let w = force ? null : readCache(key);
      if (!w) {
        w = await forecast(s.lat, s.lon);
        writeCache(key, w);
      }
      setData(w);
      setFailed(false);
      setUpdatedAt(new Date());
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
    }
  }, []);

  useEffect(() => {
    if (!WEATHER_CONFIG.enabled) return;
    const boot = setTimeout(() => void load(), 300);
    const period = Math.max(5, Number(WEATHER_CONFIG.refreshMinutes) || 15) * 60 * 1000;
    const timer = setInterval(() => {
      if (!document.hidden) void load();
    }, period);
    return () => {
      clearTimeout(boot);
      clearInterval(timer);
    };
  }, [load]);

  return { data, spot, failed, updatedAt, reload: () => void load(true), enabled: WEATHER_CONFIG.enabled };
}
