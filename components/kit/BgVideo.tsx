"use client";
// Hero background video, as in the kit: the YouTube clip plays muted and looped (first `end` seconds),
// covering its box, and only shows once it is actually playing.
// To use your own file instead, pass src="/media/hero.mp4" (put the file in /public/media).
import { useEffect, useRef, useState } from "react";

type YTPlayer = { seekTo: (s: number, a: boolean) => void; playVideo: () => void; mute: () => void; getCurrentTime: () => number; destroy: () => void };
declare global {
  interface Window { YT?: { Player: new (el: HTMLElement, opts: unknown) => YTPlayer; PlayerState: { PLAYING: number; ENDED: number } }; onYouTubeIframeAPIReady?: () => void }
}

let apiPromise: Promise<void> | null = null;
function loadApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return apiPromise;
}

export default function BgVideo({ youtubeId, end = 0, src }: { youtubeId?: string; end?: number; src?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [playing, setPlaying] = useState(false);

  // Cover the parent box at 16:9, like the kit.
  useEffect(() => {
    const host = wrap.current?.parentElement;
    if (!host) return;
    const fit = () => {
      const cw = host.clientWidth, ch = host.clientHeight, r = 16 / 9;
      setBox(cw / ch > r ? { w: cw, h: Math.ceil(cw / r) } : { w: Math.ceil(ch * r), h: ch });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (src || !youtubeId || !slot.current) return;
    let player: YTPlayer | null = null;
    let timer = 0;
    let cancelled = false;
    loadApi().then(() => {
      if (cancelled || !slot.current || !window.YT) return;
      player = new window.YT.Player(slot.current, {
        videoId: youtubeId,
        playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, disablekb: 1, loop: 0, ...(end ? { end } : {}) },
        events: {
          onReady: (e: { target: YTPlayer }) => { e.target.mute(); e.target.playVideo(); },
          onStateChange: (e: { data: number; target: YTPlayer }) => {
            if (e.data === window.YT!.PlayerState.PLAYING) setPlaying(true);
            if (e.data === window.YT!.PlayerState.ENDED) { e.target.seekTo(0, true); e.target.playVideo(); }
          },
        },
      });
      if (end) timer = window.setInterval(() => { try { if (player && player.getCurrentTime() >= end) player.seekTo(0, true); } catch {} }, 500);
    });
    return () => { cancelled = true; clearInterval(timer); try { player?.destroy(); } catch {} };
  }, [youtubeId, end, src]);

  const style: React.CSSProperties = { width: box.w || "100%", height: box.h || "100%", position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", maxWidth: "none", border: 0, pointerEvents: "none" };

  if (src) {
    return (
      <div ref={wrap} style={{ display: "contents" }}>
        <video className="elementor-background-video-hosted" src={src} autoPlay muted loop playsInline style={style} />
      </div>
    );
  }
  return (
    <div ref={wrap} style={{ position: "absolute", inset: 0, opacity: playing ? 1 : 0, transition: "opacity 1s" }}>
      <div style={style}>
        <div ref={slot} className="elementor-background-video-embed" style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
}
