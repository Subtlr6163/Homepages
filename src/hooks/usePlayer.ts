import { useCallback, useEffect, useRef, useState } from "react";

import { APP_CONFIG } from "@/config";
import { MetingAPI, type MetingSong } from "@/lib/meting";

/**
 * 播放器逻辑（对应静态版 player.js）
 * - 点 ▶ 才去搜索并播放，失败可重试
 * - 单曲出错不递归重载
 * - 进度、缓冲、拖动、搜索全保留
 */
export function usePlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [song, setSong] = useState<MetingSong | null>(null);
  const [message, setMessage] = useState(
    `默认：${APP_CONFIG.DEFAULT_SONG.title} — ${APP_CONFIG.DEFAULT_SONG.artist}`,
  );
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [results, setResults] = useState<MetingSong[]>([]);
  const [searching, setSearching] = useState(false);

  const queue = useRef<MetingSong[]>([]);
  const index = useRef(-1);
  const started = useRef(false);
  const nextRef = useRef<() => void>(() => {});

  const say = useCallback((msg: string, isError = false) => {
    setMessage(msg);
    setError(isError);
  }, []);

  const loadAndPlay = useCallback(
    async (input: MetingSong) => {
      let s = input;
      if (!s.url && s.id) s = { ...s, url: await MetingAPI.songUrl(s.id) };
      if (!s.url) {
        started.current = false;
        say("拿不到音频地址 · 点 ▶ 重试", true);
        return;
      }
      setSong(s);
      const audio = audioRef.current;
      if (!audio) return;
      audio.src = s.url;
      setCurrent(0);
      setBuffered(0);
      try {
        await audio.play();
        say("");
      } catch {
        started.current = false;
        say("音频无法播放 · 点 ▶ 重试", true);
      }
    },
    [say],
  );

  const startDefault = useCallback(async () => {
    started.current = true;
    const { title, artist } = APP_CONFIG.DEFAULT_SONG;
    say(`正在加载 ${title} — ${artist}…`);
    try {
      const list = await MetingAPI.search(`${title} ${artist}`);
      if (!list.length) {
        started.current = false;
        say(`没找到《${title}》 · 点 ▶ 重试`, true);
        return;
      }
      const hit =
        list.find(
          (s) =>
            s.name.toLowerCase().includes(title.toLowerCase()) ||
            s.artist.toLowerCase().includes(artist.toLowerCase()),
        ) ?? list[0];
      queue.current = [hit];
      index.current = 0;
      await loadAndPlay(hit);
    } catch {
      started.current = false;
      say("接口连不上 · 点 ▶ 重试", true);
    }
  }, [loadAndPlay, say]);

  const playPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!started.current || !queue.current.length) {
      void startDefault();
      return;
    }
    if (audio.src) {
      if (audio.paused) {
        audio.play().catch(() => say("音频无法播放 · 点 ▶ 重试", true));
      } else {
        audio.pause();
      }
      return;
    }
    void loadAndPlay(queue.current[index.current === -1 ? 0 : index.current]);
  }, [loadAndPlay, say, startDefault]);

  const step = useCallback(
    (delta: number) => {
      if (!queue.current.length) return;
      index.current = (index.current + delta + queue.current.length) % queue.current.length;
      void loadAndPlay(queue.current[index.current]);
    },
    [loadAndPlay],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);
  useEffect(() => {
    nextRef.current = next;
  }, [next]);

  const seek = useCallback((ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const r = Math.min(1, Math.max(0, ratio));
    audio.currentTime = r * audio.duration;
    setCurrent(r * audio.duration);
  }, []);

  const search = useCallback(
    async (keyword: string) => {
      const kw = keyword.trim();
      if (!kw) return;
      setSearching(true);
      say("搜索中…");
      try {
        const list = await MetingAPI.search(kw);
        setResults(list);
        say(list.length ? "" : "没有搜到结果");
      } catch {
        setResults([]);
        say("搜索失败 · 换首歌试试", true);
      } finally {
        setSearching(false);
      }
    },
    [say],
  );

  const pick = useCallback(
    (s: MetingSong) => {
      started.current = true;
      queue.current = [s, ...queue.current.filter((x) => x.id !== s.id)];
      index.current = -1;
      setResults([]);
      void loadAndPlay(s);
    },
    [loadAndPlay],
  );

  const clearResults = useCallback(() => setResults([]), []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setCurrent(audio.currentTime || 0);
    const onMeta = () => setDuration(audio.duration || 0);
    const onProgress = () => {
      setBuffered(audio.buffered.length ? audio.buffered.end(audio.buffered.length - 1) : 0);
    };
    const onEnded = () => nextRef.current();
    const onError = () => {
      if (queue.current.length > 1) {
        nextRef.current();
        return;
      }
      started.current = false;
      audio.removeAttribute("src");
      setPlaying(false);
      say("音频加载失败 · 点 ▶ 重试", true);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("progress", onProgress);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("progress", onProgress);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [say]);

  useEffect(() => {
    if (APP_CONFIG.AUTO_PLAY) void startDefault();
  }, [startDefault]);

  return {
    audioRef,
    song,
    message,
    error,
    playing,
    current,
    duration,
    buffered,
    results,
    searching,
    playPause,
    next,
    prev,
    seek,
    search,
    pick,
    clearResults,
  };
}
