"use client";
// All page behaviour from the kit, in one small script (no jQuery, no animation library):
// fadeIn entrance animations, number counters, accordion, mobile off-canvas menu, sub-menus,
// video popup, countdown, share buttons, active menu item, and client-side navigation.
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Settings = { _animation?: string; animation?: string; _animation_delay?: number; animation_delay?: number };

function readSettings(el: Element): Settings {
  try {
    return JSON.parse(el.getAttribute("data-settings") || "{}");
  } catch {
    return {};
  }
}

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initAnimations(): () => void {
  const els = Array.from(document.querySelectorAll<HTMLElement>(".elementor-invisible"));
  const timers: number[] = [];
  const reveal = (el: HTMLElement) => {
    const s = readSettings(el);
    const name = s._animation || s.animation || "fadeIn";
    const delay = Number(s._animation_delay ?? s.animation_delay ?? 0) || 0;
    const run = () => {
      el.classList.remove("elementor-invisible");
      if (!reduceMotion() && name !== "none") el.classList.add("animated", name);
    };
    if (delay && !reduceMotion()) timers.push(window.setTimeout(run, delay));
    else run();
  };
  if (!("IntersectionObserver" in window)) {
    els.forEach(reveal);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          io.unobserve(e.target);
          reveal(e.target as HTMLElement);
        }
      }
    },
    { threshold: 0 }
  );
  els.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    timers.forEach((t) => clearTimeout(t));
  };
}

function formatNumber(v: number, decimals: number, delimiter: string) {
  const fixed = v.toFixed(decimals);
  const [int, dec] = fixed.split(".");
  const withDelim = delimiter ? int.replace(/\B(?=(\d{3})+(?!\d))/g, delimiter) : int;
  return dec ? `${withDelim}.${dec}` : withDelim;
}

function initCounters(): () => void {
  const els = Array.from(document.querySelectorAll<HTMLElement>(".elementor-counter-number[data-to-value]"));
  const frames: number[] = [];
  const start = (el: HTMLElement) => {
    const from = parseFloat(el.dataset.fromValue || "0") || 0;
    const toRaw = el.dataset.toValue || "0";
    const to = parseFloat(toRaw) || 0;
    const decimals = (toRaw.split(".")[1] || "").length;
    const duration = parseInt(el.dataset.duration || "2000", 10);
    const delimiter = el.dataset.delimiter ?? ",";
    if (reduceMotion()) {
      el.textContent = formatNumber(to, decimals, delimiter);
      return;
    }
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 0.5 - Math.cos(p * Math.PI) / 2; // jQuery "swing", as in the kit
      el.textContent = formatNumber(from + (to - from) * eased, decimals, delimiter);
      if (p < 1) frames.push(requestAnimationFrame(step));
    };
    frames.push(requestAnimationFrame(step));
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); start(e.target as HTMLElement); }
    },
    { threshold: 0 }
  );
  els.forEach((el) => io.observe(el));
  return () => { io.disconnect(); frames.forEach((f) => cancelAnimationFrame(f)); };
}

function initCountdowns(): () => void {
  const timers: number[] = [];
  document.querySelectorAll<HTMLElement>("[data-ekit-countdown]").forEach((el) => {
    const target = new Date((el.dataset.ekitCountdown || "").replace(" ", "T")).getTime();
    const set = (cls: string, v: number) => {
      const c = el.querySelector(`.${cls} .elementskit-timer-count`);
      if (c) c.textContent = String(v).padStart(2, "0") + " ";
    };
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      set("elementskit-days", d); set("elementskit-hours", h); set("elementskit-minutes", m); set("elementskit-seconds", s);
    };
    tick();
    timers.push(window.setInterval(tick, 1000));
  });
  return () => timers.forEach((t) => clearInterval(t));
}

function markActiveMenu(pathname: string) {
  const clean = (p: string) => (p.replace(/\/+$/, "") || "/");
  const here = clean(pathname);
  document.querySelectorAll(".elementskit-navbar-nav li").forEach((li) => li.classList.remove("current-menu-item", "current_page_item", "active", "current-menu-ancestor"));
  document.querySelectorAll(".elementskit-navbar-nav a").forEach((a) => a.classList.remove("active"));
  document.querySelectorAll<HTMLAnchorElement>(".elementskit-navbar-nav a[href]").forEach((a) => {
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("/") || clean(href) !== here) return;
    const li = a.closest("li");
    li?.classList.add("current-menu-item", "current_page_item", "active");
    a.classList.add("active");
    const parentLi = li?.parentElement?.closest("li");
    parentLi?.classList.add("current-menu-ancestor");
  });
}

function setMenu(root: Element | null, open: boolean) {
  root?.querySelectorAll(".elementskit-menu-offcanvas-elements").forEach((el) => el.classList.toggle("active", open));
}

