import { useState, type PointerEvent as ReactPointerEvent } from "react";

import GlassButton from "@/components/liquid-glass/glass-button";
import GlassCard from "@/components/liquid-glass/glass-card";
import { NextIcon, PauseIcon, PlayIcon, PrevIcon, SearchIcon } from "@/components/icons";
import { usePlayer } from "@/hooks/usePlayer";

const FALLBACK_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%23667eea'/%3E%3Cstop offset='50%25' stop-color='%23764ba2'/%3E%3Cstop offset='100%25' stop-color='%23f093fb'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='100' cy='100' r='100' fill='url(%23g)'/%3E%3Ccircle cx='100' cy='100' r='25' fill='%231a1a2e'/%3E%3Ccircle cx='100' cy='100' r='8' fill='%237cc6ff'/%3E%3C/svg%3E";

export function PlayerCard() {
  const p = usePlayer();
  const [keyword, setKeyword] = useState("");
  const [dragging, setDragging] = useState(false);

  const pct = p.duration > 0 ? (p.current / p.duration) * 100 : 0;
  const bufferPct = p.duration > 0 ? (p.buffered / p.duration) * 100 : 0;

  function seekFrom(clientX: number) {
    const el = document.getElementById("player-progress");
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width > 0) p.seek((clientX - r.left) / r.width);
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (!p.duration) return;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    seekFrom(e.clientX);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (dragging) seekFrom(e.clientX);
  }

  function onPointerUp() {
    setDragging(false);
  }

  function submitSearch() {
    if (!keyword.trim()) return;
    void p.search(keyword).then(() => setKeyword(""));
  }

  const fmt = (t: number) => {
    if (!Number.isFinite(t) || t < 0) return "0:00";
    const m = Math.floor(t / 60);
    const s = String(Math.floor(t % 60)).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <GlassCard tint={0.55} blur={3} className="player p-6">
      <div className="now-playing">
        <div className={`disc${p.playing ? " playing" : ""}`}>
          <img
            src={p.song?.cover || FALLBACK_COVER}
            alt={p.song ? `${p.song.name} - ${p.song.artist}` : "cover"}
          />
          <div className="disc-vinyl" />
        </div>
        <div className="track">
          <h2 className="track-name">{p.song?.name || "还没有在播放"}</h2>
          <p className="track-artist">{p.song?.artist || "Boomerang — GRX"}</p>
        </div>
      </div>

      <div
        id="player-progress"
        className={`progress${dragging ? " dragging" : ""}`}
        role="slider"
        aria-label="播放进度"
        aria-valuemin={0}
        aria-valuemax={Math.round(p.duration)}
        aria-valuenow={Math.round(p.current)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="progress-track">
          <div className="progress-buffer" style={{ width: `${bufferPct}%` }} />
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="progress-thumb" style={{ left: `${pct}%` }} />
      </div>

      <div className="time">
        <span>{fmt(p.current)}</span>
        <span>{fmt(p.duration)}</span>
      </div>

      <div className="controls">
        <GlassButton
          size="md"
          pull={false}
          className="w-10 !px-0"
          aria-label="上一首"
          icon={<PrevIcon />}
          onClick={p.prev}
        />
        <GlassButton
          size="lg"
          pull={false}
          className="w-14 !px-0"
          aria-label={p.playing ? "暂停" : "播放"}
          icon={p.playing ? <PauseIcon /> : <PlayIcon />}
          onClick={p.playPause}
        />
        <GlassButton
          size="md"
          pull={false}
          className="w-10 !px-0"
          aria-label="下一首"
          icon={<NextIcon />}
          onClick={p.next}
        />
      </div>

      <div className={`state${p.error ? " is-error" : ""}`}>{p.message}</div>

      <div className="search">
        <input
          type="search"
          value={keyword}
          placeholder="搜索歌曲（可换歌）"
          autoComplete="off"
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submitSearch();
          }}
        />
        <GlassButton
          size="md"
          pull={false}
          className="w-10 !px-0"
          aria-label="搜索"
          icon={<SearchIcon />}
          onClick={submitSearch}
          disabled={p.searching}
        />
      </div>

      {p.results.length > 0 && (
        <div className="search-result">
          {p.results.map((s) => (
            <button key={`${s.id}-${s.name}`} className="search-item" onClick={() => p.pick(s)}>
              {s.cover ? <img src={s.cover} alt="" /> : null}
              <span className="search-meta">
                <b>{s.name}</b>
                <span>{s.artist}</span>
              </span>
              <span className="search-add">播放</span>
            </button>
          ))}
        </div>
      )}

      <audio ref={p.audioRef} hidden />
    </GlassCard>
  );
}
