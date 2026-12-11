/** 内联图标（不引入图标库，保持零额外依赖）
 *
 * 尺寸用内联 style 固定：上游 GlassButton 会给按钮里的 svg 套 `[&_svg]:size-4`，
 * 内联样式优先级更高，这样图标不会被按钮的 size 缩成 16px。
 */

import type { ReactNode } from "react";

type P = { className?: string; size?: number };

function Svg({
  size = 18,
  className,
  viewBox = "0 0 24 24",
  fill = "currentColor",
  stroke,
  children,
}: {
  size?: number;
  className?: string;
  viewBox?: string;
  fill?: string;
  stroke?: string;
  children: ReactNode;
}) {
  return (
    <svg
      className={className}
      viewBox={viewBox}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      fill={fill}
      stroke={stroke}
      aria-hidden
    >
      {children}
    </svg>
  );
}

const strokeProps = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const };

export function GithubIcon({ className, size }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-1.92c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .3.2.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </Svg>
  );
}

export function XIcon({ className, size }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M18.244 2H21l-6.52 7.45L22.5 22h-6.77l-4.79-6.27L4.8 22H2.04l6.99-7.99L1.5 2h6.92l4.33 5.72L18.24 2Zm-1.19 18.2h1.5L7.04 3.7H5.4l11.66 16.5Z" />
    </Svg>
  );
}

export function BilibiliIcon({ className, size }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M17.8 4H6.2A2.2 2.2 0 0 0 4 6.2v8.6A2.2 2.2 0 0 0 6.2 17h2.6l.5 2.5h4.4L13.2 17h4.6a2.2 2.2 0 0 0 2.2-2.2V6.2A2.2 2.2 0 0 0 17.8 4ZM10.5 15.4H9v-6h1.5v6Zm4 0h-1.5v-6H14v6Z" />
    </Svg>
  );
}

export function MailIcon({ className, size }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5v-11Zm2.7-.5 7.3 5.5 7.3-5.5H4.7ZM20 8.3l-7.5 5.6a1 1 0 0 1-1.2 0L4 8.3V17.5c0 .3.2.5.5.5h15a.5.5 0 0 0 .5-.5V8.3Z" />
    </Svg>
  );
}

export function PlayIcon({ className, size = 22 }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M8 5.5v13l11-6.5z" />
    </Svg>
  );
}

export function PauseIcon({ className, size = 22 }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
    </Svg>
  );
}

export function PrevIcon({ className, size = 18 }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M6 5h2v14H6zM9.5 12l9-6v12z" />
    </Svg>
  );
}

export function NextIcon({ className, size = 18 }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M16 5h2v14h-2zM5 5l9 7-9 7z" />
    </Svg>
  );
}

export function SearchIcon({ className, size = 16 }: P) {
  return (
    <Svg size={size} className={className} fill="none" stroke="currentColor">
      <g {...strokeProps}>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </g>
    </Svg>
  );
}

export function RefreshIcon({ className, size = 15 }: P) {
  return (
    <Svg size={size} className={className} fill="none" stroke="currentColor">
      <g {...strokeProps}>
        <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
        <path d="M3 21v-5h5" />
      </g>
    </Svg>
  );
}

export function AppleIcon({ className, size = 15 }: P) {
  return (
    <Svg size={size} className={className}>
      <path d="M16.4 12.7c0-2 1.6-3 1.7-3.1-1-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.4 2 2.4 2 1 0 1.3-.6 2.5-.6s1.5.6 2.5.6 1.7-1 2.3-2c.7-1.1 1-2.1 1-2.2-.1 0-2.1-.8-2.1-3.1ZM14.5 6.4c.5-.6.9-1.5.8-2.4-.8 0-1.8.5-2.4 1.2-.5.6-.9 1.5-.8 2.3.9.1 1.8-.5 2.4-1.1Z" />
    </Svg>
  );
}
