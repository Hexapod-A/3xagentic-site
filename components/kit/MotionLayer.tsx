"use client";
// Site motion layer (added Oct 21 2026): smooth scroll (Lenis), scroll reveals, stacking and
// lapping cards, hero word reveal and parallax, sticky header state, back-to-top, and menu motion.
// The markup is untouched: everything here is found at run time from the kit's own classes and
// data-settings (`_animation`, `_animation_delay`). prefers-reduced-motion turns all of it off.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window { __lenis?: Lenis | null }
}

const DESKTOP = "(min-width: 1025px)";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTransparent = (c: string) => !c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);

function headerOffset(): number {
  const h = document.querySelector<HTMLElement>(".ekit-template-content-header");
  return h ? Math.round(h.getBoundingClientRect().height) : 0;
}

function opaqueBg(el: HTMLElement) {
  if (!isTransparent(getComputedStyle(el).backgroundColor)) return;
  let p = el.parentElement;
  while (p) {
    const c = getComputedStyle(p).backgroundColor;
    if (!isTransparent(c)) { el.style.backgroundColor = c; return; }
    p = p.parentElement;
  }
  el.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
}

function visibleKids(el: Element): HTMLElement[] {
  const inner = Array.from(el.children).find((c) => c.classList.contains("e-con-inner"));
  return Array.from((inner || el).children).filter((c): c is HTMLElement => {
    if (!(c instanceof HTMLElement) || !c.classList.contains("e-con")) return false;
    const r = c.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

// Groups of wide cards stacked one under another (case studies): they stick and lap.
function findStacks(root: ParentNode): HTMLElement[][] {
  const out: HTMLElement[][] = [];
  root.querySelectorAll<HTMLElement>("main .e-con, #content .e-con").forEach((box) => {
    const pw = box.getBoundingClientRect().width;
    const cards = visibleKids(box).filter((c) => {
      const r = c.getBoundingClientRect();
      return r.width >= pw * 0.85 && r.width >= Math.min(600, window.innerWidth * 0.8) && r.height >= 240 && !!c.querySelector("img") && !!c.querySelector("h2,h3,h4");
    });
    if (cards.length >= 2) out.push(cards);
  });
  return out;
}

// Rows of 3–5 side-by-side cards that deal in over each other while pinned: process steps
// (the kit's zig-zag cards) and pricing plans.
function findDecks(root: ParentNode): HTMLElement[][] {
  const out: HTMLElement[][] = [];
  root.querySelectorAll<HTMLElement>("main .e-con, #content .e-con").forEach((row) => {
    const kids = visibleKids(row);
    if (kids.length < 3 || kids.length > 5) return;
    const pw = row.getBoundingClientRect().width;
    const tops = kids.map((k) => k.getBoundingClientRect().top);
    const oneRow = Math.max(...tops) - Math.min(...tops) < 80;
    const narrow = kids.every((k) => k.getBoundingClientRect().width < pw * 0.4 && k.getBoundingClientRect().height > 150);
    if (!oneRow || !narrow) return;
    const isProcess = kids.every((k) => k.classList.contains("e-transform"));
    const isPricing = kids.some((k) => /\$\s?\d/.test(k.textContent || "")) && kids.every((k) => /\/\s?(project|mo|month|year)|per month|plan/i.test(k.textContent || ""));
    if ((isProcess || isPricing) && !out.some((g) => g.some((k) => row.contains(k) || k.contains(row)))) out.push(kids);
  });
  return out;
}

// Hero heading typer (Oct 24 2026): the orange phrase types through these, in a loop, once the
// word reveal has finished. Its box is sized for the longest phrase so the heading never reflows.
const TYPER_PHRASES = ["AI Automation", "Workflow Automation", "Agent Engineering", "Super Intelligence"];

function setupTyper(el: HTMLElement): { start: () => void; stop: () => void } {
  const first = (el.textContent || TYPER_PHRASES[0]).trim();
  const txt = document.createElement("span");
  txt.className = "x3-typer__txt";
  txt.textContent = first;
  const caret = document.createElement("span");
  caret.className = "x3-typer__caret";
  caret.setAttribute("aria-hidden", "true");
  el.textContent = "";
  el.append(txt, caret);

  // Reserve the longest phrase's width; if it is wider than the heading (small phones), scale the
  // phrase's font just enough to fit on one line. Centred when it sits on its own line.
  const fit = () => {
    el.style.fontSize = "";
    el.style.minWidth = "";
    const m = document.createElement("span");
    m.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap";
    el.appendChild(m);
    let w = 0;
    TYPER_PHRASES.forEach((p) => { m.textContent = p; w = Math.max(w, m.getBoundingClientRect().width); });
    m.remove();
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    w += fs * 0.1; // room for the caret
    const h = el.closest("h1");
    const avail = h ? h.clientWidth - 2 : w;
    if (w > avail && w > 0) {
      el.style.fontSize = `${fs * (avail / w)}px`;
      w = avail;
    }
    el.style.minWidth = `${Math.ceil(w)}px`;
    const host = el.parentElement;
    const prev = host?.previousElementSibling;
    const ownLine = !prev || Math.abs(prev.getBoundingClientRect().top - (host as HTMLElement).getBoundingClientRect().top) > 4;
    el.classList.toggle("is-own-line", ownLine);
  };
  fit();
  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = window.setTimeout(fit, 120); };
  window.addEventListener("resize", onResize);
  document.fonts?.ready.then(fit).catch(() => {});

  let timer = 0;
  let stopped = false;
  let idx = 0;
  const later = (fn: () => void, ms: number) => { if (!stopped) timer = window.setTimeout(fn, ms); };
  const type = (word: string, n: number) => {
    el.classList.add("is-busy");
    txt.textContent = word.slice(0, n);
    if (n < word.length) later(() => type(word, n + 1), 70);
    else { el.classList.remove("is-busy"); later(() => erase(word.length), 1600); }
  };
  const erase = (n: number) => {
    el.classList.add("is-busy");
    const word = TYPER_PHRASES[idx];
    txt.textContent = word.slice(0, n);
    if (n > 0) later(() => erase(n - 1), 40);
    else {
      idx = (idx + 1) % TYPER_PHRASES.length;
      el.classList.remove("is-busy");
      later(() => type(TYPER_PHRASES[idx], 1), 320);
    }
  };
  return {
    start: () => {
      if (stopped || el.classList.contains("is-typing")) return;
      el.classList.add("is-typing");
      idx = Math.max(0, TYPER_PHRASES.indexOf(first));
      later(() => erase(TYPER_PHRASES[idx].length), 1600);
    },
    stop: () => {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(rt);
      window.removeEventListener("resize", onResize);
    },
  };
}

function splitWords(h: HTMLElement) {
  if (h.dataset.mxSplit) return;
  const text = h.textContent || "";
  // Plain text, or text with flat inline spans (e.g. an accent colour span) — a span's
  // class rides onto each of its words so the colour survives the word reveal.
  if (!text.trim() || Array.from(h.children).some((c) => c.children.length)) return;
  const words: { w: string; cls: string }[] = [];
  Array.from(h.childNodes).forEach((n) => {
    const cls = n.nodeType === 1 ? (n as HTMLElement).className : "";
    if (n.nodeType === 1 && (n as HTMLElement).classList.contains("x3-typer")) {
      const whole = (n.textContent || "").trim();
      if (whole) words.push({ w: whole, cls });
      return;
    }
    (n.textContent || "").trim().split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, cls }));
  });
  h.dataset.mxSplit = "1";
  h.setAttribute("aria-label", text.trim().replace(/\s+/g, " "));
  h.textContent = "";
  words.forEach(({ w, cls }, i, arr) => {
    const outer = document.createElement("span");
    outer.className = "mx-w";
    outer.setAttribute("aria-hidden", "true");
    const inner = document.createElement("span");
    inner.className = cls ? `mx-wi ${cls}` : "mx-wi";
    inner.textContent = w;
    outer.appendChild(inner);
    h.appendChild(outer);
    if (i < arr.length - 1) h.appendChild(document.createTextNode(" "));
  });
}

