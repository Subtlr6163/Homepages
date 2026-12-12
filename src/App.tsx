import { AboutCard } from "@/components/cards/AboutCard";
import { HitokotoCard } from "@/components/cards/HitokotoCard";
import { PlayerCard } from "@/components/cards/PlayerCard";
import { ProfileCard } from "@/components/cards/ProfileCard";
import { SitesCard } from "@/components/cards/SitesCard";
import { WeatherCard } from "@/components/cards/WeatherCard";
import { APP_CONFIG } from "@/config";
import { useClock } from "@/hooks/useClock";
import { clock } from "@/lib/weather";

/**
 * macOS 菜单栏 / iPhone 状态栏
 * 图标直接用 assets/macos/ 里的原图（苹果标、WiFi、电池），尺寸和静态版一致：
 * 苹果标 16px 高、菜单栏 WiFi 14px 高、电池 24×11、状态栏 WiFi 26px 宽、状态栏电池 22×11。
 */

function BatteryIcon({ width = 24, height = 11 }: { width?: number; height?: number }) {
  return (
    <svg className="menubar-icon-svg" viewBox="0 0 25 12" width={width} height={height} fill="currentColor" aria-hidden>
      <rect x="0.5" y="0.5" width="21" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="1" />
      <rect x="2" y="2" width="18" height="8" rx="1.5" />
      <path d="M23.5 4v4c1 0 1.5-.7 1.5-2s-.5-2-1.5-2z" />
    </svg>
  );
}

function SignalIcon() {
  return (
    <svg viewBox="0 0 20 12" width="18" height="11" fill="currentColor" aria-hidden>
      <rect x="0" y="8" width="3.2" height="4" rx="0.6" />
      <rect x="4.6" y="6" width="3.2" height="6" rx="0.6" />
      <rect x="9.2" y="3.5" width="3.2" height="8.5" rx="0.6" />
      <rect x="13.8" y="1" width="3.2" height="11" rx="0.6" />
    </svg>
  );
}

function Menubar({ time }: { time: string }) {
  return (
    <nav className="mac-menubar">
      <div className="menubar-left">
        <img className="apple-logo" src="/assets/macos/apple.png" alt="" />
        <span className="menubar-app">访达</span>
        <span>文件</span>
        <span>编辑</span>
        <span>显示</span>
        <span>窗口</span>
        <span>帮助</span>
      </div>
      <div className="menubar-right">
        <img className="menubar-icon-img" src="/assets/macos/wifi-white.png" alt="" />
        <BatteryIcon width={24} height={11} />
        <span id="menubarTime">{time}</span>
      </div>
    </nav>
  );
}

function StatusBar({ time }: { time: string }) {
  return (
    <div className="ios-statusbar">
      <span className="sb-time">{time}</span>
      <div className="dynamic-island" />
      <div className="sb-right">
        <SignalIcon />
        <img className="sb-wifi" src="/assets/macos/wifi-white.png" alt="" />
        <svg viewBox="0 0 25 12" width="22" height="11" fill="currentColor" aria-hidden>
          <rect x="0.5" y="0.5" width="21" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="1" />
          <rect x="2" y="2" width="18" height="8" rx="1.5" />
          <path d="M23.5 4v4c1 0 1.5-.7 1.5-2s-.5-2-1.5-2z" />
        </svg>
      </div>
    </div>
  );
}

export default function App() {
  const now = useClock();
  const time = clock(now);

  return (
    <>
      <Menubar time={time} />
      <StatusBar time={time} />

      <div className="scroller">
        <div
          className="page"
          style={
            APP_CONFIG.BACKGROUND_IMAGE
              ? {
                  backgroundImage: `linear-gradient(rgba(6, 8, 14, 0.3), rgba(6, 8, 14, 0.3)), url("${APP_CONFIG.BACKGROUND_IMAGE}")`,
                }
              : undefined
          }
        >
          <div className="bg-blob bg-blob--a" />
          <div className="bg-blob bg-blob--b" />

          <main className="bento">
        <ProfileCard />
        <PlayerCard />
        <HitokotoCard />
        <WeatherCard />
        <AboutCard />
        <SitesCard />
          </main>

          <footer className="footer">
            <span>
              Powered by{" "}
              <a href={APP_CONFIG.REPO_URL} target="_blank" rel="noopener noreferrer">
                LiquidGlass Homepages
              </a>
            </span>
          </footer>
        </div>
      </div>
    </>
  );
}
