# Homepages（React 版）

静态版首页的 **React 19 + Vite 8 + Tailwind v4 + TypeScript** 重写。
功能与静态版一致，区别是玻璃不再由自己写的 canvas 引擎画，而是**直接用上游的
[liquid-glass](https://github.com/bilalgursen/liquid-glass) 组件**。

## 为什么要有这一版

静态版（`../homepages/`）里那套玻璃是为了不引入构建链、手写 WebGL2 引擎做的移植。
这一版把页面搬进 React，于是可以直接 `import { GlassCard } from './components/liquid-glass/glass-card'`
用上游组件：组件的行为、动效、边缘光学都是上游的，升级时替换文件即可。

## 运行

```bash
cd app
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # 产物在 dist/
pnpm preview   # 预览构建结果
```

Node ≥ 20。`@ui-sdk/core` / `@ui-sdk/react` 是 beta 包，版本**锁死在 0.1.0-beta.13**
（与上游组件匹配），不要单独升级。

## 用到了上游的什么

| 文件 | 用途 |
| --- | --- |
| `src/components/liquid-glass/glass-card.tsx` | 六张卡片（资料 / 播放器 / 一言 / 天气 / 关于 / 站点） |
| `src/components/liquid-glass/glass-button.tsx` | 播放控制、社交图标、站点链接、搜索按钮 |
| `src/components/liquid-glass/glass-layer.tsx` | 玻璃层本体（按钮/卡片的材质与动效） |
| `src/components/liquid-glass/engine.ts` + `dom-snapshot.ts` | WebGL2 引擎与 DOM 截图 |
| `src/components/liquid-glass/glass-input.tsx` | 随包提供，当前搜索框用的是原生 input（见下） |
| `src/components/liquid-glass/controls/` | 随包提供，未使用（首页没有开关/滑块） |

> `src/components/liquid-glass/` 下的文件是**上游原样拷贝（MIT）**。
> 按上游的规定：不要改这些文件，定制只通过 props、`className`（`bg-*`、尺寸、圆角）
> 和 `--glass-tint` 变量来做。

## 与静态版的差异

1. **背景是「今天的必应每日壁纸」**，已下载到 `public/assets/wallpaper.jpg`
   （同源），所以玻璃能真实折射它。换图就覆盖这个文件。
   直接引用远程 URL 不行——跨域图片不能被 WebGL 采样，卡片会变成深色磨砂。

   刷新成当天的必应壁纸：

   ```bash
   # 1) 取今天的图片地址
   curl -s "https://cn.bing.com/HPImageArchive.aspx?format=js&idx=0&n=1&mkt=zh-CN"
   # 2) 下载（把 images[0].url 拼上 https://cn.bing.com）覆盖 wallpaper.jpg
   ```
2. **配置在 `src/config.ts`**，不是 `config.js`（静态版那个是给无构建页面用的）。
3. **视觉随上游组件**：卡片是上游的磨砂/暗玻璃，按钮是上游的胶囊按钮，
   不再有静态版那套细亮边。想更通透可以调 `GlassCard` 的 `tint` / `blur`：

   ```tsx
   <GlassCard tint={0.55} blur={3} className="profile p-6">…</GlassCard>
   ```

## 功能对照

| 功能 | 状态 |
| --- | --- |
| 资料卡 / 社交图标 | ✅ |
| 播放器：点 ▶ 搜索并播放、暂停、上/下一首、进度拖动、搜索换歌 | ✅ 已实测能拿到音频并播放 |
| 一言：多源、刷新、类型标签 | ✅ |
| 天气：定位优先、回退城市、3 天预报、缓存、失败重试 | ✅ |
| macOS 菜单栏 / iPhone 状态栏 | ✅ 苹果标、WiFi、电池都用 public/assets/macos/ 里的原图（16px / 14px / 24×11，状态栏 WiFi 26px） |
| 响应式（6 列 → 2 列 → 1 列） | ✅ |
| `prefers-reduced-motion` | ✅ 上游组件自带处理 |

## 结构

```
app/
├── index.html
├── src/
│   ├── main.tsx / App.tsx
│   ├── styles.css              # 页面排版（玻璃材质交给上游组件）
│   ├── config.ts               # 全部配置
│   ├── components/
│   │   ├── liquid-glass/       # 上游组件（原样）
│   │   ├── cards/              # 六张卡片
│   │   └── icons.tsx
│   ├── hooks/                  # usePlayer / useWeather / useHitokoto / useClock
│   └── lib/                    # meting / hitokoto / weather
├── public/assets/              # 头像、封面、壁纸
└── scripts/make-wallpaper.py   # 生成默认壁纸（可选）
```