function fromVars(el: HTMLElement, vw: number): gsap.TweenVars {
  const c = el.classList;
  const r = el.getBoundingClientRect();
  const twoCol = !!el.parentElement && visibleKids(el.parentElement).length === 2;
  const side = (): number => {
    if (vw < 1025 || r.width > vw * 0.55) return 0;
    const mid = r.left + r.width / 2;
    return mid < vw * 0.42 ? -60 : mid > vw * 0.58 ? 60 : 0;
  };
  if (c.contains("elementor-widget-heading")) return { autoAlpha: 0, y: 40 };
  if (c.contains("elementor-widget-text-editor")) return { autoAlpha: 0, y: 24 };
  if (c.contains("elementor-widget-button")) return { autoAlpha: 0, y: 20 };
  if (c.contains("elementor-widget-image") || c.contains("elementor-widget-video")) {
    const x = side();
    return x ? { autoAlpha: 0, x } : { autoAlpha: 0, y: 30, scale: 0.97 };
  }
  if (c.contains("e-con")) {
    const x = twoCol ? side() : 0;
    return x ? { autoAlpha: 0, x } : { autoAlpha: 0, y: 50 };
  }
  if (c.contains("elementor-widget-counter")) return { autoAlpha: 0, y: 30 };
  return { autoAlpha: 0, y: 16 };
}