function toggleCollapse(toggler: HTMLElement) {
  const sel = toggler.getAttribute("data-target") || toggler.getAttribute("href") || "";
  const panel = sel.startsWith("#") ? document.getElementById(sel.slice(1)) : null;
  if (!panel) return;
  const open = panel.classList.contains("show");
  const animate = (el: HTMLElement, show: boolean) => {
    const tog = document.querySelector<HTMLElement>(`[data-target="#${el.id}"]`);
    tog?.classList.toggle("collapsed", !show);
    tog?.setAttribute("aria-expanded", String(show));
    el.closest(".elementskit-card")?.classList.toggle("active", show);
    const full = el.scrollHeight;
    el.classList.remove("collapse", "show");
    el.classList.add("collapsing");
    el.style.height = show ? "0px" : `${full}px`;
    void el.offsetHeight;
    el.style.height = show ? `${el.scrollHeight}px` : "0px";
    window.setTimeout(() => {
      el.classList.remove("collapsing");
      el.classList.add("collapse");
      if (show) el.classList.add("show");
      el.style.height = "";
    }, 350);
  };
  const parentSel = panel.getAttribute("data-parent");
  if (!open && parentSel) {
    document.querySelectorAll<HTMLElement>(`${parentSel} .collapse.show`).forEach((o) => o !== panel && animate(o, false));
  }
  animate(panel, !open);
}

const SHARE: Record<string, (u: string, t: string) => string> = {
  facebook: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`,
  twitter: (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
  linkedin: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
};

function youtubeEmbed(href: string) {
  const id = href.match(/(?:embed\/|v=|youtu\.be\/)([\w-]{11})/)?.[1];
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : href;
}

export default function KitBehaviors() {
  const pathname = usePathname();
  const router = useRouter();
  const [video, setVideo] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);

  const closeVideo = () => {
    setClosing(true);
    window.setTimeout(() => { setVideo(null); setClosing(false); }, 160);
  };

  // Delegated clicks (set once).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t || !t.closest) return;

      const tog = t.closest(".elementskit-menu-toggler");
      if (tog) {
        e.preventDefault();
        const root = tog.closest(".ekit-wid-con");
        const panel = root?.querySelector(".elementskit-menu-container");
        setMenu(root ?? null, !panel?.classList.contains("active"));
        return;
      }

      const indicator = t.closest(".elementskit-submenu-indicator");
      if (indicator) {
        const li = indicator.closest("li");
        const panel = li?.querySelector(":scope > .elementskit-dropdown");
        if (panel && window.innerWidth <= 1024) {
          e.preventDefault();
          e.stopPropagation();
          panel.classList.toggle("elementskit-dropdown-open");
          return;
        }
      }

      const acc = t.closest<HTMLElement>('[data-ekit-toggle="collapse"]');
      if (acc) { e.preventDefault(); toggleCollapse(acc); return; }

      const vp = t.closest<HTMLAnchorElement>("a.ekit-video-popup");
      if (vp) { e.preventDefault(); setVideo(youtubeEmbed(vp.href)); return; }

      const share = t.closest<HTMLElement>(".ekit_socialshare [data-social]");
      if (share) {
        const f = SHARE[share.dataset.social || ""];
        if (f) window.open(f(encodeURIComponent(location.href), encodeURIComponent(document.title)), "_blank", "noopener,width=640,height=520");
        return;
      }

      const a = t.closest<HTMLAnchorElement>("a[href]");
      if (a && !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        const href = a.getAttribute("href") || "";
        if (href.startsWith("/") && !href.startsWith("//") && !a.target && !a.hasAttribute("download") && !/\.\w{2,5}$/.test(href.split("?")[0])) {
          e.preventDefault();
          setMenu(document.querySelector(".ekit-wid-con"), false);
          router.push(href);
        }
      }
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setVideo((v) => { if (v) closeVideo(); return v; }); setMenu(document.querySelector(".ekit-wid-con"), false); } };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  // Per page.
  useEffect(() => {
    markActiveMenu(pathname);
    setMenu(document.querySelector(".ekit-wid-con"), false);
    const a = initAnimations();
    const c = initCounters();
    const d = initCountdowns();
    return () => { a(); c(); d(); };
  }, [pathname]);

  if (!video) return null;
  // Same markup and classes as the kit's popup, so the kit's popup styles apply.
  return (
    <>
      <div className={`mfp-bg mfp-fade ${closing ? "mfp-removing" : "mfp-ready"}`} onClick={closeVideo} />
      <div className={`mfp-wrap mfp-close-btn-in mfp-auto-cursor mfp-fade ${closing ? "mfp-removing" : "mfp-ready"}`} tabIndex={-1} style={{ overflowX: "hidden", overflowY: "auto", position: "fixed", top: 0, left: 0 }} onClick={closeVideo}>
        <div className="mfp-container mfp-s-ready mfp-iframe-holder">
          <div className="mfp-content" onClick={(e) => e.stopPropagation()}>
            <div className="mfp-iframe-scaler">
              <button title="Close (Esc)" type="button" className="mfp-close" onClick={closeVideo}>×</button>
              <iframe className="mfp-iframe" src={video} frameBorder={0} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen title="Video" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
