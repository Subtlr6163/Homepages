/**
 * 全局配置（对应静态版的 config.js，只改这一个文件）
 */

export type WeatherConfig = {
  enabled: boolean;
  city: string;
  latitude: number | null;
  longitude: number | null;
  useGeolocation: boolean;
  geolocationTimeout: number;
  refreshMinutes: number;
};

export const APP_CONFIG = {
  /** 主接口地址（Meting） */
  API_BASE: "https://meting.spr-aachen.com",
  /** 备用接口，主地址失败时依次尝试 */
  API_SOURCES: [] as string[],
  /** 单个请求超时（毫秒） */
  API_TIMEOUT: 8000,

  SEARCH_SERVERS: ["netease"],

  DEFAULT_SONG: {
    title: "Boomerang",
    artist: "GRX",
  },

  /** true = 打开页面就搜索并播放；false = 点 ▶ 才开始 */
  AUTO_PLAY: false,

  HITOKOTO_SOURCES: [
    "https://v1.hitokoto.cn/?c=d&c=k&c=i&encode=json",
    "https://international.v1.hitokoto.cn/?c=d&c=k&c=i&encode=json",
    "https://v1.apizero.cn/api/hitokoto?format=json",
  ],

  PLAYLIST_ID: null as string | null,

  WEATHER: {
    enabled: true,
    city: "北京",
    latitude: null as number | null,
    longitude: null as number | null,
    useGeolocation: true,
    geolocationTimeout: 8000,
    refreshMinutes: 15,
  } satisfies WeatherConfig,

  /** 背景图（同源或允许 CORS 的图片）；null 用下面的纯色 + 光斑 */
  BACKGROUND_IMAGE: "/assets/wallpaper.jpg",
};

export type AppConfig = typeof APP_CONFIG;