const CLEAR = "transform,opacity,visibility,transition";

function initPage(): () => void {
  const vw = window.innerWidth;
  const mm = gsap.matchMedia();
  const typerStops: (() => void)[] = [];
  const ctx = gsap.context(() => {
    const scope = document.body;
    const stacks = findStacks(scope);
    const decks = vw >= 1025 ? findDecks(scope) : [];
    const special = new Set<HTMLElement>([...stacks.flat(), ...decks.flat()]);

    // 1) Hero headings: word-by-word rise. The kit fades the h1 widget in; we keep the wrapper
    //    visible and reveal the words instead.
    const heroH1s = Array.from(scope.querySelectorAll<HTMLElement>("#content h1.elementor-heading-title"));
    if (!heroH1s.length) {
      // Inner pages: the page-title banner heading (first heading in the first section).
      const first = scope.querySelector<HTMLElement>("#content .e-parent .elementor-heading-title");
      if (first && first.getBoundingClientRect().top < window.innerHeight * 0.6) heroH1s.push(first);
    }
    heroH1s.forEach((h, i) => {
      const widget = h.closest<HTMLElement>(".elementor-widget-heading");
      if (widget) { widget.classList.remove("elementor-invisible"); special.add(widget); }
      splitWords(h);
      const typerEl = h.querySelector<HTMLElement>(".mx-wi.x3-typer");
      const typer = typerEl ? setupTyper(typerEl) : null;
      if (typer) typerStops.push(typer.stop);
      gsap.fromTo(h.querySelectorAll(".mx-wi"), { yPercent: 110, rotate: 3, opacity: 0 },
        { yPercent: 0, rotate: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: 0.07, delay: 0.15 + i * 0.1,
          scrollTrigger: { trigger: h, start: "top 92%", once: true },
          onComplete: () => typer?.start() });
    });

    // 2) Entrance reveals for every element the kit marks with an entrance animation.
    // Inside the lapping rows the deal-in is the animation, so their contents show as-is.
    decks.flat().forEach((card) => card.querySelectorAll(".elementor-invisible").forEach((el) => el.classList.remove("elementor-invisible")));
    const els = Array.from(scope.querySelectorAll<HTMLElement>(".elementor-invisible")).filter((el) => !special.has(el));
    els.forEach((el) => {
      const from = fromVars(el, vw);
      gsap.set(el, { ...from, transition: "none" });
      el.classList.remove("elementor-invisible");
    });
    // Blog post cards are not marked in the kit; give them the same rise.
    const extra = Array.from(scope.querySelectorAll<HTMLElement>("#content .post-item, #content .elementor-widget-image-box"))
      .filter((el) => !els.some((e) => e.contains(el)));
    extra.forEach((el) => gsap.set(el, { autoAlpha: 0, y: 40, transition: "none" }));
    ScrollTrigger.batch([...els, ...extra], {
      start: "top 90%",
      once: true,
      interval: 0.12,
      batchMax: 8,
      onEnter: (batch) => {
        gsap.to(batch, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 1, ease: "power3.out", stagger: 0.1, overwrite: true,
          onComplete: () => { gsap.set(batch, { clearProps: CLEAR }); } });
      },
    });

    // 3) Stacking cards (case studies): each card sticks under the header, the next one slides
    //    up over it, and the one underneath scales down and dims a little.
    stacks.forEach((cards) => {
      const top = headerOffset() + 24;
      const fits = cards.every((c) => c.getBoundingClientRect().height < window.innerHeight - top - 40);
      cards.forEach((c) => { c.classList.remove("elementor-invisible"); gsap.set(c, { autoAlpha: 1 }); });
      if (!fits) {
        // Phones: a plain stack with the normal rise.
        cards.forEach((c) => {
          gsap.fromTo(c, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: c, start: "top 90%", once: true }, onComplete: () => { gsap.set(c, { clearProps: CLEAR }); } });
        });
        return;
      }
      cards.forEach((c, i) => {
        opaqueBg(c);
        c.classList.add("mx-stack-card");
        c.style.position = "sticky";
        c.style.top = `${top + i * 18}px`;
        c.style.zIndex = String(i + 1);
        if (i > 0) c.style.boxShadow = "0 -14px 40px -22px rgba(0,0,0,.28)";
        gsap.set(c, { filter: "brightness(1)" });
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(c, {
          scale: 0.93 - (cards.length - 2 - i) * 0.01,
          filter: "brightness(0.9)",
          transformOrigin: "50% 0%",
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: `top ${top + (i + 1) * 18}px`, scrub: 0.4 },
        });
      });
    });

    // 4) Lapping card rows (process steps, pricing), desktop only: the row pins, the cards
    //    start piled on the first card, each next one slides up over the last (which dims and
    //    shrinks), then the pile fans out into the kit's own layout.
    mm.add(DESKTOP, () => {
      decks.forEach((cards) => {
        const row = cards[0].parentElement as HTMLElement;
        const section = row.closest<HTMLElement>(".e-parent");
        // Pin the whole section with its heading in view when heading + cards fit on screen;
        // otherwise pin just the row of cards.
        const hdr = headerOffset();
        let pinEl: HTMLElement = row;
        let start = "center 55%";
        if (section) {
          const sr = section.getBoundingClientRect();
          const firstText = section.querySelector<HTMLElement>(".elementor-widget-heading, .elementor-widget-text-editor");
          const ft = firstText ? firstText.getBoundingClientRect().top : sr.top;
          const span = row.getBoundingClientRect().bottom - ft;
          if (span + 60 <= window.innerHeight - hdr) {
            pinEl = section;
            const lead = Math.max(0, Math.round(ft - sr.top - (window.innerHeight - hdr - span) / 2));
            start = `top+=${lead} ${hdr}`;
          }
        }
        cards.forEach((c) => { c.classList.remove("elementor-invisible"); opaqueBg(c); });
        row.style.backgroundColor = "transparent";
        const rr = row.getBoundingClientRect();
        const pileLeft = rr.left + rr.width / 2 - cards[0].getBoundingClientRect().width / 2 - ((cards.length - 1) * 22) / 2;
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: pinEl,
            start,
            end: `+=${Math.round(window.innerHeight * (0.45 * cards.length + 0.4))}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const done = self.progress > 0.999;
              // The row's own fill shows as the hairlines between cards; hide it while they move.
              row.style.backgroundColor = done ? "" : "transparent";
              if (done) gsap.set(cards, { clearProps: "transform,filter,transition,zIndex" });
            },
          },
        });
        cards.forEach((c, i) => {
          const dx = pileLeft - c.getBoundingClientRect().left + i * 22;
          gsap.set(c, { x: dx, scale: 1, filter: "brightness(1)", y: i === 0 ? 0 : window.innerHeight * 0.75, rotate: i === 0 ? 0 : 4, autoAlpha: 1,
            zIndex: i + 1, transition: "none", boxShadow: "0 24px 50px -30px rgba(0,0,0,.35)" });
        });
        cards.forEach((c, i) => {
          if (i === 0) return;
          tl.to(c, { y: 0, rotate: 0, duration: 1 }, i - 1)
            .to(cards.slice(0, i), { scale: (k: number) => 0.96 - (i - 1 - k) * 0.02, filter: "brightness(0.92)", duration: 1 }, i - 1);
        });
        tl.to(cards, { x: 0, scale: 1, filter: "brightness(1)", boxShadow: "0 0px 0px 0px rgba(0,0,0,0)", duration: 1.4, stagger: 0.05 }, cards.length - 1);
        tl.to({}, { duration: 0.3 });
      });
    });

    // 5) Hero depth: the hero's columns drift at different speeds as it scrolls away.
    const hero = scope.querySelector<HTMLElement>("#content > .elementor > .e-parent");
    if (hero) {
      const box = visibleKids(hero)[0] || hero;
      const cols = visibleKids(box);
      cols.forEach((col, i) => {
        gsap.to(col, { y: i === 0 ? -30 : -70, ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      });
    }

    // 6) Hover helpers the kit's markup cannot express in CSS alone: card lift and image zoom.
    scope.querySelectorAll<HTMLElement>("#content .e-con.e-child").forEach((c) => {
      if (c.classList.contains("e-transform") || c.classList.contains("mx-stack-card") || c.closest(".mx-card")) return;
      const r = c.getBoundingClientRect();
      const bg = getComputedStyle(c).backgroundColor;
      if (isTransparent(bg) || r.width < 160 || r.width > 720 || r.height < 120 || !c.querySelector("h2,h3,h4,h5,.elementor-counter")) return;
      // Cells that share an edge with a neighbour (seamless grids) keep the kit's colour change
      // only; free-standing cards also lift.
      const sibs = Array.from((c.parentElement as HTMLElement).children).filter((x) => x !== c && x instanceof HTMLElement) as HTMLElement[];
      const touching = sibs.some((x) => {
        const q = x.getBoundingClientRect();
        if (!q.width) return false;
        const vOverlap = q.top < r.bottom - 2 && q.bottom > r.top + 2, hOverlap = q.left < r.right - 2 && q.right > r.left + 2;
        return (vOverlap && (Math.abs(q.left - r.right) < 3 || Math.abs(r.left - q.right) < 3)) || (hOverlap && (Math.abs(q.top - r.bottom) < 3 || Math.abs(r.top - q.bottom) < 3));
      });
      c.classList.add(touching ? "mx-cell" : "mx-card");
    });
    scope.querySelectorAll<HTMLImageElement>("#content .mx-card img, #content .mx-stack-card img, #content .post-item img, #content .elementor-widget-image a img").forEach((img) => {
      const wrap = img.parentElement;
      if (!wrap || img.getBoundingClientRect().width < 120) return;
      wrap.classList.add("mx-zoom");
      const rad = getComputedStyle(img).borderRadius;
      if (rad && rad !== "0px") wrap.style.borderRadius = rad;
    });
  });

  // Recalculate once images and fonts have settled.
  const refresh = () => ScrollTrigger.refresh();
  const t1 = window.setTimeout(refresh, 600);
  const t2 = window.setTimeout(refresh, 2000);
  window.addEventListener("load", refresh);
  document.fonts?.ready.then(refresh).catch(() => {});

  return () => {
    clearTimeout(t1); clearTimeout(t2);
    window.removeEventListener("load", refresh);
    typerStops.forEach((s) => s());
    mm.revert();
    ctx.revert();
  };
}

function revealAllStatic() {
  document.querySelectorAll(".elementor-invisible").forEach((el) => el.classList.remove("elementor-invisible"));
}

export default function MotionLayer() {
  const pathname = usePathname();
  const [showTop, setShowTop] = useState(false);

  // Smooth scroll, header state, anchors, back-to-top (once).
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".ekit-template-content-header");
    header?.classList.add("mx-header");
    document.documentElement.style.setProperty("--mx-page-bg", getComputedStyle(document.body).backgroundColor);
    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduced()) {
      lenis = new Lenis({ lerp: 0.13, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, anchors: false });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      document.documentElement.classList.add("mx-motion");
    }
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      header?.classList.toggle("mx-scrolled", y > 10);
      setShowTop(y > 700);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // In-page anchors (and "#" links) glide with the smooth scroll, landing under the header.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.origin !== location.origin) return;
      if (a.closest(".elementskit-menu-toggler, [data-ekit-toggle], .ekit-video-popup")) return;
      const id = decodeURIComponent(url.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (id && !target) return;
      e.preventDefault();
      const dest: HTMLElement | number = target || 0;
      if (lenis) lenis.scrollTo(dest, { offset: target ? -headerOffset() - 12 : 0, duration: 1.1 });
      else window.scrollTo({ top: target ? target.getBoundingClientRect().top + window.scrollY - headerOffset() - 12 : 0 });
      if (id) history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);

    // Mobile menu: items slide in one after another when the panel opens.
    const panel = document.querySelector<HTMLElement>(".elementskit-menu-container");
    const mo = panel && !reduced() ? new MutationObserver(() => {
      if (panel.classList.contains("active") && window.innerWidth <= 1024) {
        gsap.fromTo(panel.querySelectorAll(".elementskit-navbar-nav > li"), { x: -24, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out", stagger: 0.05, delay: 0.2, overwrite: true, clearProps: "transform,opacity,visibility" });
        lenis?.stop();
      } else lenis?.start();
    }) : null;
    if (panel && mo) mo.observe(panel, { attributes: true, attributeFilter: ["class"] });

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      mo?.disconnect();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      window.__lenis = null;
      void lastY;
    };
  }, []);

  // Per page: start at the top, then build this page's animations.
  useEffect(() => {
    if (reduced()) { revealAllStatic(); return; }
    let cleanup: (() => void) | null = null;
    const lenis = window.__lenis;
    if (!location.hash) lenis?.scrollTo(0, { immediate: true, force: true });
    lenis?.resize();
    const raf = requestAnimationFrame(() => {
      try { cleanup = initPage(); } catch (err) { console.warn("motion init failed", err); revealAllStatic(); }
    });
    return () => { cancelAnimationFrame(raf); cleanup?.(); };
  }, [pathname]);

  const toTop = () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
  };

  return (
    <button type="button" aria-label="Back to top" className={`mx-top${showTop ? " is-on" : ""}`} onClick={toTop} tabIndex={showTop ? 0 : -1}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}
