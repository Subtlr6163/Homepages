import GlassCard from "@/components/liquid-glass/glass-card";
import { useWeather } from "@/hooks/useWeather";
import {
  WEATHER_CONFIG,
  clock,
  describe,
  weatherIcon,
  weekday,
  type WeatherData,
} from "@/lib/weather";

export function WeatherCard() {
  const { data, spot, failed, updatedAt, reload } = useWeather();

  const current = (data ?? ({} as WeatherData)).current;
  const daily = (data ?? ({} as WeatherData)).daily;
  const now = describe(current?.weather_code);

  const city = spot?.label ?? (failed ? WEATHER_CONFIG.city : "定位中…");
  const temp = failed || current?.temperature_2m == null ? "--" : Math.round(current.temperature_2m);
  const desc = failed ? "天气暂不可用" : now.label;
  const range =
    !failed && daily?.temperature_2m_max?.[0] != null
      ? `${Math.round(daily.temperature_2m_max[0])}° / ${Math.round(daily.temperature_2m_min![0])}°`
      : "—";

  const days = (daily?.time ?? []).slice(0, 3).map((iso, i) => {
    const w = describe(daily?.weather_code?.[i]);
    return {
      key: iso,
      label: weekday(iso, i),
      icon: w.icon,
      high: daily?.temperature_2m_max?.[i],
    };
  });

  return (
    <GlassCard tint={0.55} blur={3} className="weather p-6">
      <div className="w-top">
        <span className="w-city">{city}</span>
        <button type="button" className="w-updated" onClick={reload} title="点击刷新">
          {failed ? "点击重试" : updatedAt ? `${clock(updatedAt)} 更新` : "加载中…"}
        </button>
      </div>

      <div className="w-body">
        <div className="w-now">
          <div className="w-glyph" dangerouslySetInnerHTML={{ __html: weatherIcon(now.icon, 62) }} />
          <div className="w-temp">
            <span>{temp}</span>
            <sup>°</sup>
          </div>
          <div className="w-desc">
            <b>{desc}</b>
            <span>{range}</span>
          </div>
        </div>

        <div className="w-days">
          {days.map((d) => (
            <div key={d.key} className="w-day">
              <span dangerouslySetInnerHTML={{ __html: weatherIcon(d.icon, 22) }} />
              <b>{d.high != null ? `${Math.round(d.high)}°` : "—"}</b>
              <span>{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <ul className="w-meta">
        <li>
          湿度<b>{failed || current?.relative_humidity_2m == null ? "--" : `${Math.round(current.relative_humidity_2m)}%`}</b>
        </li>
        <li>
          体感<b>{failed || current?.apparent_temperature == null ? "--" : `${Math.round(current.apparent_temperature)}°`}</b>
        </li>
        <li>
          风速
          <b>
            {failed || current?.wind_speed_10m == null ? "--" : `${Math.round(current.wind_speed_10m)} km/h`}
          </b>
        </li>
      </ul>
    </GlassCard>
  );
}
