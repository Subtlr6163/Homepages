# Homepages（React 版）

静态版首页的 **React 19 + Vite 8 + Tailwind v4 + TypeScript** 重写。
功能与静态版一致，玻璃直接用上游 [liquid-glass](https://github.com/bilalgursen/liquid-glass) 的组件。

## 运行

```bash
cd app
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # 产物在 dist/
pnpm preview   # 预览构建结果
```

Node ≥ 20。`@ui-sdk/core` / `@ui-sdk/react` 是 beta 包，锁定在 `0.1.0-beta.13`（与上游组件匹配），不要单独升级。

## 用到了上游的什么

| 文件 | 用途 |
| --- | --- |
| `glass-card.tsx` | 六张卡片（资料 / 播放器 / 一言 / 天气 / 关于 / 站点） |
| `glass-button.tsx` | 播放控制、社交图标、站点链接、搜索、换一句 |
| `glass-layer.tsx` + `engine.ts` + `dom-snapshot.ts` | 玻璃层本体（WebGL2 折射引擎） |
| `glass-input.tsx`、`controls/` | 随包提供，当前页面未使用 |

> `src/components/liquid-glass/` 是上游原样拷贝（MIT）。只有下面"本地微调"里列的几行改过，其余不要动。

## 本地微调（与上游的差异）

1. **按钮不那么弹**：
   - 所有 `GlassButton` 传 `pull={false}`，去掉按住拖动时的"果冻拉伸"；
   - `glass-layer.tsx`：`PRESS_SCALE 1.08 → 1.05`、`HOVER_SCALE 1.04 → 1.02`、`HOVER_GROW 0.08 → 0.04`；
   - `engine.ts`：`SPRINGS.press` 从 `{ omega: 16, zeta: 0.6 }` 改成 `{ omega: 14, zeta: 0.9 }`（更慢、几乎不过冲）。
2. **页脚**：`Powered by LiquidGlass Homepages`（不带括号），链接到 `https://github.com/Subtlr6163/Homepages`（`src/config.ts` 的 `REPO_URL`）。
3. **滚动放在页面内部的容器里**（`#root > .scroller > .page`）：上游引擎给卡片背后拍快照，
   且只在"容器内滚动"时重新取景；窗口级滚动不会重拍。所以页面一滚，首屏之外的卡片
   （手机上的天气 / 关于 / 其他站点）就变成一块死黑的板子——`live`、`glass-measure`、
   把背景改成 absolute / body 背景都试过，无效。
   现在 `#root` 用 `position: fixed; inset: 0`（不用 `100vh`：真机上它按"最大视口"算，
   底部会永久压在浏览器工具栏下面，表现就是"滑不到底"），`.scroller` 负责滚动，
   背景放在 `.page` 上。这样手机和桌面、滚动前后都是同一套上游 WebGL 玻璃。
4. **背景是今天的必应每日壁纸**，已下载到 `public/assets/wallpaper.jpg`（同源），所以玻璃能真实折射它。
   换图就覆盖这个文件；直接引用远程 URL 不行——跨域图片不能被 WebGL 采样，卡片会变深色磨砂。

   刷新成当天的必应壁纸：

   ```bash
   # 1) 取今天的图片地址
   curl -s "https://cn.bing.com/HPImageArchive.aspx?format=js&idx=0&n=1&mkt=zh-CN"
   # 2) 把 images[0].url 拼上 https://cn.bing.com 下载，覆盖 wallpaper.jpg
   ```
5. **卡片观感**：`GlassMount` 的 `tint` / `blur`（默认 0.34 / 5）：

   ```tsx
   <GlassMount tint={0.34} blur={5} className="profile p-6">…</GlassMount>
   ```

## 功能对照

| 功能 | 状态 |
| --- | --- |
| 资料卡 / 社交图标 | ✅ |
| 播放器：点 ▶ 搜索并播放、暂停、上/下一首、进度拖动、搜索换歌 | ✅ 实测能拿到音频并播放 |
| 一言：多源、刷新、类型标签 | ✅ |
| 天气：定位优先、回退城市、3 天预报、缓存、失败重试 | ✅ |
| macOS 菜单栏 / iPhone 状态栏 | ✅ 苹果标、WiFi、电池用 `public/assets/macos/` 原图（16px / 14px / 24×11，状态栏 WiFi 26px） |
| 响应式（6 列 → 2 列 → 1 列） | ✅ |
| `prefers-reduced-motion` | ✅ 上游组件自带处理 |

## 结构

```
app/
├── index.html
├── src/
│   ├── main.tsx / App.tsx
│   ├── styles.css              # 页面排版（玻璃材质交给上游组件）
│   ├── config.ts               # 全部配置（接口、天气、背景、仓库地址）
│   ├── components/
│   │   ├── liquid-glass/       # 上游组件（原样，仅上面的常量微调）
│   │   ├── cards/              # 六张卡片
│   │   └── icons.tsx
│   ├── hooks/                  # usePlayer / useWeather / useHitokoto / useClock
│   └── lib/                    # meting / hitokoto / weather
└── public/assets/              # 头像、封面、壁纸、macOS 图标
```
