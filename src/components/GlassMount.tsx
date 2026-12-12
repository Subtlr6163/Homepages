import type { ReactNode } from "react";

import GlassCard from "@/components/liquid-glass/glass-card";

/**
 * 卡片玻璃的统一入口（只负责默认的 tint / blur）。
 *
 * 之前为了绕开"首屏之外的卡片抓不到背景"加了窄屏 CSS 兜底，
 * 根因其实在上游 `dom-snapshot.ts` 对 `background-attachment: fixed` 的处理：
 * 截图时没把页面滚动偏移算进去，页面一滚动就截不到背景。
 * 那行已经修好（见该文件），所以桌面和手机都直接用上游 GlassCard。
 */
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
  return (
    <GlassCard tint={tint} blur={blur} className={className}>
      {children}
    </GlassCard>
  );
}
