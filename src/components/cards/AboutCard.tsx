import GlassCard from "@/components/liquid-glass/glass-card";

export function AboutCard() {
  return (
    <GlassCard tint={0.55} blur={3} className="about p-6">
      <h3 className="section-title">关于我</h3>
      <p>喜欢游戏、音乐和极简设计。</p>
    </GlassCard>
  );
}
