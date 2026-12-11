import GlassButton from "@/components/liquid-glass/glass-button";
import GlassCard from "@/components/liquid-glass/glass-card";
import { RefreshIcon } from "@/components/icons";
import { useHitokoto } from "@/hooks/useHitokoto";
import { typeLabel } from "@/lib/hitokoto";

export function HitokotoCard() {
  const { item, loading, failed, reload } = useHitokoto();

  const text = item?.text ?? (loading ? "正在寻找一句能打动你的话…" : "暂时没有加载到句子");
  const tag = item ? typeLabel(item.type) : loading ? "加载中" : "失败";
  const from = [item?.author, item?.source].filter(Boolean).join(" · ");

  return (
    <GlassCard tint={0.55} blur={3} className="hitokoto p-6">
      <div className="h-head">
        <span className="dot" />
        <span>一言</span>
        <span className="tag">{tag}</span>
      </div>
      <p className="h-text">{text}</p>
      <div className="h-foot">
        <span className="from">{failed ? "点右上角换一句" : from}</span>
        <GlassButton
          size="sm"
          pull={false}
          className="w-9 !px-0"
          aria-label="换一句"
          icon={<RefreshIcon />}
          onClick={() => void reload()}
          disabled={loading}
        />
      </div>
    </GlassCard>
  );
}
