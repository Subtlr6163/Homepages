import GlassButton from "@/components/liquid-glass/glass-button";
import GlassCard from "@/components/liquid-glass/glass-card";
import { BilibiliIcon, GithubIcon, MailIcon, XIcon } from "@/components/icons";

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/Subtlr6163", Icon: GithubIcon },
  { label: "Twitter / X", href: "https://x.com/Subtlr6163", Icon: XIcon },
  { label: "Bilibili", href: "https://b23.tv/5z6NiOl", Icon: BilibiliIcon },
  { label: "Email", href: "mailto:MEMZ456@OUTLOOK.COM", Icon: MailIcon },
];

export function ProfileCard() {
  return (
    <GlassCard tint={0.55} blur={3} className="profile p-6">
      <div className="avatar-ring">
        <img className="avatar" src="/assets/avatar.gif" alt="avatar" />
      </div>
      <h1 className="name">Subtlr</h1>
      <p className="bio">Developer · 喜欢游戏和音乐</p>
      <div className="socials">
        {SOCIALS.map(({ label, href, Icon }) => (
          <GlassButton
            key={label}
            asChild
            size="md"
            pull={false}
            className="w-10 !px-0"
            aria-label={label}
          >
            <a
              href={href}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
            >
              <Icon />
            </a>
          </GlassButton>
        ))}
      </div>
    </GlassCard>
  );
}
