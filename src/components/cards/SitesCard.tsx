import GlassButton from "@/components/liquid-glass/glass-button";
import GlassCard from "@/components/liquid-glass/glass-card";

const LINKS = [
  { label: "📝 博客", href: "https://blog.upsetqaq.com.cn" },
  { label: "🎵 音乐", href: "https://music.upsetqaq.com.cn" },
];

export function SitesCard() {
  return (
    <GlassCard tint={0.55} blur={3} className="sites p-6">
      <h3 className="section-title">其他站点</h3>
      <ul>
        {LINKS.map((l) => (
          <li key={l.href}>
            <GlassButton asChild size="md" pull={false} className="w-full">
              <a href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
              </a>
            </GlassButton>
          </li>
        ))}
        <li>
          <GlassButton size="md" pull={false} className="w-full" disabled>
            敬请期待
          </GlassButton>
        </li>
      </ul>
    </GlassCard>
  );
}
