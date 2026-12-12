import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import GlassCard from "@/components/liquid-glass/glass-card";

/**
 * 卡片玻璃的挂载策略。
 *
 * 上游引擎会在首帧给卡片背后拍一张快照当纹理。如果卡片当时不在视口里
 * （手机上首屏之外的天气 / 关于 / 其他站点），拍到的是空画面，之后不会重拍
 * ——`live` 和 `glass-measure` 都无效，卡片就成了一块死黑的板子。
 *
 * 所以：
 *   - 宽屏（≥900px）：页面基本一屏放得下，继续用上游 GlassCard；
 *   - 窄屏：卡片全部改用 CSS 磨砂（`.glass-fallback`），背景永远是对的，
 *     观感与上游的深色玻璃很接近，也省掉每张卡一个 WebGL 上下文。
 */

const NARROW = "(max-width: 899px)";

function useNarrow() {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(NARROW).matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return narrow;
}

export function GlassMount({
  className,
  children,
  tint = 0.34,
  blur = 5,
}: {
  className?: string;
  children: ReactNode;
  tint?: number;
  blur?: number;
}) {
  const narrow = useNarrow();
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  const visibleEnough = () => {
    const el = ref.current;
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.height <= 0) return false;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const shown = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    return shown / r.height >= 0.5;
  };

  // 窄屏不用 WebGL，直接 CSS 磨砂
  const cssOnly = narrow;

  // 首帧前判断，首屏内的卡片直接出玻璃，不闪
  useLayoutEffect(() => {
    if (cssOnly) return;
    if (visibleEnough()) setShow(true);
  }, [cssOnly]);

  useEffect(() => {
    if (cssOnly || show) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      if (visibleEnough()) setShow(true);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    check();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [cssOnly, show]);

  if (cssOnly) {
    return (
      <div className={`${className ?? ""} glass-fallback`} style={{ borderRadius: 28 }}>
        {children}
      </div>
    );
  }

  if (show) {
    return (
      <GlassCard tint={tint} blur={blur} className={className}>
        {children}
      </GlassCard>
    );
  }

  return (
    <div ref={ref} className={className} style={{ visibility: "hidden" }} aria-hidden>
      {children}
    </div>
  );
}
